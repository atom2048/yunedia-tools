/**
 * Daily step-count keys for the step counter.
 *
 * The counter keeps one localStorage entry per day, named
 * `yt-steps-YYYY-MM-DD`. Without pruning, those entries would
 * accumulate forever (Phase A audit item 16). The retention window is
 * 30 days: on mount the component deletes every dated key older than
 * the window. Only the day's total count is ever stored — no motion
 * data — and the keys live on the steps subdomain's origin only.
 */

export const STEP_KEY_PREFIX = "yt-steps-";
export const STEP_RETENTION_DAYS = 30;

const STEP_KEY_PATTERN = /^yt-steps-(\d{4})-(\d{2})-(\d{2})$/;

/** The storage key for the day containing `d` (local time). */
export function stepDayKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${STEP_KEY_PREFIX}${y}-${m}-${day}`;
}

/**
 * From a list of storage keys, return the step-count keys whose day
 * falls outside the retention window ending today (today plus the
 * previous `retentionDays - 1` days are kept). Keys that do not match
 * the dated pattern exactly are never returned, so unrelated entries
 * are untouched.
 */
export function staleStepKeys(
  keys: readonly string[],
  now: Date,
  retentionDays: number = STEP_RETENTION_DAYS,
): string[] {
  const cutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  cutoff.setDate(cutoff.getDate() - (retentionDays - 1));
  const cutoffTime = cutoff.getTime();
  return keys.filter((key) => {
    const match = STEP_KEY_PATTERN.exec(key);
    if (!match) return false;
    const day = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    return day.getTime() < cutoffTime;
  });
}
