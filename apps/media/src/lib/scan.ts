/**
 * Document-scan geometry and pixel helpers.
 *
 * Everything here is a pure function over raw RGBA pixel buffers so the
 * math can be verified outside the browser (no DOM, no canvas). The
 * DocumentScan component feeds these functions ImageData taken from a
 * canvas and writes the results back with putImageData.
 *
 * Corner order everywhere is [top-left, top-right, bottom-right,
 * bottom-left], in image pixel coordinates where the image spans
 * (0, 0) to (width, height) and pixel centers sit at half-integers.
 */

export interface ScanPoint {
  x: number;
  y: number;
}

export interface RgbaImage {
  data: Uint8ClampedArray;
  width: number;
  height: number;
}

export type Quad = [ScanPoint, ScanPoint, ScanPoint, ScanPoint];

/** 3x3 homography matrix in row-major order, with h[8] normalized to 1. */
export type Homography = [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
];

/**
 * Solves for the homography that maps each `src` point onto the matching
 * `dst` point (both length 4, same order). Uses the standard 8-equation
 * DLT system with h33 fixed to 1, solved by Gaussian elimination with
 * partial pivoting. Throws when the system is singular (degenerate
 * quad, e.g. three collinear points).
 */
export function solveHomography(src: readonly ScanPoint[], dst: readonly ScanPoint[]): Homography {
  if (src.length !== 4 || dst.length !== 4) {
    throw new Error("solveHomography needs exactly 4 point pairs");
  }
  // Augmented 8x9 matrix.
  const a: number[][] = [];
  for (let i = 0; i < 4; i++) {
    const { x, y } = src[i]!;
    const { x: X, y: Y } = dst[i]!;
    a.push([x, y, 1, 0, 0, 0, -X * x, -X * y, X]);
    a.push([0, 0, 0, x, y, 1, -Y * x, -Y * y, Y]);
  }
  for (let col = 0; col < 8; col++) {
    let pivot = col;
    for (let row = col + 1; row < 8; row++) {
      if (Math.abs(a[row]![col]!) > Math.abs(a[pivot]![col]!)) pivot = row;
    }
    if (Math.abs(a[pivot]![col]!) < 1e-12) {
      throw new Error("degenerate quadrilateral: homography is singular");
    }
    if (pivot !== col) {
      const tmp = a[col]!;
      a[col] = a[pivot]!;
      a[pivot] = tmp;
    }
    const inv = 1 / a[col]![col]!;
    for (let row = 0; row < 8; row++) {
      if (row === col) continue;
      const factor = a[row]![col]! * inv;
      if (factor === 0) continue;
      for (let k = col; k < 9; k++) {
        a[row]![k] = a[row]![k]! - factor * a[col]![k]!;
      }
    }
  }
  const h = a.map((row, i) => row[8]! / row[i]!);
  return [h[0]!, h[1]!, h[2]!, h[3]!, h[4]!, h[5]!, h[6]!, h[7]!, 1];
}

/** Applies a homography to a point (perspective divide included). */
export function applyHomography(h: Homography, p: ScanPoint): ScanPoint {
  const w = h[6] * p.x + h[7] * p.y + h[8];
  return {
    x: (h[0] * p.x + h[1] * p.y + h[2]) / w,
    y: (h[3] * p.x + h[4] * p.y + h[5]) / w,
  };
}

function dist(a: ScanPoint, b: ScanPoint): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Output size for warping `quad` into a rectangle: the longer of the two
 * horizontal edges by the longer of the two vertical edges, with the
 * longest side capped at `maxDim` (aspect preserved).
 */
export function quadOutputSize(
  quad: Quad,
  maxDim = 4096,
): { width: number; height: number } {
  const width = Math.max(dist(quad[0], quad[1]), dist(quad[3], quad[2]));
  const height = Math.max(dist(quad[0], quad[3]), dist(quad[1], quad[2]));
  let w = Math.max(1, Math.round(width));
  let h = Math.max(1, Math.round(height));
  const longest = Math.max(w, h);
  if (longest > maxDim) {
    const scale = maxDim / longest;
    w = Math.max(1, Math.round(w * scale));
    h = Math.max(1, Math.round(h * scale));
  }
  return { width: w, height: h };
}

/**
 * Warps the quadrilateral region of `src` into a straight rectangle.
 * Inverse-maps every output pixel back into the source and samples
 * bilinearly; samples outside the source become white (paper-colored),
 * which is the least surprising fill for a document scan.
 */
export function warpPerspective(src: RgbaImage, quad: Quad): RgbaImage {
  const { width: outW, height: outH } = quadOutputSize(quad);
  const rect: Quad = [
    { x: 0, y: 0 },
    { x: outW, y: 0 },
    { x: outW, y: outH },
    { x: 0, y: outH },
  ];
  // Maps output (rectangle) coordinates back to source coordinates.
  const inv = solveHomography(rect, quad);
  const out = new Uint8ClampedArray(outW * outH * 4);
  const { data, width: sw, height: sh } = src;
  for (let y = 0; y < outH; y++) {
    for (let x = 0; x < outW; x++) {
      const s = applyHomography(inv, { x: x + 0.5, y: y + 0.5 });
      // Bilinear sampling in pixel-index space (centers at integers).
      const u = s.x - 0.5;
      const v = s.y - 0.5;
      const o = (y * outW + x) * 4;
      if (u < -0.5 || v < -0.5 || u > sw - 0.5 || v > sh - 0.5) {
        out[o] = 255;
        out[o + 1] = 255;
        out[o + 2] = 255;
        out[o + 3] = 255;
        continue;
      }
      const x0 = Math.floor(u);
      const y0 = Math.floor(v);
      const fx = u - x0;
      const fy = v - y0;
      const cx0 = Math.min(Math.max(x0, 0), sw - 1);
      const cx1 = Math.min(Math.max(x0 + 1, 0), sw - 1);
      const cy0 = Math.min(Math.max(y0, 0), sh - 1);
      const cy1 = Math.min(Math.max(y0 + 1, 0), sh - 1);
      const i00 = (cy0 * sw + cx0) * 4;
      const i10 = (cy0 * sw + cx1) * 4;
      const i01 = (cy1 * sw + cx0) * 4;
      const i11 = (cy1 * sw + cx1) * 4;
      for (let c = 0; c < 4; c++) {
        const top = data[i00 + c]! * (1 - fx) + data[i10 + c]! * fx;
        const bottom = data[i01 + c]! * (1 - fx) + data[i11 + c]! * fx;
        out[o + c] = top * (1 - fy) + bottom * fy;
      }
    }
  }
  return { data: out, width: outW, height: outH };
}

/** Per-pixel luminance (Rec. 709), one byte per pixel. */
export function grayscaleValues(img: RgbaImage): Uint8Array {
  const gray = new Uint8Array(img.width * img.height);
  const { data } = img;
  for (let i = 0, p = 0; i < gray.length; i++, p += 4) {
    gray[i] = Math.round(
      0.2126 * data[p]! + 0.7152 * data[p + 1]! + 0.0722 * data[p + 2]!,
    );
  }
  return gray;
}

/**
 * Otsu's global threshold: the gray level that maximizes between-class
 * variance. Returns an integer in [0, 255]; a flat image yields its own
 * single level.
 */
export function otsuThreshold(gray: Uint8Array): number {
  const hist = new Float64Array(256);
  for (const v of gray) hist[v]!++;
  const total = gray.length;
  if (total === 0) return 0;
  let sum = 0;
  for (let i = 0; i < 256; i++) sum += i * hist[i]!;
  let sumB = 0;
  let weightB = 0;
  let best = -1;
  let threshold = 0;
  for (let i = 0; i < 256; i++) {
    weightB += hist[i]!;
    if (weightB === 0) continue;
    const weightF = total - weightB;
    if (weightF === 0) break;
    sumB += i * hist[i]!;
    const meanB = sumB / weightB;
    const meanF = (sum - sumB) / weightF;
    const between = weightB * weightF * (meanB - meanF) * (meanB - meanF);
    if (between > best) {
      best = between;
      threshold = i;
    }
  }
  return threshold;
}

function boxBlurGray(gray: Uint8Array, width: number, height: number): Float32Array {
  const out = new Float32Array(gray.length);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let sum = 0;
      let count = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const yy = y + dy;
        if (yy < 0 || yy >= height) continue;
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx;
          if (xx < 0 || xx >= width) continue;
          sum += gray[yy * width + xx]!;
          count++;
        }
      }
      out[y * width + x] = sum / count;
    }
  }
  return out;
}

/**
 * "Document" enhancement: grayscale, percentile contrast stretch
 * (1st–99th percentile mapped to black–white), then a light unsharp
 * mask so text edges stay crisp. Output is opaque grayscale RGB.
 */
export function enhanceDocument(img: RgbaImage): RgbaImage {
  const gray = grayscaleValues(img);
  const hist = new Float64Array(256);
  for (const v of gray) hist[v]!++;
  const total = gray.length;
  const percentile = (q: number): number => {
    let acc = 0;
    for (let i = 0; i < 256; i++) {
      acc += hist[i]!;
      if (acc >= total * q) return i;
    }
    return 255;
  };
  const lo = percentile(0.01);
  const hi = percentile(0.99);
  const stretched = new Uint8Array(total);
  if (hi - lo >= 10) {
    const scale = 255 / (hi - lo);
    for (let i = 0; i < total; i++) {
      stretched[i] = Math.min(255, Math.max(0, (gray[i]! - lo) * scale));
    }
  } else {
    stretched.set(gray);
  }
  const blurred = boxBlurGray(stretched, img.width, img.height);
  const out = new Uint8ClampedArray(total * 4);
  for (let i = 0, p = 0; i < total; i++, p += 4) {
    const v = Math.min(
      255,
      Math.max(0, stretched[i]! + 0.6 * (stretched[i]! - blurred[i]!)),
    );
    out[p] = v;
    out[p + 1] = v;
    out[p + 2] = v;
    out[p + 3] = img.data[p + 3]!;
  }
  return { data: out, width: img.width, height: img.height };
}

/**
 * "Black & white" enhancement: grayscale, then a global Otsu threshold
 * so every pixel becomes pure black or pure white.
 */
export function toBlackAndWhite(img: RgbaImage): RgbaImage {
  const gray = grayscaleValues(img);
  const t = otsuThreshold(gray);
  const out = new Uint8ClampedArray(gray.length * 4);
  for (let i = 0, p = 0; i < gray.length; i++, p += 4) {
    const v = gray[i]! > t ? 255 : 0;
    out[p] = v;
    out[p + 1] = v;
    out[p + 2] = v;
    out[p + 3] = img.data[p + 3]!;
  }
  return { data: out, width: img.width, height: img.height };
}

/**
 * Best-effort document corner detection.
 *
 * Downscales, runs a Sobel edge pass, thresholds the edge magnitudes
 * with Otsu, and takes the four diagonal extremes of the surviving edge
 * points (min/max of x+y and x−y) as the document corners. That model
 * fits a bright, roughly rectangular page photographed against a
 * contrasting background. Returns null when the edge evidence is too
 * weak or the resulting quad is implausible — callers must fall back
 * to manual corners and say so; this is an estimate, never a promise.
 */
export function detectDocumentQuad(img: RgbaImage): Quad | null {
  const MAX_SIDE = 480;
  const scale = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
  const w = Math.max(2, Math.round(img.width * scale));
  const h = Math.max(2, Math.round(img.height * scale));
  // Nearest-neighbor downscale to grayscale.
  const gray = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const sy = Math.min(img.height - 1, Math.floor(y / scale));
    for (let x = 0; x < w; x++) {
      const sx = Math.min(img.width - 1, Math.floor(x / scale));
      const p = (sy * img.width + sx) * 4;
      gray[y * w + x] =
        0.2126 * img.data[p]! + 0.7152 * img.data[p + 1]! + 0.0722 * img.data[p + 2]!;
    }
  }
  const blurred = boxBlurGray(
    Uint8Array.from(gray, (v) => Math.round(v)),
    w,
    h,
  );
  // Sobel magnitudes, borders excluded.
  const mag = new Uint8Array(w * h);
  let maxMag = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const gx =
        -blurred[i - w - 1]! - 2 * blurred[i - 1]! - blurred[i + w - 1]! +
        blurred[i - w + 1]! + 2 * blurred[i + 1]! + blurred[i + w + 1]!;
      const gy =
        -blurred[i - w - 1]! - 2 * blurred[i - w]! - blurred[i - w + 1]! +
        blurred[i + w - 1]! + 2 * blurred[i + w]! + blurred[i + w + 1]!;
      const m = Math.min(255, Math.round(Math.hypot(gx, gy) / 4));
      mag[i] = m;
      if (m > maxMag) maxMag = m;
    }
  }
  if (maxMag < 24) return null; // essentially no edges at all
  const t = Math.max(20, otsuThreshold(mag));
  let tl: ScanPoint | null = null;
  let tr: ScanPoint | null = null;
  let br: ScanPoint | null = null;
  let bl: ScanPoint | null = null;
  let minSum = Infinity;
  let maxSum = -Infinity;
  let minDiff = Infinity;
  let maxDiff = -Infinity;
  let edgeCount = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      if (mag[y * w + x]! < t) continue;
      edgeCount++;
      const sum = x + y;
      const diff = x - y;
      if (sum < minSum) {
        minSum = sum;
        tl = { x, y };
      }
      if (sum > maxSum) {
        maxSum = sum;
        br = { x, y };
      }
      if (diff > maxDiff) {
        maxDiff = diff;
        tr = { x, y };
      }
      if (diff < minDiff) {
        minDiff = diff;
        bl = { x, y };
      }
    }
  }
  if (!tl || !tr || !br || !bl || edgeCount < 40) return null;
  const quad: Quad = [tl, tr, br, bl];
  // Plausibility: distinct corners and a quad covering a sane share of
  // the frame (a document photo, not a stray texture edge).
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      if (dist(quad[i]!, quad[j]!) < Math.min(w, h) * 0.15) return null;
    }
  }
  let area = 0;
  for (let i = 0; i < 4; i++) {
    const a = quad[i]!;
    const b = quad[(i + 1) % 4]!;
    area += a.x * b.y - b.x * a.y;
  }
  if (Math.abs(area) / 2 < w * h * 0.08) return null;
  const inv = 1 / scale;
  return quad.map((p) => ({ x: p.x * inv, y: p.y * inv })) as Quad;
}
