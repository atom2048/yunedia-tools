/**
 * Core time/date logic for Yunedia Tools.
 *
 * All date math uses UTC calendar days so results never depend on the
 * viewer's timezone or DST. Timers always compute remaining time from an
 * absolute end timestamp, never by decrementing a counter.
 */

const DAY_MS = 86_400_000;

/** Parse a YYYY-MM-DD string into a UTC Date. Throws on invalid input. */
export function parseISODate(value: string): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) throw new Error(`Invalid date: ${value}`);
  const date = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  if (
    date.getUTCFullYear() !== Number(m[1]) ||
    date.getUTCMonth() !== Number(m[2]) - 1 ||
    date.getUTCDate() !== Number(m[3])
  ) {
    throw new Error(`Invalid date: ${value}`);
  }
  return date;
}

export function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MS);
}

/** Whole days from a to b (b - a). Negative when b is before a. */
export function daysBetween(a: Date, b: Date): number {
  return Math.round((startOfUTCDay(b).getTime() - startOfUTCDay(a).getTime()) / DAY_MS);
}

function startOfUTCDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

/** Add months, clamping the day to the target month's last day (Jan 31 + 1mo = Feb 28). */
export function addMonthsClamped(date: Date, months: number): Date {
  const day = date.getUTCDate();
  const target = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));
  const lastDay = new Date(
    Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0),
  ).getUTCDate();
  return new Date(
    Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), Math.min(day, lastDay)),
  );
}

export interface DateDifference {
  days: number;
  weeks: number;
  remainingDaysAfterWeeks: number;
  months: number;
  remainingDaysAfterMonths: number;
  years: number;
  remainingDaysAfterYears: number;
}

/** Calendar-aware difference between two dates (order-independent). */
export function dateDifference(a: Date, b: Date): DateDifference {
  const [from, to] = a.getTime() <= b.getTime() ? [a, b] : [b, a];
  const days = daysBetween(from, to);
  const weeks = Math.floor(days / 7);

  let years = to.getUTCFullYear() - from.getUTCFullYear();
  if (addMonthsClamped(from, years * 12).getTime() > to.getTime()) years -= 1;
  const afterYears = addMonthsClamped(from, years * 12);

  let months =
    (to.getUTCFullYear() - afterYears.getUTCFullYear()) * 12 +
    (to.getUTCMonth() - afterYears.getUTCMonth());
  if (addMonthsClamped(afterYears, months).getTime() > to.getTime()) months -= 1;
  const afterMonths = addMonthsClamped(afterYears, months);

  return {
    days,
    weeks,
    remainingDaysAfterWeeks: days - weeks * 7,
    months: years * 12 + months,
    remainingDaysAfterMonths: daysBetween(afterMonths, to),
    years,
    remainingDaysAfterYears: daysBetween(afterYears, to),
  };
}

export function isWeekend(date: Date): boolean {
  const day = date.getUTCDay();
  return day === 0 || day === 6;
}

/** A holiday set holds YYYY-MM-DD strings. */
export function isBusinessDay(date: Date, holidays: ReadonlySet<string> = new Set()): boolean {
  return !isWeekend(date) && !holidays.has(toISODate(date));
}

/** Business days in [from, to] inclusive of both ends when they are business days. */
export function countBusinessDays(
  from: Date,
  to: Date,
  holidays: ReadonlySet<string> = new Set(),
): number {
  if (from.getTime() > to.getTime()) return -countBusinessDays(to, from, holidays);
  let count = 0;
  for (let d = startOfUTCDay(from); d.getTime() <= to.getTime(); d = addDays(d, 1)) {
    if (isBusinessDay(d, holidays)) count += 1;
  }
  return count;
}

/** Move `n` business days from `from` (n may be negative). The start day is not counted. */
export function addBusinessDays(
  from: Date,
  n: number,
  holidays: ReadonlySet<string> = new Set(),
): Date {
  const step = n >= 0 ? 1 : -1;
  let remaining = Math.abs(n);
  let d = startOfUTCDay(from);
  while (remaining > 0) {
    d = addDays(d, step);
    if (isBusinessDay(d, holidays)) remaining -= 1;
  }
  return d;
}

export interface Age {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  birthWeekday: number; // 0 = Sunday (UTC)
  nextBirthday: string; // ISO date
  daysUntilNextBirthday: number;
}

export function calculateAge(birth: Date, today: Date): Age {
  if (birth.getTime() > today.getTime()) throw new Error("Birth date is in the future");
  const diff = dateDifference(birth, today);

  const birthdayIn = (year: number): Date => {
    const lastDay = new Date(Date.UTC(year, birth.getUTCMonth() + 1, 0)).getUTCDate();
    return new Date(
      Date.UTC(year, birth.getUTCMonth(), Math.min(birth.getUTCDate(), lastDay)),
    );
  };
  let next = birthdayIn(today.getUTCFullYear());
  if (next.getTime() < startOfUTCDay(today).getTime()) {
    next = birthdayIn(today.getUTCFullYear() + 1);
  }

  return {
    years: diff.years,
    months: diff.months - diff.years * 12,
    days: diff.remainingDaysAfterMonths,
    totalDays: diff.days,
    birthWeekday: birth.getUTCDay(),
    nextBirthday: toISODate(next),
    daysUntilNextBirthday: daysBetween(today, next),
  };
}

/** Remaining milliseconds until an absolute end time. Never negative. */
export function remainingMs(endAt: number, now: number): number {
  return Math.max(0, endAt - now);
}

export interface DurationParts {
  hours: number;
  minutes: number;
  seconds: number;
  tenths: number;
}

export function splitDuration(ms: number): DurationParts {
  const clamped = Math.max(0, Math.floor(ms));
  return {
    hours: Math.floor(clamped / 3_600_000),
    minutes: Math.floor((clamped % 3_600_000) / 60_000),
    seconds: Math.floor((clamped % 60_000) / 1000),
    tenths: Math.floor((clamped % 1000) / 100),
  };
}

export function formatHMS(ms: number): string {
  const p = splitDuration(ms);
  const hh = p.hours > 0 ? `${p.hours}:` : "";
  const mm = String(p.minutes).padStart(2, "0");
  const ss = String(p.seconds).padStart(2, "0");
  return `${hh}${mm}:${ss}`;
}

/** Convert a wall-clock time in one IANA zone to another zone, via Intl. */
export function convertTimeZone(
  isoLocal: string, // "YYYY-MM-DDTHH:mm" interpreted in fromZone
  fromZone: string,
  toZone: string,
): { date: string; time: string; offsetMinutes: number } {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(isoLocal);
  if (!m) throw new Error(`Invalid local time: ${isoLocal}`);
  const guess = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5]));
  const offset = zoneOffsetMs(guess, fromZone);
  const utc = guess - offset;
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: toZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const parts = Object.fromEntries(
    fmt.formatToParts(new Date(utc)).map((p) => [p.type, p.value]),
  );
  return {
    date: `${parts["year"]}-${parts["month"]}-${parts["day"]}`,
    time: `${parts["hour"]}:${parts["minute"]}`,
    offsetMinutes: Math.round(zoneOffsetMs(utc, toZone) / 60_000),
  };
}

/** Offset of a zone at an instant: (local wall clock as UTC) - UTC, in ms. */
export function zoneOffsetMs(utcMs: number, zone: string): number {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  const parts = Object.fromEntries(
    fmt.formatToParts(new Date(utcMs)).map((p) => [p.type, p.value]),
  );
  const asUTC = Date.UTC(
    Number(parts["year"]),
    Number(parts["month"]) - 1,
    Number(parts["day"]),
    Number(parts["hour"]),
    Number(parts["minute"]),
    Number(parts["second"]),
  );
  return asUTC - Math.floor(utcMs / 1000) * 1000;
}

/** All IANA zone names supported by this runtime. */
export function listTimeZones(): string[] {
  const supported = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] })
    .supportedValuesOf;
  if (typeof supported === "function") return supported("timeZone");
  return ["UTC", "Asia/Tokyo", "America/New_York", "Europe/London"];
}
