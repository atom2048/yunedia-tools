#!/usr/bin/env node
// Copies the self-hosted ffmpeg.wasm engine assets into public/ffmpeg/
// at build time (runs as this app's `prebuild` / `predev`).
//
// Why a copy instead of CDN URLs or bundler ?url imports:
// - The per-app CSP for video.yunedia.com (infra/deploy.py) has no CDN
//   allowance, so the engine must be served from this origin.
// - @ffmpeg/core's package "exports" map does not expose the deep asset
//   paths a ?url import would need, and @ffmpeg/ffmpeg's worker entry
//   imports sibling modules (const.js, errors.js) by relative path, so
//   the files must be served side by side, unbundled.
// - Cross-origin isolation is not available, so the single-thread
//   @ffmpeg/core build is used (no SharedArrayBuffer requirement).
//
// The copied directory is gitignored; node_modules is the source of
// truth. Sizes (bytes, measured 2026-11-16 against @ffmpeg/core
// 0.12.10 + @ffmpeg/ffmpeg 0.12.15): ffmpeg-core.js 111,804,
// ffmpeg-core.wasm 32,232,419, worker.js 5,085, const.js 1,016,
// errors.js 332 — total 32,350,656 (≈ 30.9 MiB). The UI states this
// total before the user loads the engine; update ENGINE_SIZE_LABEL in
// src/lib/ffmpeg-engine.ts when the versions change.
//
// The wasm exceeds the Workers Static Assets per-file limit
// (26,214,400 bytes — the first deploy failed with API error 10304),
// so it is written as sequential parts of at most WASM_PART_BYTES plus
// a ffmpeg-core.parts.json manifest; src/lib/ffmpeg-engine.ts fetches
// the parts, joins them byte-exactly, and hands the core a blob URL.
import { copyFileSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const appDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(appDir, "public", "ffmpeg");
// The directory is fully generated; clear it so stale files from a
// previous layout (e.g. the pre-split whole ffmpeg-core.wasm) can
// never linger into a build.
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

// The packages' exports maps do not expose ./package.json, so resolve
// the package entry point and walk up out of dist/<flavor>/ instead.
const coreDir = join(dirname(require.resolve("@ffmpeg/core")), "..", "..", "dist", "esm");
const ffmpegDir = join(dirname(require.resolve("@ffmpeg/ffmpeg")), "..", "..", "dist", "esm");

const files = [
  [join(coreDir, "ffmpeg-core.js"), "ffmpeg-core.js"],
  [join(ffmpegDir, "worker.js"), "worker.js"],
  [join(ffmpegDir, "const.js"), "const.js"],
  [join(ffmpegDir, "errors.js"), "errors.js"],
];

let total = 0;
for (const [src, name] of files) {
  copyFileSync(src, join(outDir, name));
  total += statSync(src).size;
}

// Split the wasm into parts under the Static Assets per-file limit.
const WASM_PART_BYTES = 20_971_520; // 20 MiB < 26,214,400 limit
const wasm = readFileSync(join(coreDir, "ffmpeg-core.wasm"));
const partNames = [];
for (let offset = 0; offset < wasm.length; offset += WASM_PART_BYTES) {
  const name = `ffmpeg-core.wasm.part${partNames.length}`;
  writeFileSync(join(outDir, name), wasm.subarray(offset, offset + WASM_PART_BYTES));
  partNames.push(name);
}
writeFileSync(
  join(outDir, "ffmpeg-core.parts.json"),
  JSON.stringify({ parts: partNames, totalBytes: wasm.length }),
);
total += wasm.length;
console.log(
  `copy-ffmpeg-assets: wrote ${files.length + partNames.length + 1} files (${total} bytes, wasm in ${partNames.length} parts) to public/ffmpeg/`,
);
