/**
 * Measured first-use download sizes for the on-device models used by the
 * AI tools, plus the name of the browser cache Transformers.js stores
 * them in.
 *
 * How the sizes were measured (2026-11-16): for each Hugging Face repo,
 * the file sizes reported by the HF API
 * (GET https://huggingface.co/api/models/<repo>?blobs=true, `siblings[].size`)
 * were summed over exactly the files Transformers.js 3.8.1 downloads when
 * a pipeline is first created with the options these tools use
 * (device: "wasm", dtype: "q8"):
 *   - config.json (+ generation_config.json for Whisper)
 *   - tokenizer.json + tokenizer_config.json (text models)
 *   - preprocessor_config.json (vision / audio models)
 *   - the q8 ONNX weights: onnx/model_quantized.onnx, or for Whisper
 *     onnx/encoder_model_quantized.onnx + onnx/decoder_model_merged_quantized.onnx
 * The ONNX Runtime WASM binaries ship with the site itself and are not
 * counted. Sizes are the stored file sizes; HTTP transfer can differ
 * slightly (the small JSON files compress, the ONNX weights do not).
 * If a model is ever added without a measured entry, the UI shows the
 * size as unknown instead of guessing.
 */

/** Cache Storage name used by @huggingface/transformers (verified in the
 * 3.8.1 dist bundle: `caches.open('transformers-cache')`). Deleting this
 * cache removes every downloaded model for this origin and nothing else:
 * tool inputs and settings live in localStorage / IndexedDB / other
 * stores, which `caches.delete()` never touches. */
export const MODEL_CACHE_NAME = "transformers-cache";

export interface ModelDownloadInfo {
  /** Total bytes of the files downloaded on first use. */
  bytes: number;
  /** The exact files that were summed, for auditability. */
  files: readonly string[];
}

export const MODEL_DOWNLOADS: Record<string, ModelDownloadInfo> = {
  "Xenova/all-MiniLM-L6-v2": {
    bytes: 23_685_047,
    files: [
      "config.json",
      "tokenizer.json",
      "tokenizer_config.json",
      "onnx/model_quantized.onnx",
    ],
  },
  "Xenova/vit-base-patch16-224": {
    bytes: 88_327_424,
    files: [
      "config.json",
      "preprocessor_config.json",
      "onnx/model_quantized.onnx",
    ],
  },
  "Xenova/whisper-tiny": {
    bytes: 43_622_127,
    files: [
      "config.json",
      "generation_config.json",
      "preprocessor_config.json",
      "tokenizer.json",
      "tokenizer_config.json",
      "onnx/encoder_model_quantized.onnx",
      "onnx/decoder_model_merged_quantized.onnx",
    ],
  },
  "Xenova/whisper-base": {
    bytes: 79_677_901,
    files: [
      "config.json",
      "generation_config.json",
      "preprocessor_config.json",
      "tokenizer.json",
      "tokenizer_config.json",
      "onnx/encoder_model_quantized.onnx",
      "onnx/decoder_model_merged_quantized.onnx",
    ],
  },
};

/** Date the sizes above were measured from the Hugging Face API. */
export const MODEL_SIZES_MEASURED_AT = "2026-11-16";

/** "23.7 MB" style formatting (decimal MB, one decimal place). */
export function formatBytes(bytes: number): string {
  if (bytes < 1000) return `${bytes} B`;
  if (bytes < 1_000_000) return `${(bytes / 1000).toFixed(1)} KB`;
  if (bytes < 1_000_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`;
  return `${(bytes / 1_000_000_000).toFixed(2)} GB`;
}
