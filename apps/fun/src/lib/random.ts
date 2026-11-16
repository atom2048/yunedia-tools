/**
 * Unbiased randomness backed by the Web Crypto API.
 *
 * Every outcome in the fun tools (dice, coins, shuffles, draws) comes from
 * `crypto.getRandomValues`. `randomInt` uses rejection sampling so values
 * are uniform even when the range does not divide 2^32 evenly.
 */

const UINT32_RANGE = 0x1_0000_0000; // 2^32

/**
 * Uniform integer in [0, maxExclusive).
 * Throws for non-positive or non-integer bounds.
 */
export function randomInt(maxExclusive: number): number {
  if (!Number.isInteger(maxExclusive) || maxExclusive <= 0) {
    throw new Error("randomInt bound must be a positive integer");
  }
  if (maxExclusive === 1) return 0;
  // Largest multiple of maxExclusive that fits in 2^32. Draws at or above
  // this limit are rejected so every residue is equally likely.
  const limit = UINT32_RANGE - (UINT32_RANGE % maxExclusive);
  const buf = new Uint32Array(1);
  let x = 0;
  do {
    crypto.getRandomValues(buf);
    x = buf[0] as number;
  } while (x >= limit);
  return x % maxExclusive;
}

/** Uniform integer in [minInclusive, maxInclusive]. */
export function randomIntBetween(minInclusive: number, maxInclusive: number): number {
  if (
    !Number.isInteger(minInclusive) ||
    !Number.isInteger(maxInclusive) ||
    maxInclusive < minInclusive
  ) {
    throw new Error("randomIntBetween needs integer bounds with min <= max");
  }
  return minInclusive + randomInt(maxInclusive - minInclusive + 1);
}

/** Uniform float in [0, 1) with 53 bits of randomness. */
export function randomFloat(): number {
  const buf = new Uint32Array(2);
  crypto.getRandomValues(buf);
  const hi = (buf[0] as number) >>> 5; // 27 bits
  const lo = (buf[1] as number) >>> 6; // 26 bits
  return (hi * 67_108_864 + lo) / 9_007_199_254_740_992;
}

/** Fisher-Yates shuffle. Returns a new array; the input is not modified. */
export function shuffle<T>(array: readonly T[]): T[] {
  const out = [...array];
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    const tmp = out[i] as T;
    out[i] = out[j] as T;
    out[j] = tmp;
  }
  return out;
}

/** One uniformly chosen element. Throws on an empty array. */
export function pick<T>(array: readonly T[]): T {
  if (array.length === 0) throw new Error("pick needs a non-empty array");
  return array[randomInt(array.length)] as T;
}
