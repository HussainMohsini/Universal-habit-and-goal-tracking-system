import { addDaysKey, todayKey } from "./dates";
import type { ActivityLog, Plan, ProgressStats } from "./types";
import { computeProgress } from "./progress";

export function isHabitPlan(plan: Pick<Plan, "type" | "schedule">): boolean {
  const type = plan.type.trim().toLowerCase();
  if (type === "habit" || type === "routine") return true;
  return plan.schedule.kind === "daily";
}

/** Dates with completed status, unique + sorted ascending. */
export function completedDateSet(logs: ActivityLog[]): Set<string> {
  const set = new Set<string>();
  for (const log of logs) {
    if (log.status === "completed") set.add(log.date);
  }
  return set;
}

/**
 * Current streak: consecutive scheduled/completed days ending at `today`
 * if today is complete, otherwise ending at yesterday.
 * Best streak: longest consecutive run in the completed set.
 */
export function computeStreaks(
  completedDates: Set<string>,
  today = todayKey(),
): { current: number; best: number } {
  const sorted = [...completedDates].sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const date of sorted) {
    if (prev && addDaysKey(prev, 1) === date) run += 1;
    else run = 1;
    best = Math.max(best, run);
    prev = date;
  }

  let current = 0;
  let cursor = completedDates.has(today) ? today : addDaysKey(today, -1);
  while (completedDates.has(cursor)) {
    current += 1;
    cursor = addDaysKey(cursor, -1);
  }

  return { current, best };
}

export function habitProgressForLogs(logs: ActivityLog[]): ProgressStats {
  const due = logs.filter((l) => l.date <= todayKey());
  return computeProgress(due);
}

export function lastNDates(n: number, end = todayKey()): string[] {
  const dates: string[] = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    dates.push(addDaysKey(end, -i));
  }
  return dates;
}

export function statusForDate(
  logs: ActivityLog[],
  date: string,
): ActivityLog["status"] | "empty" {
  const log = logs.find((l) => l.date === date);
  return log?.status ?? "empty";
}
