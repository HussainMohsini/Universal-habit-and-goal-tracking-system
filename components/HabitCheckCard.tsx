"use client";

import { motion } from "framer-motion";
import { Check, Flame, RotateCcw } from "lucide-react";
import { useState } from "react";
import type { HabitItem } from "@/hooks/useHabits";
import { setActivityStatus } from "@/lib/services/occurrenceService";
import { cn } from "@/lib/cn";

const cellTone: Record<string, string> = {
  completed: "bg-emerald-500",
  pending: "bg-slate-200",
  overdue: "bg-rose-400",
  skipped: "bg-amber-300",
  empty: "bg-slate-100",
};

export function HabitCheckCard({ habit }: { habit: HabitItem }) {
  const [busy, setBusy] = useState(false);
  const done = habit.todayLog?.status === "completed";
  const due = habit.todayLog != null;
  const skipped = habit.todayLog?.status === "skipped";

  async function toggleDone() {
    if (!habit.todayLog || busy) return;
    setBusy(true);
    try {
      await setActivityStatus(
        habit.todayLog.id,
        done ? "pending" : "completed",
      );
    } finally {
      setBusy(false);
    }
  }

  async function markSkipped() {
    if (!habit.todayLog || busy) return;
    setBusy(true);
    try {
      await setActivityStatus(habit.todayLog.id, "skipped");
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
      <div className="flex items-stretch gap-0">
        <button
          type="button"
          disabled={!due || busy}
          onClick={() => void toggleDone()}
          aria-pressed={done}
          aria-label={done ? `Unmark ${habit.task.title}` : `Mark ${habit.task.title} done`}
          className={cn(
            "flex w-20 shrink-0 flex-col items-center justify-center gap-1 text-white transition disabled:opacity-40",
            done
              ? "bg-gradient-to-b from-emerald-500 to-teal-600"
              : "bg-gradient-to-b from-slate-400 to-slate-500 hover:from-teal-500 hover:to-cyan-600",
          )}
        >
          {done ? (
            <Check className="h-7 w-7" strokeWidth={3} />
          ) : (
            <span className="text-2xl font-bold">○</span>
          )}
          <span className="text-[10px] font-bold uppercase tracking-wide">
            {done ? "Done" : due ? "Tap" : "Off"}
          </span>
        </button>

        <div className="min-w-0 flex-1 p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wide text-muted">
                <span
                  className="mr-1.5 inline-block h-2 w-2 rounded-full"
                  style={{ background: habit.plan.color }}
                />
                {habit.plan.title}
              </p>
              <h3 className="font-display text-xl text-ink">{habit.task.title}</h3>
            </div>
            <div className="flex items-center gap-1 rounded-full bg-orange-100 px-2.5 py-1 text-xs font-bold text-orange-700">
              <Flame className="h-3.5 w-3.5" />
              {habit.streak.current} day
              {habit.streak.current === 1 ? "" : "s"}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-semibold text-muted">
            <span className="rounded-full bg-teal-50 px-2 py-1 text-teal-700">
              {habit.progress.percent}% overall
            </span>
            <span>
              {habit.progress.completed}/{habit.progress.total} check-ins
            </span>
            <span>Best streak {habit.streak.best}</span>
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
            <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-muted">
              Last {habit.history.length} days
            </p>
            <div className="flex flex-wrap gap-1">
              {habit.history.map((day) => (
                <span
                  key={day.date}
                  title={`${day.date}: ${day.status}`}
                  className={cn(
                    "h-3 w-3 rounded-sm",
                    cellTone[day.status] ?? cellTone.empty,
                    day.date === habit.todayLog?.date && "ring-2 ring-ink/30",
                  )}
                />
              ))}
            </div>
          </div>

          {due ? (
            <div className="mt-3 flex gap-2">
              {!done ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void markSkipped()}
                  className="rounded-lg px-2.5 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-50"
                >
                  Skip today
                </button>
              ) : null}
              {done || skipped ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void toggleDone()}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-muted hover:bg-slate-50"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
              ) : null}
            </div>
          ) : (
            <p className="mt-3 text-xs text-muted">Not scheduled for today.</p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
