# Video Tools (hub)

- **URL**: https://video.yunedia.com/ (ja: /ja/)
- **Purpose**: Entry point for the video tool family; lists every video tool with its localized name and description.
- **Inputs**: None.
- **Processing**: Static page. The tool list is rendered from the tool registry (`toolsByCategory("video")`), so it can never drift from the registry.
- **Limits**: None.
- **Storage**: None.
- **Privacy**: No input is collected; the page contains only links.
- **Ads**: Disabled on this page (registry `ads: false`).

```mermaid
flowchart LR
  A[Video hub] --> B[Frame / subtitle tools - browser-native]
  A --> C[Processing tools - ffmpeg.wasm]
```
