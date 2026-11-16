#!/usr/bin/env node
// Quantitative performance benchmarks for Yunedia Tools (Phase Q1).
// Run: node scripts/bench/run.mjs
//
// LAB MEASUREMENTS ONLY. Every number comes from this development VM
// (shared vCPU, throttled) executing the pure compute kernels in Node.
// They are NOT field data: no LCP / INP / CLS, no browser rendering, no
// network. Bundle sizes are measured separately in docs/PERFORMANCE.md
// (scripts/check-perf-budget.py) and are not repeated here.
//
// What is measured, and how honestly it maps to production:
// - "engine step" cases call the real @yunedia/engine StepDef.run()
//   functions (the same code the Workspace Studio runs in the browser).
// - "pure function" cases call the @yunedia/core-* function that the
//   corresponding tool / step is a thin wrapper over.
// - Portal search imports the portal's own search implementation
//   (apps/portal/src/lib/search.ts) verbatim — no replication.
// - Image steps (image.compress / image.resize) are NOT MEASURED: they
//   require a DOM canvas and the browser's own codecs; Node has
//   neither, and no library in this repo's dependency tree is the
//   implementation the steps use, so any substitute number would be
//   fiction. The harness still invokes the step and records the exact
//   error it throws as evidence.
//
// Method per case: 2 warmup runs (untimed), then 7 timed runs; the
// report shows median / min / max. Peak-memory figures are
// process.memoryUsage() heapUsed deltas sampled around the timed runs
// (after a best-effort GC) and are approximate by construction.
// Results are printed as a table and written to results.json next to
// this script; docs/benchmarks.md records the run with analysis.

import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { register } from "node:module";
import { deflateSync } from "node:zlib";

register("../ts-resolve-loader.mjs", import.meta.url);

/* ------------------------------ gc (best effort) ------------------------------ */

try {
  const v8 = await import("node:v8");
  v8.setFlagsFromString("--expose_gc");
  const vm = await import("node:vm");
  globalThis.gc = vm.runInThisContext("gc");
} catch {
  // No GC control: memory deltas get noisier, still labeled approximate.
}
const gc = () => {
  try {
    globalThis.gc?.();
  } catch {
    /* ignore */
  }
};

/* --------------------------------- imports ---------------------------------- */

const { searchTools, suggestTools } = await import(
  "../../apps/portal/src/lib/search.ts"
);
const { countText } = await import("../../packages/core-text/src/index.ts");
const engine = await import("../../packages/engine/src/index.ts");
const { registerTextSteps } = await import("../../packages/engine/src/text.ts");
const { registerDataSteps } = await import("../../packages/engine/src/data.ts");
const { registerPdfSteps } = await import("../../packages/engine/src/pdf.ts");
const { registerImageSteps } = await import(
  "../../packages/engine/src/image.ts"
);
registerTextSteps();
registerDataSteps();
registerPdfSteps();
registerImageSteps();

const engineRequire = createRequire(
  new URL("../../packages/engine/src/index.ts", import.meta.url),
);
const { PDFDocument } = engineRequire("pdf-lib");

const ctx = { signal: new AbortController().signal };
function step(id) {
  const def = engine.getStep(id);
  if (def === undefined) throw new Error(`step ${id} not registered`);
  return def;
}

/* ------------------------------- timing core -------------------------------- */

const WARMUP = 2;
const RUNS = 7;

async function bench(name, kind, inputDesc, fn, verify) {
  for (let i = 0; i < WARMUP; i += 1) await fn();
  gc();
  const times = [];
  let peakHeapDelta = 0;
  let lastResult;
  for (let i = 0; i < RUNS; i += 1) {
    gc();
    const heapBefore = process.memoryUsage().heapUsed;
    const t0 = performance.now();
    lastResult = await fn();
    times.push(performance.now() - t0);
    const heapAfter = process.memoryUsage().heapUsed;
    peakHeapDelta = Math.max(peakHeapDelta, heapAfter - heapBefore);
  }
  if (verify) verify(lastResult);
  times.sort((a, b) => a - b);
  return {
    name,
    kind,
    input: inputDesc,
    runs: RUNS,
    medianMs: round(times[Math.floor(times.length / 2)]),
    minMs: round(times[0]),
    maxMs: round(times[times.length - 1]),
    peakHeapDeltaMiB: round(Math.max(0, peakHeapDelta) / 1048576, 2),
  };
}
const round = (v, d = 3) => {
  const f = 10 ** d;
  return Math.round(v * f) / f;
};

/* --------------------------------- fixtures --------------------------------- */

// ~1 MiB of mixed English/Japanese prose (deterministic).
function makeText(targetBytes) {
  const para =
    "The quick brown fox jumps over the lazy dog. " +
    "Performance measurement requires a stable workload and honest labels. " +
    "これは性能計測のためのサンプルテキストです。文章を繰り返して大きな入力を作ります。 " +
    "Sim-to-real transfer remains an open problem in robotics research.\n";
  let out = "";
  while (Buffer.byteLength(out, "utf8") < targetBytes) out += para;
  return out;
}

// ~1 MiB JSON document: an array of record objects.
function makeJson(targetBytes) {
  const rows = [];
  let size = 2;
  let i = 0;
  while (size < targetBytes) {
    const row = {
      id: i,
      name: `item-${i}`,
      active: i % 2 === 0,
      score: (i * 37) % 1000,
      tags: ["alpha", "beta", `t${i % 50}`],
      note: "benchmark fixture record with some text",
    };
    size += JSON.stringify(row).length + 1;
    rows.push(row);
    i += 1;
  }
  return JSON.stringify(rows);
}

// CSV with exactly `rows` data rows.
function makeCsv(rows) {
  const lines = ["id,name,city,score,active,note"];
  for (let i = 0; i < rows; i += 1) {
    lines.push(`${i},item-${i},city-${i % 100},${(i * 37) % 1000},${i % 2 === 0},note ${i}`);
  }
  return lines.join("\n") + "\n";
}

// A real 2000x1500 RGB PNG, encoded with node:zlib (fixture generation
// only — this encoder is not part of any measured case). With noise,
// the pixel pattern mixes a gradient with deterministic pseudo-random
// variation so the deflate stream is photo-like rather than trivially
// compressible; without noise it is a smooth gradient (screenshot-like).
function makePng(width, height, noisy = true) {
  const raw = Buffer.alloc(height * (1 + width * 3));
  let seed = 123456789;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (1 + width * 3);
    raw[rowStart] = 0; // filter: none
    for (let x = 0; x < width; x += 1) {
      const o = rowStart + 1 + x * 3;
      const n = noisy ? rnd() * 60 : 0;
      raw[o] = Math.floor((x / width) * 180 + n);
      raw[o + 1] = Math.floor((y / height) * 180 + n);
      raw[o + 2] = Math.floor(((x + y) / (width + height)) * 180 + n);
    }
  }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
    const crcTable = makePng.crcTable ?? (makePng.crcTable = buildCrcTable());
    let crc = 0xffffffff;
    for (const b of body) crc = crcTable[(crc ^ b) & 0xff] ^ (crc >>> 8);
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE((crc ^ 0xffffffff) >>> 0);
    return Buffer.concat([len, body, crcBuf]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type RGB
  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 6 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
  return new Blob([png], { type: "image/png" });
}
function buildCrcTable() {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
}

async function makePdfArtifact(pages) {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pages; i += 1) doc.addPage([200, 200]);
  const bytes = await doc.save();
  return {
    kind: "pdf",
    blob: new Blob([bytes], { type: "application/pdf" }),
  };
}

/* ---------------------------------- cases ----------------------------------- */

const results = [];
const notMeasured = [];

// 1. Portal search — the portal's own implementation, over the real
//    published search index (all entries).
const searchIndex = JSON.parse(
  readFileSync(
    new URL("../../apps/portal/public/search-index.json", import.meta.url),
    "utf8",
  ),
);
{
  const t0 = performance.now();
  JSON.parse(
    readFileSync(
      new URL("../../apps/portal/public/search-index.json", import.meta.url),
      "utf8",
    ),
  );
  var searchIndexLoadMs = round(performance.now() - t0);
}
const queries = [
  ["search: exact 'calculator'", "calculator"],
  ["search: exact multi-token 'pdf merge'", "pdf merge"],
  ["search: typo/fuzzy 'calculater'", "calculater"],
  ["search: zero-result 'zxqvbnm'", "zxqvbnm"],
  ["search: japanese '電卓'", "電卓"],
];
for (const [name, q] of queries) {
  results.push(
    await bench(
      name,
      "portal implementation (search.ts, imported)",
      `${searchIndex.length} index entries`,
      () => searchTools(searchIndex, q, "en"),
      (r) => {
        if (!Array.isArray(r)) throw new Error("search did not return an array");
      },
    ),
  );
}
results.push(
  await bench(
    "search: suggestTools for zero-result query",
    "portal implementation (search.ts, imported)",
    `${searchIndex.length} index entries`,
    () => suggestTools("zxqvbnm", searchIndex, 3),
  ),
);

// 2. Character / word count on ~1 MiB of text (the function behind the
//    character-counter tool and the engine's text.count step).
const text1mb = makeText(1024 * 1024);
results.push(
  await bench(
    "countText (characters + words + sentences)",
    "pure function (@yunedia/core-text countText)",
    `${Buffer.byteLength(text1mb, "utf8")} bytes of text`,
    () => countText(text1mb),
    (r) => {
      if (!(r.characters > 0 && r.words > 0)) throw new Error("empty counts");
    },
  ),
);

// 3. JSON validate + format on ~1 MiB JSON, through the engine steps.
const json1mb = makeJson(1024 * 1024);
const jsonArtifact = engine.textArtifact(json1mb);
results.push(
  await bench(
    "data.jsonValidate step",
    "engine step (wraps core-dev checkJson)",
    `${Buffer.byteLength(json1mb, "utf8")} bytes of JSON`,
    () => step("data.jsonValidate").run(jsonArtifact, {}, ctx),
    (r) => {
      if (r.meta?.json?.valid !== true) throw new Error("JSON judged invalid");
    },
  ),
);
results.push(
  await bench(
    "data.jsonFormat step (indent 2)",
    "engine step (wraps core-dev formatJson)",
    `${Buffer.byteLength(json1mb, "utf8")} bytes of JSON`,
    () => step("data.jsonFormat").run(jsonArtifact, { indent: 2 }, ctx),
    (r) => {
      if (r.kind !== "text" || r.text.length < json1mb.length) {
        throw new Error("formatted output unexpectedly small");
      }
    },
  ),
);

// 4. CSV -> JSON, 10,000 rows, through the engine step.
const csv10k = makeCsv(10000);
results.push(
  await bench(
    "data.csvToJson step",
    "engine step (wraps core-dev csvToJson)",
    `10,000 rows, ${Buffer.byteLength(csv10k, "utf8")} bytes of CSV`,
    () => step("data.csvToJson").run(engine.textArtifact(csv10k), {}, ctx),
    (r) => {
      if (r.meta?.rowCount !== 10000) {
        throw new Error(`rowCount ${r.meta?.rowCount} != 10000`);
      }
    },
  ),
);

// 5. Image compress / resize — attempted, expected to refuse in Node.
{
  const png = makePng(2000, 1500);
  const imageArtifact = { kind: "image", blob: png, mime: "image/png" };
  for (const id of ["image.compress", "image.resize"]) {
    try {
      await step(id).run(imageArtifact, {}, ctx);
      notMeasured.push({
        name: `${id} step`,
        reason: "step unexpectedly succeeded in Node — investigate",
      });
    } catch (error) {
      notMeasured.push({
        name: `${id} step (2000x1500 PNG, ${png.size} bytes)`,
        reason: `NOT MEASURED in Node: ${error instanceof Error ? error.message : String(error)}. ` +
          "The step's codec is the browser's canvas encoder; no library in this repo implements it for Node, so no substitute number is reported.",
      });
    }
  }
}

// 6a. PDF merge: 10 PDFs x 5 pages = 50 pages, through the engine step.
const pdfArtifacts = [];
for (let i = 0; i < 10; i += 1) pdfArtifacts.push(await makePdfArtifact(5));
results.push(
  await bench(
    "pdf.merge step (10 files x 5 pages)",
    "engine step (pdf-lib)",
    "10 PDFs, 50 pages total",
    () =>
      step("pdf.merge").run(pdfArtifacts[0], {}, {
        ...ctx,
        extraInputs: pdfArtifacts.slice(1),
      }),
    (r) => {
      if (r.meta?.pages !== 50) throw new Error(`merged pages ${r.meta?.pages} != 50`);
    },
  ),
);

// 6b. pdf.fromImages: 10 images of 2000x1500 PNG.
const pngFixture = makePng(2000, 1500);
const imagesArtifact = {
  kind: "images",
  items: Array.from({ length: 10 }, () => pngFixture),
};
results.push(
  await bench(
    "pdf.fromImages step (10 x 2000x1500 PNG)",
    "engine step (pdf-lib embedPng)",
    `10 PNGs, ${pngFixture.size} bytes each`,
    () => step("pdf.fromImages").run(imagesArtifact, { pageSize: "fit", margin: 0 }, ctx),
    (r) => {
      if (r.meta?.pages !== 10) throw new Error(`pages ${r.meta?.pages} != 10`);
    },
  ),
);

// 6c. Same step with smooth (screenshot-like) PNGs, for contrast with
//     the photo-like noisy fixture above: identical pixel dimensions,
//     far smaller files. The gap between 6b and 6c isolates how much of
//     the cost is pixel entropy (PNG decode + re-encode inside pdf-lib)
//     versus fixed per-page work.
const pngSmooth = makePng(2000, 1500, false);
results.push(
  await bench(
    "pdf.fromImages step (10 x 2000x1500 smooth PNG)",
    "engine step (pdf-lib embedPng)",
    `10 PNGs, ${pngSmooth.size} bytes each`,
    () =>
      step("pdf.fromImages").run(
        { kind: "images", items: Array.from({ length: 10 }, () => pngSmooth) },
        { pageSize: "fit", margin: 0 },
        ctx,
      ),
    (r) => {
      if (r.meta?.pages !== 10) throw new Error(`pages ${r.meta?.pages} != 10`);
    },
  ),
);

// 7. Three-step engine workflow end to end, plus the same steps called
//    directly, so runner overhead is a measured difference, not a
//    guess. The pair is measured interleaved (runner, direct, runner,
//    ...) because sequential blocks proved noisy enough to invert the
//    ordering in an early run of this harness.
const wfText = makeText(64 * 1024);
const wfSteps = [
  { stepId: "text.count" },
  { stepId: "text.summarize", config: { sentences: 3 } },
  { stepId: "text.diff", config: { revised: wfText.replaceAll("quick", "slow") } },
];
const viaRunner = async () => {
  engine.clearWorkflowCache();
  const result = await engine.runWorkflow(
    wfSteps,
    engine.textArtifact(wfText),
    {},
  );
  if (result.status !== "done") {
    throw new Error(`workflow status ${result.status}`);
  }
  return result;
};
const viaDirect = async () => {
  let artifact = engine.textArtifact(wfText);
  for (const ref of wfSteps) {
    const def = step(ref.stepId);
    artifact = await def.run(
      artifact,
      engine.resolveStepConfig(def, ref.config),
      ctx,
    );
  }
  return artifact;
};
{
  for (let i = 0; i < WARMUP; i += 1) {
    await viaRunner();
    await viaDirect();
  }
  const runnerTimes = [];
  const directTimes = [];
  for (let i = 0; i < 15; i += 1) {
    let t0 = performance.now();
    await viaRunner();
    runnerTimes.push(performance.now() - t0);
    t0 = performance.now();
    await viaDirect();
    directTimes.push(performance.now() - t0);
  }
  const summarize = (name, kind, times) => {
    const sorted = [...times].sort((a, b) => a - b);
    return {
      name,
      kind,
      input: `${Buffer.byteLength(wfText, "utf8")} bytes of text`,
      runs: times.length,
      medianMs: round(sorted[Math.floor(sorted.length / 2)]),
      minMs: round(sorted[0]),
      maxMs: round(sorted[sorted.length - 1]),
      peakHeapDeltaMiB: 0,
    };
  };
  results.push(
    summarize(
      "workflow: text.count -> text.summarize -> text.diff (runner)",
      "engine runner (runWorkflow, cache cleared per run, interleaved)",
      runnerTimes,
    ),
  );
  results.push(
    summarize(
      "workflow steps called directly (no runner)",
      "engine steps, sequential direct calls (interleaved)",
      directTimes,
    ),
  );
}

/* ---------------------------------- report ---------------------------------- */

const env = {
  node: process.version,
  platform: `${process.platform} ${process.arch}`,
  date: new Date().toISOString(),
  searchIndexEntries: searchIndex.length,
  searchIndexLoadMs,
  note: "Development VM: shared vCPU (quota approx. 1.5 cores) / 6 GiB. Lab numbers only.",
};

console.log("\n=== Yunedia Tools benchmarks (LAB, this VM) ===");
console.log(`node ${env.node} | ${env.platform} | ${env.date}`);
console.log(`search-index.json load+parse: ${searchIndexLoadMs} ms (${searchIndex.length} entries)\n`);
const header = ["case", "kind", "input", "median ms", "min", "max", "peak heap Δ MiB"];
console.log(header.join(" | "));
for (const r of results) {
  console.log(
    [r.name, r.kind, r.input, r.medianMs, r.minMs, r.maxMs, r.peakHeapDeltaMiB].join(" | "),
  );
}
for (const n of notMeasured) {
  console.log(`\nNOT MEASURED — ${n.name}\n  ${n.reason}`);
}

writeFileSync(
  new URL("./results.json", import.meta.url),
  JSON.stringify({ env, results, notMeasured }, null, 2) + "\n",
);
console.log("\nwrote scripts/bench/results.json");
