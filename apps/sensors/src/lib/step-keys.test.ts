import { describe, expect, it } from "vitest";
import { STEP_RETENTION_DAYS, staleStepKeys, stepDayKey } from "./step-keys";

describe("stepDayKey", () => {
  it("formats local dates with zero padding", () => {
    expect(stepDayKey(new Date(2026, 0, 5))).toBe("yt-steps-2026-01-05");
    expect(stepDayKey(new Date(2026, 10, 16))).toBe("yt-steps-2026-11-16");
  });
});

describe("staleStepKeys", () => {
  const now = new Date(2026, 10, 16); // 2026-11-16 local

  it("keeps today and the previous 29 days, prunes day 30 and older", () => {
    const keys = [
      "yt-steps-2026-11-16", // today — keep
      "yt-steps-2026-10-18", // 29 days before — keep
      "yt-steps-2026-10-17", // 30 days before — stale
      "yt-steps-2025-12-31", // long past — stale
    ];
    expect(staleStepKeys(keys, now)).toEqual(["yt-steps-2026-10-17", "yt-steps-2025-12-31"]);
  });

  it("never touches keys that are not dated step keys", () => {
    const keys = [
      "yt-steps-forever",
      "yt-steps-2026-1-5",
      "yt-metronome",
      "yt-steps-2026-10-17-extra",
      "other",
    ];
    expect(staleStepKeys(keys, now)).toEqual([]);
  });

  it("respects a custom retention window", () => {
    const keys = ["yt-steps-2026-11-15", "yt-steps-2026-11-16"];
    expect(staleStepKeys(keys, now, 1)).toEqual(["yt-steps-2026-11-15"]);
    expect(staleStepKeys(keys, now, 7)).toEqual([]);
  });

  it("uses the documented default retention", () => {
    expect(STEP_RETENTION_DAYS).toBe(30);
  });
});
