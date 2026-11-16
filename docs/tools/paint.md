# Paint (paint.yunedia.com)

- Tool ID: `paint` / App: `apps/visual` / Island: `Paint.tsx`
- Purpose: A small, private drawing canvas in the browser: pen, eraser
  and shape tools, image import and PNG export. Free, no account.

## Data model

The drawing lives on a single 960 × 600 `<canvas>` with an opaque white
background. Undo history is a stack of PNG data URLs of the whole
canvas, capped at 30 snapshots plus the initial blank state; a position
index into the stack implements undo/redo, and a new action truncates
any redo tail.

## Processing

Pointer events (mouse and touch, with pointer capture and
`touch-action: none`) drive all tools. Display coordinates are converted
to canvas coordinates through the element's bounding rect, so strokes
stay accurate when the canvas is CSS-scaled on narrow screens. Pen and
eraser draw round-joined segments between successive points; the eraser
paints white. Line, rectangle and ellipse tools snapshot the canvas on
pointer-down, redraw the snapshot plus a preview shape on every move,
and commit the final shape on pointer-up. "Open image" fits the chosen
image inside the canvas (contain, centered) over the white background.
"Save as PNG" exports via `canvas.toBlob`.

## Storage

None. The drawing and its history are held in memory only and are lost
when the page is closed. This is deliberate: nothing the user draws is
persisted or uploaded anywhere.

## Privacy

Drawings never leave the device. Opened image files are read locally
through an object URL and are never uploaded; there is no server
component and no tracking of canvas content.

## Flow

```mermaid
flowchart LR
  A[Pointer down] --> B{Tool}
  B -->|pen / eraser| C[Draw segments]
  B -->|shape| D[Snapshot + preview redraw]
  C --> E[Pointer up]
  D --> E
  E --> F[Push snapshot to undo stack, cap 30]
  F --> G[Undo / redo restores snapshots]
  F --> H[Save as PNG download]
```
