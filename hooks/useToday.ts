"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useEffect } from "react";
import { todayKey } from "@/lib/dates";
import { db } from "@/lib/db";
import { ensureForPlans } from "@/lib/services/occurrenceService";
import type { ActivityLog, Plan, Task } from "@/lib/types";

export interface TodayItem {
  log: ActivityLog;
  plan: Plan;
  task: Task;
}

export function useToday() {
  const today = todayKey();
  const plans = useLiveQuery(
    () => db.plans.filter((p) => p.status === "active").toArray(),
    [],
  );
  const tasks = useLiveQuery(() => db.tasks.toArray(), []);
  const logs = useLiveQuery(
    () => db.activityLogs.where("date").belowOrEqual(today).toArray(),
    [today],
  );

  useEffect(() => {
    if (!plans?.length) return;
    void ensureForPlans(plans, today, today, today);
  }, [plans, today]);

  const taskMap = new Map((tasks ?? []).map((t) => [t.id, t]));
  const planMap = new Map((plans ?? []).map((p) => [p.id, p]));

  const items: TodayItem[] = (logs ?? [])
    .filter((log) => {
      const plan = planMap.get(log.planId);
      if (!plan || plan.status !== "active") return false;
      return log.date === today || log.status === "overdue";
    })
    .map((log) => {
      const plan = planMap.get(log.planId)!;
      const task = taskMap.get(log.taskId);
      if (!task || !task.active) return null;
      return { log, plan, task };
    })
    .filter((x): x is TodayItem => x !== null)
    .sort((a, b) => {
      const rank = (s: string) =>
        s === "overdue" ? 0 : s === "pending" ? 1 : s === "skipped" ? 2 : 3;
      return (
        rank(a.log.status) - rank(b.log.status) ||
        a.plan.title.localeCompare(b.plan.title) ||
        a.task.title.localeCompare(b.task.title)
      );
    });

  return { items, today, loading: plans === undefined };
}
