import { describe, expect, it } from "vitest";
import {
  addBusinessDays,
  calculateAge,
  convertTimeZone,
  countBusinessDays,
  dateDifference,
  daysBetween,
  formatHMS,
  parseISODate,
  remainingMs,
} from "./index.js";

describe("dateDifference", () => {
  it("counts whole days", () => {
    const d = dateDifference(parseISODate("2026-01-01"), parseISODate("2026-01-11"));
    expect(d.days).toBe(10);
    expect(d.weeks).toBe(1);
    expect(d.remainingDaysAfterWeeks).toBe(3);
  });
  it("is order independent", () => {
    const a = dateDifference(parseISODate("2026-03-01"), parseISODate("2025-03-01"));
    expect(a.years).toBe(1);
    expect(a.days).toBe(365);
  });
  it("handles month boundaries", () => {
    const d = dateDifference(parseISODate("2026-01-31"), parseISODate("2026-03-01"));
    expect(d.months).toBe(1);
    expect(d.remainingDaysAfterMonths).toBe(1);
  });
});

describe("business days", () => {
  const holidays = new Set(["2026-01-01"]);
  it("excludes weekends and holidays", () => {
    // 2026-01-01 (Thu, holiday) .. 2026-01-07 (Wed): business days = Jan 2, 5, 6, 7
    expect(
      countBusinessDays(parseISODate("2026-01-01"), parseISODate("2026-01-07"), holidays),
    ).toBe(4);
  });
  it("adds business days skipping weekends", () => {
    // Friday 2026-01-02 + 1 business day = Monday 2026-01-05
    const r = addBusinessDays(parseISODate("2026-01-02"), 1, holidays);
    expect(r.toISOString().slice(0, 10)).toBe("2026-01-05");
  });
});

describe("age", () => {
  it("calculates exact age", () => {
    const age = calculateAge(parseISODate("2003-12-25"), parseISODate("2026-11-16"));
    expect(age.years).toBe(22);
    expect(age.months).toBe(10);
    expect(age.days).toBe(22);
    expect(age.birthWeekday).toBe(4); // Thursday
  });
});

describe("timer math", () => {
  it("never returns negative remaining time", () => {
    expect(remainingMs(1000, 1500)).toBe(0);
    expect(remainingMs(2000, 1500)).toBe(500);
  });
  it("formats HMS", () => {
    expect(formatHMS(3_723_000)).toBe("1:02:03");
    expect(formatHMS(65_000)).toBe("01:05");
  });
});

describe("timezone conversion", () => {
  it("converts Tokyo to UTC", () => {
    const r = convertTimeZone("2026-01-15T12:00", "Asia/Tokyo", "UTC");
    expect(r.time).toBe("03:00");
    expect(r.date).toBe("2026-01-15");
  });
  it("handles DST in New York", () => {
    const summer = convertTimeZone("2026-07-01T12:00", "America/New_York", "UTC");
    expect(summer.time).toBe("16:00"); // EDT = UTC-4
    const winter = convertTimeZone("2026-01-01T12:00", "America/New_York", "UTC");
    expect(winter.time).toBe("17:00"); // EST = UTC-5
  });
});

describe("parseISODate", () => {
  it("rejects impossible dates", () => {
    expect(() => parseISODate("2026-02-30")).toThrow();
    expect(daysBetween(parseISODate("2026-01-01"), parseISODate("2026-01-02"))).toBe(1);
  });
});
