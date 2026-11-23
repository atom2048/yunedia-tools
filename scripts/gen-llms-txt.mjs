#!/usr/bin/env node
// Generates apps/<app>/public/llms.txt from the Tool Registry.
// Run: node scripts/gen-llms-txt.mjs
//
// One llms.txt per app, placed in the app's public/ directory so the
// static-asset deploy serves it at https://<host>/llms.txt for every
// host the app serves. Which hosts an app serves is read from the
// app's own sitemap.xml.ts (the same source the sitemap is built
// from), and the tool lists come from the registry, so the files
// cannot drift from the shipped site by hand-editing.
//
// Content rules: facts only, in English (the llms.txt convention).
// Only DEPLOYED tools are listed — a tool that is not live is not
// presented as available. Pricing (free), the no-account model and
// the local-processing privacy model are stated exactly as the
// portal About page states them. llms.txt is a low-cost discovery
// aid whose measured effect is limited; nothing here claims more.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { register } from "node:module";

register("./ts-resolve-loader.mjs", import.meta.url);
const { categories, tools, toolsBySubdomain, lt, toolUrl } = await import(
  "../packages/tool-registry/src/index.ts"
);
const subdomainByToolId = new Map(tools.map((t) => [t.id, t.subdomain]));

const FACTS = [
  "Provider: Yunedia (https://yunedia.com/)",
  "Price: free. No account or sign-up is required.",
  "Privacy: tools run locally in your browser whenever possible. Your input is not uploaded to a server unless a tool explicitly says so.",
  "Languages: 12 (English, Japanese, Spanish, French, German, Portuguese, Korean, Chinese Simplified, Chinese Traditional, Hindi, Arabic, Indonesian). Localized versions live under /<locale>/ paths on the same hosts.",
];

function appSubdomains(app) {
  const sitemapPath = `apps/${app}/src/pages/sitemap.xml.ts`;
  if (!existsSync(sitemapPath)) return [];
  const src = readFileSync(sitemapPath, "utf-8");
  const subs = new Set();
  for (const m of src.matchAll(/https:\/\/([a-z0-9-]+)\.yunedia\.com/g)) {
    subs.add(m[1]);
  }
  const arr = src.match(/SUBDOMAINS\s*=\s*\[([^\]]*)\]/);
  if (arr) {
    for (const m of arr[1].matchAll(/"([a-z0-9-]+)"/g)) subs.add(m[1]);
  }
  if (subs.size === 0) {
    // Fallback for sitemaps that derive hosts from tool ids at
    // runtime (e.g. notes builds one sitemap from TOOL_IDS via
    // getTool): resolve any quoted tool id in the source.
    for (const m of src.matchAll(/"([a-z0-9-]+)"/g)) {
      const sub = subdomainByToolId.get(m[1]);
      if (sub) subs.add(sub);
    }
  }
  return [...subs];
}

function toolLines(subdomain) {
  return toolsBySubdomain(subdomain)
    .filter((t) => t.status === "DEPLOYED")
    .map((t) => `- [${lt(t.name, "en")}](${toolUrl(t)}): ${lt(t.description, "en")}`);
}

function portalLlms() {
  const lines = [
    "# Yunedia Tools",
    "",
    "> Free online tools that run locally in your browser: calculators, PDF and image tools, QR tools, developer utilities, timers, study aids and more. No account, no uploads for local tools.",
    "",
    "## Facts",
    ...FACTS.map((f) => `- ${f}`),
    "",
    "## Categories",
    ...categories.map(
      (c) => `- [${lt(c.name, "en")}](https://tools.yunedia.com/categories/${c.id}/)`,
    ),
    "",
    "## Key pages",
    "- [About Yunedia Tools](https://tools.yunedia.com/about/): what the service is, pricing and how processing works",
    "- [Guides](https://tools.yunedia.com/guides/): reproducible how-to guides, including how to verify that files are not uploaded",
    "- [Privacy policy](https://tools.yunedia.com/privacy/) and [Stored data](https://tools.yunedia.com/privacy-data/): what is stored locally and what is never sent",
    "",
    "## On this host",
    ...toolLines("tools"),
    "",
    "## Tool hosts",
    "Each host below serves its own tools and its own /llms.txt with the full tool list for that host.",
    "",
  ];
  const hosts = new Set();
  for (const app of readdirSync("apps")) {
    for (const sub of appSubdomains(app)) {
      if (sub !== "tools") hosts.add(sub);
    }
  }
  for (const sub of [...hosts].sort()) {
    lines.push(`- https://${sub}.yunedia.com/llms.txt`);
  }
  lines.push("");
  return lines.join("\n");
}

function appLlms(app, subs) {
  const hostList = subs.map((s) => `${s}.yunedia.com`).join(", ");
  const lines = [
    `# Yunedia Tools — ${hostList}`,
    "",
    "> Part of Yunedia Tools: free online tools that run locally in your browser. No account, no uploads for local tools. Full service index: https://tools.yunedia.com/llms.txt",
    "",
    "## Facts",
    ...FACTS.map((f) => `- ${f}`),
    "",
  ];
  for (const sub of subs) {
    const items = toolLines(sub);
    if (items.length === 0) continue;
    lines.push(`## Tools on ${sub}.yunedia.com`, ...items, "");
  }
  return lines.join("\n");
}

let written = 0;
for (const app of readdirSync("apps")) {
  const publicDir = `apps/${app}/public`;
  if (!existsSync(publicDir)) continue;
  const subs = appSubdomains(app);
  const content =
    app === "portal" ? portalLlms() : subs.length > 0 ? appLlms(app, subs) : null;
  if (content === null) {
    console.log(`gen-llms-txt: ${app}: no subdomains found in sitemap, skipped`);
    continue;
  }
  writeFileSync(`${publicDir}/llms.txt`, content);
  written++;
}
console.log(`gen-llms-txt: wrote ${written} llms.txt files`);
