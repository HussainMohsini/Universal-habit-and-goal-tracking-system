"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, SkipForward } from "lucide-react";
import { useState } from "react";
import { ACTIVITY_STATUS_KEY, useI18n } from "@/lib/i18n";
import {
  setActivityNote,
  setActivityStatus,
} from "@/lib/services/occurrenceService";
import type { ActivityLog, ActivityStatus, Plan, Task } from "@/lib/types";
import { Button } from "./ui";
import { SessionTimer } from "./SessionTimer";

const statusTone: Record<ActivityStatus, string> = {
  pending: "bg-slate-100 text-slate-600",
  completed: "bg-emerald-100 text-emerald-700",
  skipped: "bg-amber-100 text-amber-700",
  overdue: "bg-rose-100 text-rose-700",
};

export function ActivityRow({
  log,
  task,
  plan,
  showPlan = false,
}: {
  log: ActivityLog;
  task: Task;
  plan?: Plan;
  showPlan?: boolean;
}) {
  const { t, fmtDate } = useI18n();
  const [noteOpen, setNoteOpen] = useState(Boolean(log.note));
  const [note, setNote] = useState(log.note);
  const [busy, setBusy] = useState(false);
  const [burst, setBurst] = useState(false);

  async function updateStatus(status: ActivityStatus) {
    setBusy(true);
    try {
      await setActivityStatus(log.id, status);
      if (status === "completed") {
        setBurst(true);
        window.setTimeout(() => setBurst(false), 600);
      }
    } finally {
      setBusy(false);
    }
  }

  async function saveNote() {
    setBusy(true);
    try {
      await setActivityNote(log.id, note);
    } finally {
      setBusy(false);
    }
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-2xl border border-white/70 bg-white/85 p-4 shadow-[0_8px_24px_-18px_rgba(15,23,42,0.35)]"
      style={
        plan
          ? {
              backgroundImage: `linear-gradient(120deg, ${plan.color}14, transparent 40%)`,
            }
          : undefined
      }
    >
      <AnimatePresence>
        {burst ? (
          <motion.div
            key="burst"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-emerald-300/30 via-sky-300/20 to-orange-300/30"
          />
        ) : null}
      </AnimatePresence>

      <div className="relative flex flex-wrap items-start justify-between gap-3">
        <div>
          {showPlan && plan ? (
            <p className="text-xs font-bold uppercase tracking-wide text-muted">
              <span
                className="me-1.5 inline-block h-2 w-2 rounded-full"
                style={{ background: plan.color }}
              />
              {plan.title}
            </p>
          ) : null}
          <p className={`font-semibold text-ink ${burst ? "pop-burst" : ""}`}>
            {task.title}
          </p>
          <p className="mt-0.5 text-xs text-muted">{fmtDate(log.date)}</p>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${statusTone[log.status]}`}
        >
          {t(ACTIVITY_STATUS_KEY[log.status])}
        </span>
      </div>

      <div className="relative mt-3">
        <SessionTimer
          log={log}
          planId={log.planId}
          taskId={log.taskId}
          date={log.date}
          compact
          disabled={busy}
        />
      </div>

      <div className="relative mt-3 flex flex-wrap gap-2">
        <Button
          variant="success"
          disabled={busy || log.status === "completed"}
          onClick={() => void updateStatus("completed")}
          className="!px-3 !py-1.5 !text-xs"
        >
          <Check className="h-3.5 w-3.5" />
          {t("habit.done")}
        </Button>
        <Button
          variant="secondary"
          disabled={busy || log.status === "skipped"}
          onClick={() => void updateStatus("skipped")}
          className="!px-3 !py-1.5 !text-xs"
        >
          <SkipForward className="h-3.5 w-3.5" />
          {t("activity.skip")}
        </Button>
        <Button
          variant="ghost"
          disabled={busy}
          onClick={() => void updateStatus("pending")}
          className="!px-3 !py-1.5 !text-xs"
        >
          {t("activity.reset")}
        </Button>
        <Button
          variant="ghost"
          onClick={() => setNoteOpen((v) => !v)}
          className="!px-3 !py-1.5 !text-xs"
        >
          {t("activity.note")}
        </Button>
      </div>

      <AnimatePresence>
        {noteOpen ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="relative mt-3 overflow-hidden"
          >
            <div className="flex gap-2 pt-1">
              <input
                className="flex-1 rounded-xl border border-line bg-white px-3 py-2 text-sm outline-none ring-brand focus:ring-2"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={t("activity.notePh")}
              />
              <Button
                disabled={busy}
                onClick={() => void saveNote()}
                className="!rounded-xl"
              >
                {t("common.save")}
              </Button>
            </div>
          </motion.div>
        ) : log.note ? (
          <p className="relative mt-2 text-sm text-muted">{log.note}</p>
        ) : null}
      </AnimatePresence>
    </motion.div>
  );
}
