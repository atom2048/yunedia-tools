# Background Remover

- **URL**: https://image.yunedia.com/background-remove (ja: /ja/background-remove)
- **Purpose**: Remove the background from a photo with an on-device AI model and download the result as a transparent PNG.
- **Inputs**: One image file.
- **Processing**: Uses the @imgly/background-removal v1 API: `removeBackground(image, { progress })` returns a `Promise<Blob>` (PNG with alpha). The `progress` callback receives `(key, current, total)`; keys starting with `fetch:` are presented as the model/runtime download stage and keys starting with `compute:` as the removal stage, with a determinate bar whenever a total is known. The result is previewed on a checkerboard background and offered as a `<name>-no-background.png` download.
- **CDN note (stated on the page)**: Inference runs locally in the browser (ONNX model via the library). The image itself is never uploaded. On the first run only, the library downloads its model and runtime resources (tens of MB) from the IMG.LY CDN at its default `publicPath`; they are cached by the browser afterwards.
- **Limits**: The first run is slow because of the model download. Fine boundaries such as hair, and subjects whose colors blend into the background, can reduce accuracy. Very large images are limited by device memory.
- **Storage**: None. Preview and result object URLs are revoked on unmount.
- **Privacy**: The image and the result never leave the device. The only network traffic is the one-time model/runtime download described above.
- **Ads**: Disabled on this page (registry `ads: false`).

```mermaid
flowchart LR
  A[Image file] --> B[removeBackground with progress callback]
  B --> C[First run: model + runtime from IMG.LY CDN]
  C --> D[On-device ONNX inference]
  B --> D
  D --> E[Transparent PNG Blob]
  E --> F[Checkerboard preview + download]
```
