"use client";

import { addMonths, subMonths } from "date-fns";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLiveQuery } from "dexie-react-hooks";
import { useMemo, useState } from "react";
import { useCalendarMonth } from "@/hooks/useCalendarMonth";
import { ACTIVITY_STATUS_KEY, useI18n } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import { db } from "@/lib/db";
import type { ActivityLog } from "@/lib/types";
import { Panel } from "./ui";

export function CalendarMonth() {
  const { t, dir, fmtNum, fmtDate, fmtMonth, weekdayName, weekStartsOn } =
    useI18n();
  const [anchor, setAnchor] = useState(() => new Date());
  const { days, loading } = useCalendarMonth(anchor, weekStartsOn);
  const [selected, setSelected] = useState<string | null>(null);
  const tasks = useLiveQuery(() => db.tasks.toArray(), []);
  const plans = useLiveQuery(() => db.plans.toArray(), []);

  const selectedLogs = useMemo(() => {
    if (!selected) return [] as ActivityLog[];
    return days.find((d) => d.date === selected)?.logs ?? [];
  }, [days, selected]);

  const taskMap = useMemo(
    () => new Map((tasks ?? []).map((task) => [task.id, task])),
    [tasks],
  );
  const planMap = useMemo(
    () => new Map((plans ?? []).map((p) => [p.id, p])),
    [plans],
  );

  const weekdayOrder = useMemo(
    () =>
      Array.from(
        { length: 7 },
        (_, i) => ((weekStartsOn + i) % 7) as 0 | 1 | 2 | 3 | 4 | 5 | 6,
      ),
    [weekStartsOn],
  );

  const PrevIcon = dir === "rtl" ? ChevronRight : ChevronLeft;
  const NextIcon = dir === "rtl" ? ChevronLeft : ChevronRight;
  const slideX = dir === "rtl" ? 8 : -8;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <motion.h2
          key={`${anchor.getFullYear()}-${anchor.getMonth()}`}
          initial={{ opacity: 0, x: slideX }}
          animate={{ opacity: 1, x: 0 }}
          className="font-display text-2xl text-ink sm:text-3xl"
        >
          {fmtMonth(anchor)}
        </motion.h2>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label={t("calendar.prevMonth")}
            onClick={() => setAnchor((d) => subMonths(d, 1))}
            className="rounded-xl border border-white/70 bg-white/80 p-2 shadow-sm hover:bg-white"
          >
            <PrevIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label={t("calendar.nextMonth")}
            onClick={() => setAnchor((d) => addMonths(d, 1))}
            className="rounded-xl border border-white/70 bg-white/80 p-2 shadow-sm hover:bg-white"
          >
            <NextIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold uppercase tracking-wide text-muted">
        {weekdayOrder.map((d) => (
          <div key={d} className="py-2">
            {weekdayName(d)}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {days.map((day, index) => {
          const total =
            day.counts.completed +
            day.counts.pending +
            day.counts.skipped +
            day.counts.overdue;
          return (
            <motion.button
              key={day.date}
              type="button"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: Math.min(index * 0.008, 0.25) }}
              whileHover={{ y: -2 }}
              onClick={() => setSelected(day.date)}
              className={cn(
                "min-h-[4.5rem] rounded-2xl border p-2 text-start transition",
                selected === day.date
                  ? "border-transparent bg-gradient-to-br from-brand to-accent-sky text-white shadow-lg shadow-brand/30"
                  : "border-white/70 bg-white/75 hover:border-brand/30",
                !day.inMonth && "opacity-40",
              )}
            >
              <div
                className={cn(
                  "text-xs font-bold",
                  selected === day.date ? "text-white" : "text-ink",
                )}
              >
                {fmtNum(Number(day.date.slice(-2)))}
              </div>
              {total > 0 ? (
                <div className="mt-2 flex flex-wrap gap-1">
                  {day.counts.completed > 0 ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  ) : null}
                  {day.counts.pending > 0 ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                  ) : null}
                  {day.counts.overdue > 0 ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                  ) : null}
                  {day.counts.skipped > 0 ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                  ) : null}
                </div>
              ) : null}
            </motion.button>
          );
        })}
      </div>

      {loading ? (
        <p className="text-sm text-muted">{t("calendar.loading")}</p>
      ) : null}

      <AnimatePresence mode="wait">
        {selected ? (
          <motion.div
            key={selected}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
          >
            <Panel accent="#0d9488">
              <h3 className="font-display text-lg text-ink">
                {fmtDate(selected)}
              </h3>
              {selectedLogs.length === 0 ? (
                <p className="mt-2 text-sm text-muted">
                  {t("calendar.noActivities")}
                </p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {selectedLogs.map((log) => {
                    const task = taskMap.get(log.taskId);
                    const plan = planMap.get(log.planId);
                    return (
                      <li
                        key={log.id}
                        className="flex items-center gap-2 rounded-xl bg-white/70 px-3 py-2 text-sm"
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ background: plan?.color ?? "#0d9488" }}
                        />
                        <span className="font-semibold text-ink">
                          {t(ACTIVITY_STATUS_KEY[log.status])}
                        </span>
                        <span className="text-muted">
                          · {task?.title ?? t("common.task")}
                          {plan ? ` (${plan.title})` : ""}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Panel>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
