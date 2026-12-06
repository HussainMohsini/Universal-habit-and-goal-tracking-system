"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useState } from "react";
import { addDaysKey, todayKey } from "@/lib/dates";
import { db } from "@/lib/db";
import { computeProgress } from "@/lib/progress";
import { ensureOccurrences } from "@/lib/services/occurrenceService";
import type { Plan, PlanStatus, ProgressStats } from "@/lib/types";

export interface PlanWithProgress extends Plan {
  progress: ProgressStats;
  taskCount: number;
}

export function useLivePlans(statusFilter: PlanStatus | "all" = "all") {
  const plans = useLiveQuery(async () => {
    const all = await db.plans.toArray();
    return all.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, []);

  const tasks = useLiveQuery(() => db.tasks.toArray(), []);
  const logs = useLiveQuery(() => db.activityLogs.toArray(), []);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function hydrate() {
      if (!plans) return;
      const today = todayKey();
      const from = addDaysKey(today, -90);
      for (const plan of plans) {
        if (plan.status === "archived") continue;
        await ensureOccurrences(plan.id, plan.startDate < from ? from : plan.startDate, today);
      }
      if (!cancelled) setReady(true);
    }
    void hydrate();
    return () => {
      cancelled = true;
    };
  }, [plans]);

  const filtered =
    plans?.filter((p) => statusFilter === "all" || p.status === statusFilter) ??
    [];

  const withProgress: PlanWithProgress[] = filtered.map((plan) => {
    const planLogs = (logs ?? []).filter(
      (l) => l.planId === plan.id && l.date <= todayKey(),
    );
    const taskCount = (tasks ?? []).filter((t) => t.planId === plan.id && t.active)
      .length;
    return {
      ...plan,
      progress: computeProgress(planLogs),
      taskCount,
    };
  });

  return {
    plans: withProgress,
    loading: plans === undefined || !ready,
  };
}
