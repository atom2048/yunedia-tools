# Mermaid Editor

- Tool ID: `mermaid-editor`
- URL: https://dev.yunedia.com/mermaid (ja: /ja/mermaid)
- App: `apps/dev`, island: `src/components/MermaidEditor.tsx`

## Purpose

Write Mermaid diagrams as text and preview them as SVG.

## Behavior

- Mermaid is loaded dynamically and initialized with
  `startOnLoad: false` and `securityLevel: "strict"`, so HTML labels and
  click events inside diagrams are disabled.
- Rendering uses `mermaid.render` with a unique id per render; a sequence
  counter discards stale results when renders overlap.
- The initial flowchart example renders on mount. Flowchart, sequence and
  class diagram examples can be loaded with one click, and rendering errors
  show Mermaid's message.
- Download SVG saves the current SVG markup as `diagram.svg` via a Blob
  URL.

## Privacy

- 100% client-side. Diagram source never leaves the browser.

## Flow

```mermaid
flowchart TD
  A[Diagram source] --> B[mermaid.render with strict security]
  B -- Error --> C[Show Mermaid error message]
  B -- OK --> D[SVG preview]
  D --> E[Download SVG]
```
