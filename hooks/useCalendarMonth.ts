"use client";

import {
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useMemo } from "react";
import { toDateKey } from "@/lib/dates";
import { db } from "@/lib/db";
import { ensureForPlans } from "@/lib/services/occurrenceService";
import type { ActivityLog, ActivityStatus } from "@/lib/types";

export interface DayCell {
  date: string;
  inMonth: boolean;
  counts: Record<ActivityStatus, number>;
  logs: ActivityLog[];
}

export function useCalendarMonth(anchor: Date, weekStartsOn: 0 | 1 | 2 | 3 | 4 | 5 | 6 = 0) {
  const monthStart = startOfMonth(anchor);
  const monthEnd = endOfMonth(anchor);
  const gridStart = startOfWeek(monthStart, { weekStartsOn });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn });
  const from = toDateKey(gridStart);
  const to = toDateKey(gridEnd);

  const plans = useLiveQuery(
    () => db.plans.filter((p) => p.status !== "archived").toArray(),
    [],
  );
  const logs = useLiveQuery(async () => {
    const all = await db.activityLogs.toArray();
    return all.filter((l) => l.date >= from && l.date <= to);
  }, [from, to]);

  useEffect(() => {
    if (!plans?.length) return;
    void ensureForPlans(plans, from, to);
  }, [plans, from, to]);

  const days = useMemo(() => {
    const byDate = new Map<string, ActivityLog[]>();
    for (const log of logs ?? []) {
      const list = byDate.get(log.date) ?? [];
      list.push(log);
      byDate.set(log.date, list);
    }

    return eachDayOfInterval({ start: gridStart, end: gridEnd }).map((day) => {
      const date = toDateKey(day);
      const dayLogs = byDate.get(date) ?? [];
      const counts: Record<ActivityStatus, number> = {
        pending: 0,
        completed: 0,
        skipped: 0,
        overdue: 0,
      };
      for (const log of dayLogs) counts[log.status] += 1;
      return {
        date,
        inMonth: format(day, "yyyy-MM") === format(anchor, "yyyy-MM"),
        counts,
        logs: dayLogs,
      } satisfies DayCell;
    });
  }, [logs, gridStart, gridEnd, anchor]);

  return { days, from, to, loading: plans === undefined };
}
