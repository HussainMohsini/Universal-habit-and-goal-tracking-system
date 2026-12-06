"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useEffect } from "react";
import { todayKey } from "@/lib/dates";
import { db } from "@/lib/db";
import { computeProgress } from "@/lib/progress";
import { ensureOccurrences } from "@/lib/services/occurrenceService";

export function usePlanDetail(planId: string) {
  const plan = useLiveQuery(() => db.plans.get(planId), [planId]);
  const tasks = useLiveQuery(async () => {
    const rows = await db.tasks.where("planId").equals(planId).toArray();
    return rows.sort((a, b) => a.order - b.order);
  }, [planId]);
  const milestones = useLiveQuery(async () => {
    const rows = await db.milestones.where("planId").equals(planId).toArray();
    return rows.sort((a, b) => Number(a.completed) - Number(b.completed));
  }, [planId]);
  const logs = useLiveQuery(async () => {
    const rows = await db.activityLogs.where("planId").equals(planId).toArray();
    return rows.sort((a, b) => b.date.localeCompare(a.date));
  }, [planId]);

  useEffect(() => {
    if (!plan) return;
    const today = todayKey();
    const to = plan.endDate && plan.endDate < today ? plan.endDate : today;
    void ensureOccurrences(plan.id, plan.startDate, to);
  }, [plan]);

  const dueLogs = (logs ?? []).filter((l) => l.date <= todayKey());
  const progress = computeProgress(dueLogs);

  return {
    plan,
    tasks: tasks ?? [],
    milestones: milestones ?? [],
    logs: logs ?? [],
    progress,
    loading: plan === undefined,
  };
}
