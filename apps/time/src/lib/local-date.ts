/** Helpers for treating an ISO date string as an abstract calendar day in
 * the viewer's local timezone (core-time math itself is UTC-based). */

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

/** Today's date as YYYY-MM-DD in the viewer's local timezone. */
export function todayLocalISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Current local time as a datetime-local value (YYYY-MM-DDTHH:mm). */
export function nowLocalInput(): string {
  const d = new Date();
  return `${todayLocalISO()}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
