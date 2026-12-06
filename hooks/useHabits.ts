"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useMemo } from "react";
import { addDaysKey, todayKey } from "@/lib/dates";
import { db } from "@/lib/db";
import {
  completedDateSet,
  computeStreaks,
  habitProgressForLogs,
  isHabitPlan,
  lastNDates,
  statusForDate,
} from "@/lib/habits";
import { ensureOccurrences } from "@/lib/services/occurrenceService";
import type { ActivityLog, Plan, ProgressStats, Task } from "@/lib/types";

export interface HabitItem {
  plan: Plan;
  task: Task;
  todayLog: ActivityLog | null;
  progress: ProgressStats;
  streak: { current: number; best: number };
  history: Array<{ date: string; status: ActivityLog["status"] | "empty" }>;
  logs: ActivityLog[];
}

export function useHabits(historyDays = 28) {
  const today = todayKey();
  const from = addDaysKey(today, -(historyDays - 1));

  const plans = useLiveQuery(
    () => db.plans.filter((p) => p.status === "active").toArray(),
    [],
  );
  const tasks = useLiveQuery(() => db.tasks.toArray(), []);
  const logs = useLiveQuery(() => db.activityLogs.toArray(), []);

  const habitPlans = useMemo(
    () => (plans ?? []).filter(isHabitPlan),
    [plans],
  );

  useEffect(() => {
    let cancelled = false;
    async function hydrate() {
      for (const plan of habitPlans) {
        if (cancelled) return;
        await ensureOccurrences(plan.id, from, today, today);
      }
    }
    if (habitPlans.length) void hydrate();
    return () => {
      cancelled = true;
    };
  }, [habitPlans, from, today]);

  const dates = lastNDates(historyDays, today);

  const items: HabitItem[] = habitPlans
    .flatMap((plan) => {
      const planTasks = (tasks ?? []).filter(
        (t) => t.planId === plan.id && t.active,
      );
      return planTasks.map((task) => {
        const taskLogs = (logs ?? []).filter(
          (l) => l.taskId === task.id && l.date >= from && l.date <= today,
        );
        const todayLog =
          taskLogs.find((l) => l.date === today) ??
          (logs ?? []).find((l) => l.taskId === task.id && l.date === today) ??
          null;
        const completed = completedDateSet(taskLogs);
        return {
          plan,
          task,
          todayLog,
          progress: habitProgressForLogs(taskLogs),
          streak: computeStreaks(completed, today),
          history: dates.map((date) => ({
            date,
            status: statusForDate(taskLogs, date),
          })),
          logs: taskLogs,
        } satisfies HabitItem;
      });
    })
    .sort((a, b) => {
      const aDone = a.todayLog?.status === "completed" ? 1 : 0;
      const bDone = b.todayLog?.status === "completed" ? 1 : 0;
      return (
        aDone - bDone ||
        a.plan.title.localeCompare(b.plan.title) ||
        a.task.title.localeCompare(b.task.title)
      );
    });

  const dueToday = items.filter((i) => i.todayLog != null);
  const completedToday = dueToday.filter(
    (i) => i.todayLog?.status === "completed",
  ).length;

  return {
    items,
    dueToday,
    completedToday,
    today,
    loading: plans === undefined,
    habitPlanCount: habitPlans.length,
  };
}
