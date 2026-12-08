const DAY = 86_400_000;

/** Local calendar date as YYYY-MM-DD. */
export function dateKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Parse YYYY-MM-DD as a local midnight date. Returns null if invalid. */
export function parseDate(s?: string | null): Date | null {
  if (!s) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** Whole calendar days from a to b (b - a). */
export function daysBetween(a: Date, b: Date): number {
  return Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / DAY);
}

export function addDays(d: Date, n: number): Date {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() + n);
  return x;
}

/**
 * Add calendar months. Preserves day-of-month where possible (e.g. 31 Jan + 1
 * month → 28/29 Feb, matching JS Date rollover semantics). Required by the
 * NPHCDA schedule, whose month-labeled visits (5, 6, 7, 9, 12, 15 months) are
 * defined in calendar months, not 30-day blocks.
 */
export function addMonths(d: Date, n: number): Date {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const targetMonth = x.getMonth() + n;
  const day = x.getDate();
  x.setDate(1);
  x.setMonth(targetMonth);
  const lastDayOfTarget = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate();
  x.setDate(Math.min(day, lastDayOfTarget));
  return x;
}

/** Baby's age in whole days (0 on the birth date). Null if dob missing or in the future. */
export function ageInDays(dob?: string | null, now: Date = new Date()): number | null {
  const d = parseDate(dob);
  if (!d) return null;
  const n = daysBetween(d, now);
  return n < 0 ? null : n;
}

export function formatAge(days: number): string {
  if (days < 1) return "Born today";
  if (days < 14) return `${days} day${days === 1 ? "" : "s"} old`;
  if (days < 84) {
    const w = Math.floor(days / 7);
    const r = days % 7;
    return r ? `${w} weeks, ${r} day${r === 1 ? "" : "s"} old` : `${w} weeks old`;
  }
  // months (approx. 30.44 days)
  const months = Math.floor(days / 30.4375);
  const rem = Math.round(days - months * 30.4375);
  if (months >= 12) return "1 year old";
  const weeks = Math.floor(rem / 7);
  return weeks > 0
    ? `${months} months, ${weeks} week${weeks === 1 ? "" : "s"} old`
    : `${months} month${months === 1 ? "" : "s"} old`;
}

export interface Gestation {
  weeks: number;
  days: number;
  trimester: 1 | 2 | 3;
  daysToDue: number;
}

/** Gestational age from the expected due date (40-week pregnancy). Null if out of range. */
export function gestation(dueDate?: string | null, now: Date = new Date()): Gestation | null {
  const due = parseDate(dueDate);
  if (!due) return null;
  const daysToDue = daysBetween(now, due);
  const elapsed = 280 - daysToDue;
  if (elapsed < 0 || elapsed > 300) return null;
  const weeks = Math.floor(elapsed / 7);
  const trimester = weeks < 13 ? 1 : weeks < 28 ? 2 : 3;
  return { weeks, days: elapsed % 7, trimester, daysToDue };
}

const fmt = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" });
const fmtLong = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });
const fmtTime = new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit", hour12: true });

export const formatShort = (d: Date) => fmt.format(d);
export const formatLong = (d: Date) => fmtLong.format(d);
export const formatTime = (ms: number) => fmtTime.format(new Date(ms));

export function relativeDays(target: Date, now: Date = new Date()): string {
  const n = daysBetween(now, target);
  if (n === 0) return "today";
  if (n === 1) return "tomorrow";
  if (n === -1) return "yesterday";
  if (n > 1) return `in ${n} days`;
  return `${-n} days ago`;
}
