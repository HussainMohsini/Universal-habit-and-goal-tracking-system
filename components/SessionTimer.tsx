"use client";

import { Pause, Pencil, Play, Timer, X } from "lucide-react";
import { useState } from "react";
import { useSessionTimer } from "@/hooks/useSessionTimer";
import { cn } from "@/lib/cn";
import {
  cancelSession,
  editSession,
  pauseSession,
  resumeSession,
  startSession,
} from "@/lib/services/sessionService";
import { formatDuration } from "@/lib/sessions";
import type { ActivityLog } from "@/lib/types";
import { Button } from "./ui";

function parseMinutes(value: string): number | null {
  const n = Number(value);
  if (!value.trim() || !Number.isFinite(n) || n <= 0) return null;
  return Math.round(n);
}

export function SessionTimer({
  log,
  planId,
  taskId,
  date,
  compact = false,
  disabled = false,
}: {
  /** The day's log, or null when no row exists yet for this date. */
  log: ActivityLog | null;
  planId: string;
  taskId: string;
  date: string;
  compact?: boolean;
  disabled?: boolean;
}) {
  const timer = useSessionTimer(log);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [targetInput, setTargetInput] = useState("");
  const [editing, setEditing] = useState(false);
  const [editMinutes, setEditMinutes] = useState("");
  const [editTarget, setEditTarget] = useState("");

  async function run(fn: () => Promise<unknown>) {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Timer update failed.");
    } finally {
      setBusy(false);
    }
  }

  const off = disabled || busy;
  // Sessions can only be managed on open days; completed/skipped logs keep a
  // read-only record of the time spent.
  const canManage = !log || log.status === "pending" || log.status === "overdue";

  if (log && timer.hasSession && !canManage) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
        <Timer className="h-3.5 w-3.5" />
        {formatDuration(log.elapsedSeconds ?? 0)}
      </span>
    );
  }

  if (!timer.hasSession) {
    if (!canManage) return null;
    return (
      <div className={cn("flex flex-wrap items-center gap-2", compact && "gap-1.5")}>
        <Button
          variant="secondary"
          disabled={off}
          onClick={() =>
            void run(() =>
              startSession(planId, taskId, date, parseMinutes(targetInput)),
            )
          }
          className="!px-3 !py-1.5 !text-xs"
        >
          <Play className="h-3.5 w-3.5" />
          Start timer
        </Button>
        <input
          type="number"
          min={1}
          inputMode="numeric"
          value={targetInput}
          onChange={(e) => setTargetInput(e.target.value)}
          placeholder="Target min"
          aria-label="Optional target minutes"
          disabled={off}
          className="w-24 rounded-lg border border-line bg-white px-2 py-1.5 text-xs outline-none ring-brand focus:ring-2 disabled:opacity-50"
        />
        {error ? <span className="text-xs font-semibold text-danger">{error}</span> : null}
      </div>
    );
  }

  return (
    <div className={cn("rounded-2xl bg-white/70 px-3 py-2 ring-1 ring-line", compact && "px-2.5 py-1.5")}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-muted">
          <Timer className={cn("h-3.5 w-3.5", timer.running && "text-emerald-600")} />
          <span className={cn("font-display tabular-nums text-ink", compact ? "text-sm" : "text-base")}>
            {timer.display}
          </span>
          {timer.running ? (
            <span className="text-[10px] font-bold uppercase text-emerald-600">running</span>
          ) : (
            <span className="text-[10px] font-bold uppercase text-amber-600">paused</span>
          )}
          {log?.targetMinutes ? (
            <span className="text-muted">/ {log.targetMinutes} min goal</span>
          ) : null}
        </span>

        <span className="flex flex-wrap gap-1.5">
          {timer.running ? (
            <Button
              variant="secondary"
              disabled={off}
              onClick={() => void run(() => pauseSession(log!.id))}
              className="!px-2.5 !py-1 !text-xs"
            >
              <Pause className="h-3 w-3" />
              Pause
            </Button>
          ) : (
            <Button
              variant="secondary"
              disabled={off}
              onClick={() => void run(() => resumeSession(log!.id))}
              className="!px-2.5 !py-1 !text-xs"
            >
              <Play className="h-3 w-3" />
              Resume
            </Button>
          )}
          <Button
            variant="ghost"
            disabled={off}
            onClick={() => {
              setEditing((v) => !v);
              if (log) {
                setEditMinutes(String(Math.round(timer.elapsedSeconds / 60)));
                setEditTarget(log.targetMinutes ? String(log.targetMinutes) : "");
              }
            }}
            className="!px-2.5 !py-1 !text-xs"
          >
            <Pencil className="h-3 w-3" />
            Edit
          </Button>
          <Button
            variant="ghost"
            disabled={off}
            onClick={() => void run(() => cancelSession(log!.id))}
            className="!px-2.5 !py-1 !text-xs text-danger"
          >
            <X className="h-3 w-3" />
            Cancel
          </Button>
        </span>
      </div>

      {timer.percentOfTarget != null ? (
        <div className="progress-track mt-1.5 h-1.5">
          <div
            className="progress-fill"
            style={{
              width: `${timer.percentOfTarget}%`,
              background: timer.percentOfTarget >= 100 ? "#16a34a" : "#0d9488",
            }}
          />
        </div>
      ) : null}

      {editing ? (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <input
            type="number"
            min={0}
            inputMode="numeric"
            value={editMinutes}
            onChange={(e) => setEditMinutes(e.target.value)}
            aria-label="Minutes spent"
            className="w-24 rounded-lg border border-line bg-white px-2 py-1.5 text-xs outline-none ring-brand focus:ring-2"
          />
          <span className="text-[10px] font-bold uppercase text-muted">min spent</span>
          <input
            type="number"
            min={1}
            inputMode="numeric"
            value={editTarget}
            onChange={(e) => setEditTarget(e.target.value)}
            placeholder="Target"
            aria-label="Target minutes"
            className="w-20 rounded-lg border border-line bg-white px-2 py-1.5 text-xs outline-none ring-brand focus:ring-2"
          />
          <span className="text-[10px] font-bold uppercase text-muted">target</span>
          <Button
            variant="primary"
            disabled={off}
            onClick={() =>
              void run(async () => {
                const minutes = parseMinutes(editMinutes);
                await editSession(log!.id, {
                  elapsedSeconds: (minutes ?? 0) * 60,
                  targetMinutes: editTarget.trim()
                    ? parseMinutes(editTarget)
                    : null,
                });
                setEditing(false);
              })
            }
            className="!px-3 !py-1 !text-xs"
          >
            Save
          </Button>
        </div>
      ) : null}

      {error ? <p className="mt-1 text-xs font-semibold text-danger">{error}</p> : null}
    </div>
  );
}
