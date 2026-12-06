import {
  addDays,
  eachDayOfInterval,
  format,
  isAfter,
  isBefore,
  isEqual,
  parseISO,
  startOfDay,
} from "date-fns";

export function toDateKey(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function parseDateKey(key: string): Date {
  return startOfDay(parseISO(key));
}

export function todayKey(now = new Date()): string {
  return toDateKey(now);
}

export function clampRange(
  from: string,
  to: string,
  startDate: string,
  endDate: string | null,
): { from: string; to: string } | null {
  const rangeStart = parseDateKey(from);
  const rangeEnd = parseDateKey(to);
  const planStart = parseDateKey(startDate);
  const planEnd = endDate ? parseDateKey(endDate) : null;

  const start = isBefore(rangeStart, planStart) ? planStart : rangeStart;
  let end = rangeEnd;
  if (planEnd && isAfter(end, planEnd)) end = planEnd;
  if (isAfter(start, end)) return null;
  return { from: toDateKey(start), to: toDateKey(end) };
}

export function enumerateDays(from: string, to: string): string[] {
  return eachDayOfInterval({
    start: parseDateKey(from),
    end: parseDateKey(to),
  }).map(toDateKey);
}

export function isSameOrBefore(a: string, b: string): boolean {
  const da = parseDateKey(a);
  const db = parseDateKey(b);
  return isBefore(da, db) || isEqual(da, db);
}

export function daysBetween(start: string, date: string): number {
  const s = parseDateKey(start);
  const d = parseDateKey(date);
  return Math.round((d.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
}

export function addDaysKey(date: string, amount: number): string {
  return toDateKey(addDays(parseDateKey(date), amount));
}
