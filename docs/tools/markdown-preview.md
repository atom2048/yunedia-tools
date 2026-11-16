# Markdown Preview

- Tool ID: `markdown-preview`
- URL: https://dev.yunedia.com/markdown (ja: /ja/markdown)
- App: `apps/dev`, island: `src/components/MarkdownPreview.tsx`

## Purpose

Write Markdown and see the rendered HTML immediately, side by side.

## Behavior

- Rendering uses `marked` (same pattern as the notes app) and the output is
  sanitized with DOMPurify before it is inserted into the preview pane, so
  scripts and event handlers embedded in the source are stripped.
- The preview updates on every keystroke (async parse guarded against
  out-of-order completion).
- A Copy button copies the sanitized HTML exactly as previewed.
- A Print / Save as PDF button opens a standalone print view — a new
  window whose document contains only the sanitized rendered HTML plus
  print-friendly CSS (no app chrome) — and calls the browser's print
  dialog. "Save as PDF" is the browser's own print-to-PDF; there is no
  server-side converter and nothing is uploaded.
- A small sample document is preloaded so the split view is visible at
  once.

## Privacy

- 100% client-side; nothing is sent to a server. The draft is kept in
  this browser's localStorage (registry storage flag `LS`) so it
  survives a reload; it is never transmitted anywhere.

## Flow

```mermaid
flowchart TD
  A[Markdown input] --> B[marked.parse]
  B --> C[DOMPurify.sanitize]
  C --> D[Preview pane]
  C --> E[Copy sanitized HTML]
```
