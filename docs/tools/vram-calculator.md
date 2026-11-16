# VRAM Calculator (ai.yunedia.com)

- Tool ID: `vram-calculator` / App: `apps/ai` / Island: `VramCalculator.tsx`
- Purpose: Estimate the VRAM needed to run an LLM for inference:
  weights by quantization plus the KV cache for a given context and
  batch. Free, no account.

## Processing

- Weights bytes = parameters × bytes per parameter (FP32 4, FP16/BF16 2,
  INT8 1, INT4 0.5).
- KV cache bytes = 2 (K and V) × layers × KV heads × head dim ×
  context length × batch size × bytes per element. KV elements use
  FP16 (2 bytes) unless FP32 is selected, matching common inference
  defaults.
- Total = (weights + KV) × (1 + overhead %), with the overhead
  (default 15%) labeled as a rough allowance for activations, CUDA
  context and fragmentation — not a measurement.
- The result names the smallest VRAM size class it fits
  (8/12/16/24/32/48/80 GB), or states that multiple GPUs are needed.

Presets use public config values and are labeled approximate; every
field stays editable, and editing an architecture field switches the
preset selector to Custom: Llama 3.1 8B (8.0B, 32 layers, 8 KV heads,
head dim 128), Llama 3.1 70B (70.6B, 80, 8, 128), Llama 3.1 405B
(405B, 126, 8, 128), Qwen2.5 7B (7.6B, 28, 4, 128), Qwen2.5 32B
(32.5B, 64, 8, 128), Mistral 7B (7.3B, 32, 8, 128).

Sizes are decimal GB (10^9 bytes), matching how GPU VRAM is marketed.

## Storage

None.

## Privacy

Pure local arithmetic.

## Behaviour notes

Inference only: training state (gradients, optimizer states) is out of
scope and the page says so. Real usage varies with the inference
framework; the FAQ suggests raising the overhead for a safer estimate.

## Flow

```mermaid
flowchart LR
  A[Params + quantization] --> W[Weights GB]
  B[Layers x KV heads x head dim x context x batch] --> K[KV cache GB]
  W --> T[Total with overhead]
  K --> T
  T --> F[Smallest fitting VRAM class]
```
