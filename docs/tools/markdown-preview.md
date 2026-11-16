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
- A small sample document is preloaded so the split view is visible at
  once.

## Privacy

- 100% client-side. The text is kept only in the open page — nothing is
  saved to storage or sent to a server.

## Flow

```mermaid
flowchart TD
  A[Markdown input] --> B[marked.parse]
  B --> C[DOMPurify.sanitize]
  C --> D[Preview pane]
  C --> E[Copy sanitized HTML]
```
