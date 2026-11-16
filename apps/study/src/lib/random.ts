/** Random helpers backed by crypto.getRandomValues. */

/** Uniform integer in [min, max] (inclusive). */
export function randInt(min: number, max: number): number {
  const range = max - min + 1;
  if (range <= 0) throw new Error("Invalid range");
  const buf = new Uint32Array(1);
  const limit = Math.floor(0x1_0000_0000 / range) * range;
  let value = 0;
  do {
    crypto.getRandomValues(buf);
    value = buf[0] as number;
  } while (value >= limit);
  return min + (value % range);
}

/** Pick one element uniformly. */
export function pick<T>(items: readonly T[]): T {
  return items[randInt(0, items.length - 1)] as T;
}
