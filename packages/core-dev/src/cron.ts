/** Standard 5-field cron expressions: parse, describe, compute next runs. */

export interface CronSchedule {
  minutes: Set<number>;
  hours: Set<number>;
  daysOfMonth: Set<number>;
  months: Set<number>;
  daysOfWeek: Set<number>; // 0 = Sunday (7 normalized to 0)
  domRestricted: boolean;
  dowRestricted: boolean;
}

const MONTH_NAMES: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
};
const DOW_NAMES: Record<string, number> = {
  sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6,
};

function parseField(
  field: string,
  min: number,
  max: number,
  names?: Record<string, number>,
): Set<number> {
  const resolve = (token: string): number => {
    const lower = token.toLowerCase();
    if (names && lower in names) return names[lower] as number;
    if (!/^\d+$/.test(token)) throw new Error(`Invalid cron value: ${token}`);
    return Number(token);
  };
  const out = new Set<number>();
  for (const part of field.split(",")) {
    const [rangePart, stepPart] = part.split("/");
    const step = stepPart === undefined ? 1 : Number(stepPart);
    if (!Number.isInteger(step) || step < 1) throw new Error(`Invalid cron step: ${part}`);
    let lo: number;
    let hi: number;
    if (rangePart === "*") {
      lo = min;
      hi = max;
    } else if ((rangePart as string).includes("-")) {
      const [a, b] = (rangePart as string).split("-") as [string, string];
      lo = resolve(a);
      hi = resolve(b);
    } else {
      lo = resolve(rangePart as string);
      hi = stepPart === undefined ? lo : max;
    }
    if (lo < min || hi > max || lo > hi) {
      throw new Error(`Cron value out of range (${min}-${max}): ${part}`);
    }
    for (let v = lo; v <= hi; v += step) out.add(v);
  }
  return out;
}

export function parseCron(expression: string): CronSchedule {
  const fields = expression.trim().split(/\s+/);
  if (fields.length !== 5) {
    throw new Error(`Cron expressions need exactly 5 fields, got ${fields.length}`);
  }
  const [minute, hour, dom, month, dow] = fields as [string, string, string, string, string];
  const daysOfWeek = new Set<number>();
  for (const d of parseField(dow, 0, 7, DOW_NAMES)) daysOfWeek.add(d === 7 ? 0 : d);
  return {
    minutes: parseField(minute, 0, 59),
    hours: parseField(hour, 0, 23),
    daysOfMonth: parseField(dom, 1, 31),
    months: parseField(month, 1, 12, MONTH_NAMES),
    daysOfWeek,
    domRestricted: dom !== "*",
    dowRestricted: dow !== "*",
  };
}

function matches(schedule: CronSchedule, date: Date): boolean {
  if (!schedule.minutes.has(date.getMinutes())) return false;
  if (!schedule.hours.has(date.getHours())) return false;
  if (!schedule.months.has(date.getMonth() + 1)) return false;
  const domOk = schedule.daysOfMonth.has(date.getDate());
  const dowOk = schedule.daysOfWeek.has(date.getDay());
  // Standard cron semantics: when both day fields are restricted, either may match.
  if (schedule.domRestricted && schedule.dowRestricted) return domOk || dowOk;
  if (schedule.domRestricted) return domOk;
  if (schedule.dowRestricted) return dowOk;
  return true;
}

/** Next `count` run times strictly after `from`, in local time. */
export function nextRuns(expression: string, from: Date, count: number): Date[] {
  const schedule = parseCron(expression);
  const out: Date[] = [];
  const cursor = new Date(from.getTime());
  cursor.setSeconds(0, 0);
  cursor.setMinutes(cursor.getMinutes() + 1);
  const limit = 366 * 24 * 60 * 2; // search at most ~2 years of minutes
  for (let i = 0; i < limit && out.length < count; i++) {
    if (matches(schedule, cursor)) out.push(new Date(cursor.getTime()));
    cursor.setMinutes(cursor.getMinutes() + 1);
  }
  return out;
}

export function describeCron(expression: string): string {
  const schedule = parseCron(expression);
  const fmt = (set: Set<number>, all: number) =>
    set.size === all ? "every" : [...set].sort((a, b) => a - b).join(", ");
  return [
    `minute: ${fmt(schedule.minutes, 60)}`,
    `hour: ${fmt(schedule.hours, 24)}`,
    `day of month: ${fmt(schedule.daysOfMonth, 31)}`,
    `month: ${fmt(schedule.months, 12)}`,
    `day of week: ${fmt(schedule.daysOfWeek, 7)} (0 = Sunday)`,
  ].join("; ");
}
