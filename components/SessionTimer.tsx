"use client";

import { Pause, Pencil, Play, Timer, X } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { useSessionTimer } from "@/hooks/useSessionTimer";
import { cn } from "@/lib/cn";
import {
  cancelSession,
  editSession,
  pauseSession,
  resumeSession,
  startSession,
} from "@/lib/services/sessionService";
import { hmsToSeconds, secondsToHms } from "@/lib/sessions";
import type { ActivityLog } from "@/lib/types";
import { Button } from "./ui";

interface HmsInput {
  h: string;
  m: string;
  s: string;
}

const EMPTY_HMS: HmsInput = { h: "", m: "", s: "" };

function toHmsInput(totalSeconds: number): HmsInput {
  const { hours, minutes, seconds } = secondsToHms(totalSeconds);
  return {
    h: hours ? String(hours) : "",
    m: minutes ? String(minutes) : "",
    s: seconds ? String(seconds) : "",
  };
}

/** Total seconds from an h/m/s group, or null when every field is empty. */
function readHms(input: HmsInput): number | null {
  if (!input.h.trim() && !input.m.trim() && !input.s.trim()) return null;
  const num = (v: string) => (v.trim() ? Number(v) : 0);
  const secs = hmsToSeconds(num(input.h), num(input.m), num(input.s));
  return Number.isFinite(secs) ? secs : null;
}

/** Hour/minute/second input group for a duration. */
function DurationFields({
  value,
  onChange,
  disabled,
}: {
  value: HmsInput;
  onChange: (v: HmsInput) => void;
  disabled?: boolean;
}) {
  const { t } = useI18n();
  const fields: Array<{ key: keyof HmsInput; unit: string; aria: string }> = [
    { key: "h", unit: t("session.unitH"), aria: t("session.hours") },
    { key: "m", unit: t("session.unitM"), aria: t("session.minutes") },
    { key: "s", unit: t("session.unitS"), aria: t("session.seconds") },
  ];
  return (
    <span className="inline-flex items-center gap-1">
      {fields.map((f) => (
        <span key={f.key} className="inline-flex items-center gap-0.5">
          <input
            type="number"
            min={0}
            inputMode="numeric"
            value={value[f.key]}
            onChange={(e) => onChange({ ...value, [f.key]: e.target.value })}
            aria-label={f.aria}
            disabled={disabled}
            className="w-12 rounded-lg border border-line bg-white px-1.5 py-1.5 text-xs outline-none ring-brand focus:ring-2 disabled:opacity-50"
          />
          <span className="text-[10px] font-bold uppercase text-muted">
            {f.unit}
          </span>
        </span>
      ))}
    </span>
  );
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
  const { t, localize, fmtDuration } = useI18n();
  const timer = useSessionTimer(log);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [targetInput, setTargetInput] = useState<HmsInput>(EMPTY_HMS);
  const [editing, setEditing] = useState(false);
  const [editSpent, setEditSpent] = useState<HmsInput>(EMPTY_HMS);
  const [editTarget, setEditTarget] = useState<HmsInput>(EMPTY_HMS);

  async function run(fn: () => Promise<unknown>) {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("session.error"));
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
        {fmtDuration(log.elapsedSeconds ?? 0)}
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
            void run(() => {
              const secs = readHms(targetInput);
              return startSession(
                planId,
                taskId,
                date,
                secs != null ? secs / 60 : null,
              );
            })
          }
          className="!px-3 !py-1.5 !text-xs"
        >
          <Play className="h-3.5 w-3.5" />
          {t("session.start")}
        </Button>
        <DurationFields
          value={targetInput}
          onChange={setTargetInput}
          disabled={off}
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
            {localize(timer.display)}
          </span>
          {timer.running ? (
            <span className="text-[10px] font-bold uppercase text-emerald-600">
              {t("session.running")}
            </span>
          ) : (
            <span className="text-[10px] font-bold uppercase text-amber-600">
              {t("session.paused")}
            </span>
          )}
          {log?.targetMinutes ? (
            <span className="text-muted">
              /{" "}
              {t("session.goal", {
                duration: fmtDuration(log.targetMinutes * 60),
              })}
            </span>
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
              {t("session.pause")}
            </Button>
          ) : (
            <Button
              variant="secondary"
              disabled={off}
              onClick={() => void run(() => resumeSession(log!.id))}
              className="!px-2.5 !py-1 !text-xs"
            >
              <Play className="h-3 w-3" />
              {t("session.resume")}
            </Button>
          )}
          <Button
            variant="ghost"
            disabled={off}
            onClick={() => {
              setEditing((v) => !v);
              if (log) {
                setEditSpent(toHmsInput(timer.elapsedSeconds));
                setEditTarget(
                  log.targetMinutes
                    ? toHmsInput(log.targetMinutes * 60)
                    : EMPTY_HMS,
                );
              }
            }}
            className="!px-2.5 !py-1 !text-xs"
          >
            <Pencil className="h-3 w-3" />
            {t("session.edit")}
          </Button>
          <Button
            variant="ghost"
            disabled={off}
            onClick={() => void run(() => cancelSession(log!.id))}
            className="!px-2.5 !py-1 !text-xs text-danger"
          >
            <X className="h-3 w-3" />
            {t("session.cancel")}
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
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="inline-flex items-center gap-1.5">
            <DurationFields
              value={editSpent}
              onChange={setEditSpent}
              disabled={off}
            />
            <span className="text-[10px] font-bold uppercase text-muted">
              {t("session.spent")}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <DurationFields
              value={editTarget}
              onChange={setEditTarget}
              disabled={off}
            />
            <span className="text-[10px] font-bold uppercase text-muted">
              {t("session.target")}
            </span>
          </span>
          <Button
            variant="primary"
            disabled={off}
            onClick={() =>
              void run(async () => {
                const targetSecs = readHms(editTarget);
                await editSession(log!.id, {
                  elapsedSeconds: readHms(editSpent) ?? 0,
                  targetMinutes:
                    targetSecs != null ? targetSecs / 60 : null,
                });
                setEditing(false);
              })
            }
            className="!px-3 !py-1 !text-xs"
          >
            {t("session.save")}
          </Button>
        </div>
      ) : null}

      {error ? <p className="mt-1 text-xs font-semibold text-danger">{error}</p> : null}
    </div>
  );
}
