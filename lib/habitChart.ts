import { enumerateDays, todayKey } from "./dates";
import { generateOccurrenceDates } from "./schedule";
import type { ActivityLog, Plan } from "./types";

export interface HabitChartPoint {
  date: string;
  /** Cumulative share of scheduled days reached by this date (0-100). */
  planned: number;
  /** Cumulative share of scheduled days completed by this date, or null for future dates. */
  actual: number | null;
}

export interface HabitChartData {
  points: HabitChartPoint[];
  /** Total scheduled days across the whole chart range. */
  totalDays: number;
  /** Scheduled days at or before today. */
  elapsedDays: number;
  /** Logs marked completed (any date in range). */
  completedDays: number;
  /** completedDays / totalDays, capped at 100. */
  overallPercent: number;
  /** Number of scheduled days still ahead (after today). */
  remainingDays: number;
  rangeFrom: string;
  rangeTo: string;
}

/**
 * Cumulative progress series for a habit across its whole duration.
 * `planned` climbs linearly over scheduled days to 100% at the last one;
 * `actual` climbs on completed days so finishing every scheduled day
 * lands exactly on 100%.
 */
export function buildHabitChart(
  plan: Plan,
  logs: ActivityLog[],
  today = todayKey(),
): HabitChartData {
  const rangeFrom = plan.startDate;
  const rangeTo = plan.endDate ?? today;

  const empty: HabitChartData = {
    points: [],
    totalDays: 0,
    elapsedDays: 0,
    completedDays: 0,
    overallPercent: 0,
    remainingDays: 0,
    rangeFrom,
    rangeTo,
  };
  if (rangeTo < rangeFrom) return empty;

  const scheduled = generateOccurrenceDates(
    plan.schedule,
    plan.startDate,
    rangeFrom,
    rangeTo,
  );
  const totalDays = scheduled.length;
  if (totalDays === 0) return empty;

  const completed = [
    ...new Set(
      logs
        .filter((l) => l.status === "completed")
        .map((l) => l.date)
        .filter((d) => d >= rangeFrom && d <= rangeTo),
    ),
  ].sort();

  const days = enumerateDays(rangeFrom, rangeTo);
  const points: HabitChartPoint[] = [];
  let sIdx = 0;
  let cIdx = 0;
  let elapsedDays = 0;

  for (const date of days) {
    while (sIdx < scheduled.length && scheduled[sIdx] <= date) sIdx += 1;
    while (cIdx < completed.length && completed[cIdx] <= date) cIdx += 1;
    if (date <= today) elapsedDays = sIdx;
    points.push({
      date,
      planned: (sIdx / totalDays) * 100,
      actual: date <= today ? Math.min(100, (cIdx / totalDays) * 100) : null,
    });
  }

  const completedDays = completed.length;
  return {
    points,
    totalDays,
    elapsedDays,
    completedDays,
    overallPercent: Math.min(
      100,
      Math.round((completedDays / totalDays) * 100),
    ),
    remainingDays: Math.max(0, totalDays - elapsedDays),
    rangeFrom,
    rangeTo,
  };
}
