---
title: "140 browser tools that upload nothing — and how users can verify that themselves"
published: false
tags: javascript, webdev, privacy, showdev
---

<!--
Posting draft (Phase G7) for the owner to publish from their own
dev.to account. Every figure below traces to a record in the
project's docs (docs/growth/, docs/PERFORMANCE.md, deploy log):
676 unit tests, 3,588 published URLs in 12 locales, portal home
HTML measured at 113,786 B against a 150,000 B budget, Workers
free-tier limit 100,000 requests/day. No invented numbers.
-->

Every online PDF merger wants you to upload your file. We built
[Yunedia Tools](https://tools.yunedia.com/) the other way around:
140+ free tools — PDF and image processing, OCR, QR codes,
developer utilities — that run entirely in the visitor's browser
tab. No accounts, and for file tools, no uploads at all.

"No uploads" is a strong claim, and most sites that make it ask
you to simply believe it. This post is about the two engineering
decisions that make the claim *checkable* instead.

## 1. The architecture leaves nothing to upload with

File tools process input with libraries compiled to WebAssembly
(pdf-lib and friends) and the browser's own canvas/codec APIs.
Results are generated in memory and handed back as downloads from
blob URLs. There is no upload endpoint on the other side of these
tools — the static-assets-plus-routing-worker setup that serves
the platform (Cloudflare Workers, free tier) has no route that
accepts a file body.

State follows the same rule: preferences and in-progress work
live in localStorage / sessionStorage / IndexedDB on the device.
The few things that genuinely need a second person (file sharing,
chat) are separate tools that say so on their face.

The one exception is downloads *to* the device: OCR language
data, a background-removal model and the on-device AI models are
too large to bundle, so they are fetched once, on first use, from
public CDNs (jsDelivr, Hugging Face). Direction matters, and the
site publishes exactly what is fetched and from where on its
[stored-data page](https://tools.yunedia.com/privacy-data/).

## 2. The claim ships with its own verification guide

Architecture arguments persuade engineers. Everyone else gets a
two-minute procedure we published as a
[guide](https://tools.yunedia.com/guides/verify-no-upload/):

1. Open the PDF tool, open DevTools → Network, reload.
2. Merge two PDFs and download the result.
3. Read the request log: page assets and (on first use) engine
   files, every request a download, your document's bytes in
   none of them.
4. Stronger version: use a test file with a unique sentence in
   it and search the log for it. Zero matches — it was never
   sent.

If a reader ever finds a request this procedure can't explain,
that's a bug report we want. A privacy claim that can't be
falsified isn't a claim, it's a slogan.

## What it costs to run

The platform is static assets behind per-app routing workers:
17 apps, 3,588 published URLs in 12 locales, a hard performance
budget per page (the portal home measures ~114 KB of HTML
against a 150 KB cap), 676 unit tests plus a real-operation
audit harness that drives the production builds in Chromium
before every rollout. The whole thing runs inside Cloudflare's
free allowances — the binding constraint is the 100,000
worker-requests/day free limit, which our own verification
traffic has hit more than once. Operating cost: ¥0/month,
structurally, because there is no paid plan to bill against.

## Takeaways

- If your tool can run on-device, "we don't upload" stops being
  a policy promise and becomes an architectural fact.
- Publish the verification procedure, not just the claim. The
  Network tab is the most convincing privacy page you can ship.
- Watch your own success metrics: on a free tier, your audit
  traffic is your biggest load. Budget for it.
