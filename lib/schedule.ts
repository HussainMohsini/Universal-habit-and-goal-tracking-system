import { getDate, getDay } from "date-fns";
import { daysBetween, enumerateDays, parseDateKey } from "./dates";
import type { Schedule } from "./types";

export function isScheduledOn(schedule: Schedule, startDate: string, date: string): boolean {
  const day = parseDateKey(date);

  switch (schedule.kind) {
    case "daily":
      return true;
    case "weekly": {
      const days = schedule.daysOfWeek?.length ? schedule.daysOfWeek : [1, 2, 3, 4, 5];
      return days.includes(getDay(day));
    }
    case "monthly": {
      const target = schedule.dayOfMonth ?? 1;
      return getDate(day) === target;
    }
    case "custom": {
      const interval = Math.max(1, schedule.intervalDays ?? 1);
      const offset = daysBetween(startDate, date);
      return offset >= 0 && offset % interval === 0;
    }
    default:
      return false;
  }
}

/** Inclusive date keys in [from, to] that match the plan schedule. */
export function generateOccurrenceDates(
  schedule: Schedule,
  startDate: string,
  from: string,
  to: string,
): string[] {
  return enumerateDays(from, to).filter((date) =>
    isScheduledOn(schedule, startDate, date),
  );
}
