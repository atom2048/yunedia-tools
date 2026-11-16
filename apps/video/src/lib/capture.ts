/**
 * DOM helpers for capturing frames from a <video> element via canvas.
 * Used by the stills extractor and the contact sheet. Not unit-tested
 * (requires a real media pipeline); the planning math lives in
 * frames.ts and is tested there.
 */

export function seekTo(video: HTMLVideoElement, time: number): Promise<void> {
  if (Math.abs(video.currentTime - time) < 0.01 && video.readyState >= 2) {
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      video.removeEventListener("seeked", onSeeked);
      video.removeEventListener("error", onError);
    };
    const onSeeked = () => {
      cleanup();
      resolve();
    };
    const onError = () => {
      cleanup();
      reject(new Error("seek failed"));
    };
    video.addEventListener("seeked", onSeeked);
    video.addEventListener("error", onError);
    video.currentTime = time;
  });
}

export function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("canvas encoding failed"))),
      mime,
      quality,
    );
  });
}

/** Seek the video to `time` and return the frame as an image Blob at native resolution. */
export async function captureFrameAt(
  video: HTMLVideoElement,
  time: number,
  mime: "image/png" | "image/jpeg",
  quality = 0.92,
): Promise<Blob> {
  await seekTo(video, time);
  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx || canvas.width === 0) throw new Error("frame capture unavailable");
  ctx.drawImage(video, 0, 0);
  return canvasToBlob(canvas, mime, mime === "image/jpeg" ? quality : undefined);
}
