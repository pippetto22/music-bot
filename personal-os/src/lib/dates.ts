import { addDays, addMonths, differenceInCalendarDays, endOfMonth, endOfWeek, format, isValid, parseISO, startOfMonth, startOfWeek } from "date-fns";

/**
 * Calendar dates are plain "yyyy-MM-dd" strings everywhere, matching Postgres `date`.
 * A deadline is a day, not an instant, so no time zone can shift it.
 */
export type DateString = string;
export type WeekStart = 0 | 1;

const DAY = "yyyy-MM-dd";
const toString = (d: Date): DateString => format(d, DAY);

export const isDateString = (v: string): boolean => /^\d{4}-\d{2}-\d{2}$/.test(v) && isValid(parseISO(v)) && toString(parseISO(v)) === v;

/** The calendar day of an instant in a time zone. */
export const dayIn = (timeZone: string, at: Date = new Date()): DateString =>
  new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(at);

export function isTimeZone(v: string): boolean {
  try {
    new Intl.DateTimeFormat("en", { timeZone: v });
    return true;
  } catch {
    return false;
  }
}

export const plusDays = (d: DateString, n: number): DateString => toString(addDays(parseISO(d), n));
export const plusMonths = (d: DateString, n: number): DateString => toString(addMonths(parseISO(d), n));
export const daysBetween = (from: DateString, to: DateString): number => differenceInCalendarDays(parseISO(to), parseISO(from));

export function weekOf(d: DateString, weekStartsOn: WeekStart): DateString[] {
  const start = toString(startOfWeek(parseISO(d), { weekStartsOn }));
  return Array.from({ length: 7 }, (_, i) => plusDays(start, i));
}

export function monthOf(d: DateString): { start: DateString; end: DateString } {
  return { start: toString(startOfMonth(parseISO(d))), end: toString(endOfMonth(parseISO(d))) };
}

/** Whole weeks covering the month, for a calendar grid. */
export function monthGrid(d: DateString, weekStartsOn: WeekStart): DateString[] {
  const { start, end } = monthOf(d);
  const first = toString(startOfWeek(parseISO(start), { weekStartsOn }));
  const last = toString(endOfWeek(parseISO(end), { weekStartsOn }));
  return Array.from({ length: daysBetween(first, last) + 1 }, (_, i) => plusDays(first, i));
}

export const formatDay = (d: DateString, pattern = "d MMM yyyy"): string => format(parseISO(d), pattern);

/** "Today", "Tomorrow", "3 days overdue", "Fri", "12 Mar", "12 Mar 2028". */
export function relativeDay(d: DateString, today: DateString): string {
  const n = daysBetween(today, d);
  if (n === 0) return "Today";
  if (n === 1) return "Tomorrow";
  if (n === -1) return "Yesterday";
  if (n > 1 && n < 7) return format(parseISO(d), "EEEE");
  return format(parseISO(d), d.slice(0, 4) === today.slice(0, 4) ? "d MMM" : "d MMM yyyy");
}

export function countdown(d: DateString, today: DateString): string {
  const n = daysBetween(today, d);
  if (n === 0) return "today";
  if (n === 1) return "tomorrow";
  if (n < 0) return n === -1 ? "1 day late" : `${-n} days late`;
  return n < 60 ? `in ${n} days` : `in ${Math.round(n / 30.4)} months`;
}
