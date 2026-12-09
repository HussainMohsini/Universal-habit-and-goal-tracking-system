"use client";

import { motion } from "framer-motion";
import {
  AlertCircle,
  Check,
  CircleDashed,
  Flame,
  SkipForward,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { HabitItem } from "@/hooks/useHabits";
import { ACTIVITY_STATUS_KEY, useI18n } from "@/lib/i18n";
import {
  completedDateSet,
  computeStreaks,
  habitProgressForLogs,
} from "@/lib/habits";
import { todayKey } from "@/lib/dates";
import { markHabitDay } from "@/lib/services/occurrenceService";
import { finalizeSessionPatch } from "@/lib/sessions";
import type { ActivityLog, ActivityStatus, ProgressStats } from "@/lib/types";
import { cn } from "@/lib/cn";
import { ProgressRing } from "./ProgressRing";
import { HabitProgressChart } from "./HabitProgressChart";
import { SessionTimer } from "./SessionTimer";

const cellTone: Record<string, string> = {
  completed: "bg-emerald-500",
  pending: "bg-slate-300",
  overdue: "bg-rose-500",
  skipped: "bg-amber-400",
  empty: "bg-slate-100",
};

const STATUS_ACTIONS: Array<{
  status: ActivityStatus;
  icon: typeof Check;
  active: string;
  idle: string;
}> = [
  {
    status: "completed",
    icon: Check,
    active: "bg-emerald-500 text-white shadow-md shadow-emerald-200",
    idle: "bg-emerald-50 text-emerald-800 hover:bg-emerald-100",
  },
  {
    status: "pending",
    icon: CircleDashed,
    active: "bg-slate-700 text-white shadow-md shadow-slate-300",
    idle: "bg-slate-100 text-slate-700 hover:bg-slate-200",
  },
  {
    status: "skipped",
    icon: SkipForward,
    active: "bg-amber-500 text-white shadow-md shadow-amber-200",
    idle: "bg-amber-50 text-amber-800 hover:bg-amber-100",
  },
  {
    status: "overdue",
    icon: AlertCircle,
    active: "bg-rose-500 text-white shadow-md shadow-rose-200",
    idle: "bg-rose-50 text-rose-800 hover:bg-rose-100",
  },
];

function applyStatusToLogs(
  logs: ActivityLog[],
  date: string,
  status: ActivityStatus,
  planId: string,
  taskId: string,
): ActivityLog[] {
  const now = new Date().toISOString();
  const idx = logs.findIndex((l) => l.date === date);
  if (idx === -1) {
    return [
      ...logs,
      {
        id: `optimistic_${taskId}_${date}`,
        planId,
        taskId,
        date,
        status,
        note: "",
        completedAt: status === "completed" ? now : null,
        updatedAt: now,
        startedAt: null,
        runningSince: null,
        elapsedSeconds: 0,
        targetMinutes: null,
      },
    ];
  }
  return logs.map((l, i) =>
    i === idx
      ? {
          ...l,
          status,
          completedAt: status === "completed" ? now : null,
          updatedAt: now,
          ...finalizeSessionPatch(l),
        }
      : l,
  );
}

export function HabitCheckCard({ habit }: { habit: HabitItem }) {
  const { t, fmtNum, fmtPercent, fmtDate, fmtDuration } = useI18n();
  const today = todayKey();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState(today);
  const [optimisticLogs, setOptimisticLogs] = useState<ActivityLog[] | null>(
    null,
  );

  // Sync optimistic overlay when live Dexie data catches up
  useEffect(() => {
    setOptimisticLogs(null);
  }, [habit.logs]);

  const logs = optimisticLogs ?? habit.logs;

  const selectedLog = useMemo(
    () => logs.find((l) => l.date === selectedDate) ?? null,
    [logs, selectedDate],
  );

  const currentStatus = selectedLog?.status ?? null;

  const progress: ProgressStats = useMemo(
    () => habitProgressForLogs(logs),
    [logs],
  );

  const streak = useMemo(
    () => computeStreaks(completedDateSet(logs), today),
    [logs, today],
  );

  const history = useMemo(() => {
    const byDate = new Map(logs.map((l) => [l.date, l.status]));
    return habit.history.map((day) => ({
      date: day.date,
      status: (byDate.get(day.date) ?? day.status) as ActivityLog["status"] | "empty",
    }));
  }, [habit.history, logs]);

  async function mark(status: ActivityStatus) {
    if (busy) return;
    setError(null);
    setBusy(true);

    // Optimistic UI — progress % + buttons update immediately
    setOptimisticLogs((prev) =>
      applyStatusToLogs(
        prev ?? habit.logs,
        selectedDate,
        status,
        habit.plan.id,
        habit.task.id,
      ),
    );

    try {
      await markHabitDay(habit.plan.id, habit.task.id, selectedDate, status);
    } catch (err) {
      setOptimisticLogs(null);
      setError(err instanceof Error ? err.message : t("habit.error"));
    } finally {
      setBusy(false);
    }
  }

  const statusLabel = (status: ActivityStatus | "empty" | null): string =>
    status && status !== "empty"
      ? t(ACTIVITY_STATUS_KEY[status])
      : t("habit.notMarked");

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="overflow-hidden rounded-3xl border border-white/80 bg-white/90 shadow-[0_12px_32px_-20px_rgba(15,23,42,0.35)]"
      style={{
        backgroundImage: `linear-gradient(135deg, ${habit.plan.color}24, transparent 48%)`,
      }}
    >
      <div className="p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex shrink-0 flex-col items-center gap-1 rounded-2xl bg-white/80 px-3 py-3 shadow-sm">
            <ProgressRing
              percent={progress.percent}
              color={habit.plan.color}
              size={88}
              stroke={8}
            />
            <p className="text-[11px] font-bold uppercase tracking-wide text-muted">
              {t("habit.progress")}
            </p>
            <p className="font-display text-2xl text-ink">
              {fmtPercent(progress.percent)}
            </p>
          </div>

          <div className="min-w-0 flex-1">
            <button
              type="button"
              disabled={busy}
              onClick={() => void mark("completed")}
              className={cn(
                "w-full rounded-2xl border border-white/70 p-4 text-start transition disabled:opacity-60",
                currentStatus === "completed"
                  ? "bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-200/50"
                  : "bg-white/85 hover:bg-emerald-50",
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p
                    className={cn(
                      "text-[11px] font-bold uppercase tracking-wide",
                      currentStatus === "completed"
                        ? "text-white/80"
                        : "text-muted",
                    )}
                  >
                    <span
                      className="me-1.5 inline-block h-2 w-2 rounded-full"
                      style={{
                        background:
                          currentStatus === "completed"
                            ? "#fff"
                            : habit.plan.color,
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
                      currentStatus === "completed"
                        ? "text-white/85"
                        : "text-muted",
                    )}
                  >
                    {t("habit.tapToMark", { date: fmtDate(selectedDate) })}
                  </p>
                </div>
                <div
                  className={cn(
                    "flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold",
                    currentStatus === "completed"
                      ? "bg-white/20 text-white"
                      : "bg-orange-100 text-orange-700",
                  )}
                >
                  <Flame className="h-3.5 w-3.5" />
                  {t("habit.dayStreak", { count: fmtNum(streak.current) })}
                </div>
              </div>
            </button>

            <div className="mt-3">
              <SessionTimer
                log={selectedLog}
                planId={habit.plan.id}
                taskId={habit.task.id}
                date={selectedDate}
                disabled={busy}
              />
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs font-bold">
              <div className="rounded-xl bg-emerald-50 px-2 py-2 text-emerald-700">
                <p className="text-[10px] uppercase text-emerald-600/80">
                  {t("habit.done")}
                </p>
                <p className="font-display text-lg">
                  {fmtNum(progress.completed)}
                </p>
              </div>
              <div className="rounded-xl bg-slate-100 px-2 py-2 text-slate-700">
                <p className="text-[10px] uppercase text-slate-500">
                  {t("status.pending")}
                </p>
                <p className="font-display text-lg">
                  {fmtNum(progress.pending)}
                </p>
              </div>
              <div className="rounded-xl bg-rose-50 px-2 py-2 text-rose-700">
                <p className="text-[10px] uppercase text-rose-600/80">
                  {t("status.overdue")}
                </p>
                <p className="font-display text-lg">
                  {fmtNum(progress.overdue)}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-3">
          <div className="mb-1 flex justify-between text-xs font-bold text-muted">
            <span>{t("habit.completion")}</span>
            <span className="text-ink">{fmtPercent(progress.percent)}</span>
          </div>
          <div className="progress-track h-3">
            <div
              className="progress-fill shimmer-bar"
              style={{
                width: `${progress.percent}%`,
                background: `linear-gradient(90deg, ${habit.plan.color}, #06b6d4, #16a34a)`,
              }}
            />
          </div>
          <p className="mt-1 text-xs text-muted">
            {t("habit.stats", {
              completed: fmtNum(progress.completed),
              skipped: fmtNum(progress.skipped),
              total: fmtNum(progress.total),
              best: fmtNum(streak.best),
            })}
          </p>
        </div>

        <div className="mt-4">
          <HabitProgressChart plan={habit.plan} task={habit.task} />
        </div>

        <div className="mt-4">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-muted">
            {t("habit.selectDay")}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {history.map((day) => (
              <button
                key={day.date}
                type="button"
                disabled={busy}
                title={`${fmtDate(day.date)}: ${statusLabel(day.status)}`}
                onClick={() => setSelectedDate(day.date)}
                className={cn(
                  "h-4 w-4 rounded-sm transition",
                  cellTone[day.status] ?? cellTone.empty,
                  selectedDate === day.date && "ring-2 ring-offset-1 ring-ink",
                )}
              />
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {STATUS_ACTIONS.map(({ status, icon: Icon, active, idle }) => {
            const isActive = currentStatus === status;
            return (
              <button
                key={status}
                type="button"
                disabled={busy}
                onClick={() => void mark(status)}
                aria-pressed={isActive}
                className={cn(
                  "inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-3 text-xs font-bold transition disabled:opacity-50",
                  isActive ? active : idle,
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {t(ACTIVITY_STATUS_KEY[status])}
              </button>
            );
          })}
        </div>

        {error ? (
          <p className="mt-3 text-sm font-semibold text-danger">{error}</p>
        ) : (
          <p className="mt-3 text-xs text-muted">
            {t("habit.selectedDay")}: <strong>{fmtDate(selectedDate)}</strong>
            {currentStatus ? (
              <>
                {" "}
                · {t("habit.status")}{" "}
                <strong>{t(ACTIVITY_STATUS_KEY[currentStatus])}</strong>
              </>
            ) : (
              ` · ${t("habit.notMarked")}`
            )}
            {selectedLog && selectedLog.elapsedSeconds > 0 ? (
              <>
                {" "}
                · {t("habit.timeSpent")}{" "}
                <strong>{fmtDuration(selectedLog.elapsedSeconds)}</strong>
              </>
            ) : null}
          </p>
        )}
      </div>
    </motion.div>
  );
}
