"use client";

import { motion } from "framer-motion";
import { AlertCircle, Check, CircleDashed, Flame, SkipForward } from "lucide-react";
import { useMemo, useState } from "react";
import type { HabitItem } from "@/hooks/useHabits";
import { todayKey } from "@/lib/dates";
import { setActivityStatus } from "@/lib/services/occurrenceService";
import type { ActivityStatus } from "@/lib/types";
import { cn } from "@/lib/cn";

const cellTone: Record<string, string> = {
  completed: "bg-emerald-500",
  pending: "bg-slate-300",
  overdue: "bg-rose-500",
  skipped: "bg-amber-400",
  empty: "bg-slate-100",
};

const STATUS_ACTIONS: Array<{
  status: ActivityStatus;
  label: string;
  icon: typeof Check;
  active: string;
  idle: string;
}> = [
  {
    status: "completed",
    label: "Completed",
    icon: Check,
    active: "bg-emerald-500 text-white shadow-md shadow-emerald-200",
    idle: "bg-emerald-50 text-emerald-700 hover:bg-emerald-100",
  },
  {
    status: "pending",
    label: "Pending",
    icon: CircleDashed,
    active: "bg-slate-700 text-white shadow-md shadow-slate-300",
    idle: "bg-slate-100 text-slate-600 hover:bg-slate-200",
  },
  {
    status: "skipped",
    label: "Skipped",
    icon: SkipForward,
    active: "bg-amber-500 text-white shadow-md shadow-amber-200",
    idle: "bg-amber-50 text-amber-700 hover:bg-amber-100",
  },
  {
    status: "overdue",
    label: "Overdue",
    icon: AlertCircle,
    active: "bg-rose-500 text-white shadow-md shadow-rose-200",
    idle: "bg-rose-50 text-rose-700 hover:bg-rose-100",
  },
];

export function HabitCheckCard({ habit }: { habit: HabitItem }) {
  const today = todayKey();
  const [busy, setBusy] = useState(false);
  const [selectedDate, setSelectedDate] = useState(today);

  const selectedLog = useMemo(() => {
    if (selectedDate === today) return habit.todayLog;
    return habit.logs.find((l) => l.date === selectedDate) ?? null;
  }, [habit.logs, habit.todayLog, selectedDate, today]);

  const currentStatus = selectedLog?.status ?? null;
  const canMark = selectedLog != null;

  async function mark(status: ActivityStatus) {
    if (!selectedLog || busy) return;
    if (selectedLog.status === status) return;
    setBusy(true);
    try {
      await setActivityStatus(selectedLog.id, status);
    } finally {
      setBusy(false);
    }
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="overflow-hidden rounded-3xl border border-white/80 bg-white/85 shadow-[0_12px_32px_-20px_rgba(15,23,42,0.35)]"
      style={{
        backgroundImage: `linear-gradient(135deg, ${habit.plan.color}22, transparent 45%)`,
      }}
    >
      <div className="p-4 sm:p-5">
        <button
          type="button"
          disabled={!canMark || busy}
          onClick={() => void mark("completed")}
          className={cn(
            "w-full rounded-2xl border border-white/70 p-4 text-left transition disabled:opacity-50",
            currentStatus === "completed"
              ? "bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-200/50"
              : "bg-white/80 hover:bg-emerald-50",
          )}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p
                className={cn(
                  "text-[11px] font-bold uppercase tracking-wide",
                  currentStatus === "completed" ? "text-white/80" : "text-muted",
                )}
              >
                <span
                  className="mr-1.5 inline-block h-2 w-2 rounded-full"
                  style={{
                    background:
                      currentStatus === "completed" ? "#fff" : habit.plan.color,
                  }}
                />
                {habit.plan.title}
              </p>
              <h3
                className={cn(
                  "font-display text-xl",
                  currentStatus === "completed" ? "text-white" : "text-ink",
                )}
              >
                {habit.task.title}
              </h3>
              <p
                className={cn(
                  "mt-1 text-xs font-semibold",
                  currentStatus === "completed" ? "text-white/85" : "text-muted",
                )}
              >
                Tap to mark <span className="underline">{selectedDate}</span> completed
              </p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <div
                className={cn(
                  "flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold",
                  currentStatus === "completed"
                    ? "bg-white/20 text-white"
                    : "bg-orange-100 text-orange-700",
                )}
              >
                <Flame className="h-3.5 w-3.5" />
                {habit.streak.current} day streak
              </div>
              {currentStatus === "completed" ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 text-xs font-bold text-white">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  Completed
                </span>
              ) : null}
            </div>
          </div>
        </button>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-semibold text-muted">
          <span className="rounded-full bg-teal-50 px-2 py-1 text-teal-700">
            {habit.progress.percent}% overall
          </span>
          <span>
            {habit.progress.completed}/{habit.progress.total} check-ins
          </span>
          <span>Best {habit.streak.best}</span>
          <span className="rounded-full bg-slate-100 px-2 py-1 capitalize text-slate-600">
            {selectedDate}: {currentStatus ?? "not scheduled"}
          </span>
        </div>

        <div className="mt-3">
          <div className="progress-track">
            <div
              className="progress-fill shimmer-bar"
              style={{
                width: `${habit.progress.percent}%`,
                background: `linear-gradient(90deg, ${habit.plan.color}, #06b6d4, #16a34a)`,
              }}
            />
          </div>
        </div>

        <div className="mt-4">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-muted">
            Day status — tap a day, then choose below
          </p>
          <div className="flex flex-wrap gap-1.5">
            {habit.history.map((day) => {
              const hasLog = day.status !== "empty";
              return (
                <button
                  key={day.date}
                  type="button"
                  disabled={!hasLog || busy}
                  title={`${day.date}: ${day.status}`}
                  onClick={() => setSelectedDate(day.date)}
                  className={cn(
                    "h-4 w-4 rounded-sm transition disabled:opacity-40",
                    cellTone[day.status] ?? cellTone.empty,
                    selectedDate === day.date && "ring-2 ring-offset-1 ring-ink",
                  )}
                />
              );
            })}
          </div>
        </div>

        {canMark ? (
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {STATUS_ACTIONS.map(({ status, label, icon: Icon, active, idle }) => {
              const isActive = currentStatus === status;
              return (
                <button
                  key={status}
                  type="button"
                  disabled={busy}
                  onClick={() => void mark(status)}
                  aria-pressed={isActive}
                  className={cn(
                    "inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition disabled:opacity-50",
                    isActive ? active : idle,
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              );
            })}
          </div>
        ) : (
          <p className="mt-4 text-xs text-muted">
            Not scheduled for {selectedDate}. Pick another day from the grid.
          </p>
        )}
      </div>
    </motion.div>
  );
}
