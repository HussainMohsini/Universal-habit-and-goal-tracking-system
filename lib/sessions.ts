import type { ActivityLog } from "./types";

export function isSessionRunning(
  log: Pick<ActivityLog, "runningSince">,
): boolean {
  return log.runningSince != null;
}

export function hasSession(log: Pick<ActivityLog, "startedAt">): boolean {
  return log.startedAt != null;
}

/** Total active seconds: accumulated + the currently-running segment. */
export function sessionElapsedSeconds(
  log: Pick<ActivityLog, "elapsedSeconds" | "runningSince">,
  now: Date = new Date(),
): number {
  const base = log.elapsedSeconds ?? 0;
  if (!log.runningSince) return base;
  const runningMs = now.getTime() - new Date(log.runningSince).getTime();
  return base + Math.max(0, Math.floor(runningMs / 1000));
}

/** 0-100 progress vs targetMinutes, or null when no target is set. */
export function sessionProgress(
  log: Pick<
    ActivityLog,
    "elapsedSeconds" | "runningSince" | "targetMinutes"
  >,
  now: Date = new Date(),
): number | null {
  const target = log.targetMinutes;
  if (target == null || target <= 0) return null;
  const pct = (sessionElapsedSeconds(log, now) / (target * 60)) * 100;
  return Math.min(100, Math.round(pct));
}

/** `m:ss` under an hour, `h:mm:ss` at/over an hour. */
export function formatElapsed(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(s / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const seconds = s % 60;
  const ss = String(seconds).padStart(2, "0");
  if (hours === 0) return `${minutes}:${ss}`;
  return `${hours}:${String(minutes).padStart(2, "0")}:${ss}`;
}

export interface DurationUnits {
  hour: string;
  minute: string;
  underMinute: string;
}

const DEFAULT_UNITS: DurationUnits = {
  hour: "h",
  minute: "min",
  underMinute: "<1 min",
};

/** Human label like "25 min" / "1 h 5 min" for recorded time spent. */
export function formatDuration(
  totalSeconds: number,
  units: DurationUnits = DEFAULT_UNITS,
): string {
  const minutes = Math.round(totalSeconds / 60);
  if (minutes < 1) return units.underMinute;
  if (minutes < 60) return `${minutes} ${units.minute}`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0
    ? `${h} ${units.hour}`
    : `${h} ${units.hour} ${m} ${units.minute}`;
}

export interface Hms {
  hours: number;
  minutes: number;
  seconds: number;
}

/** Split a duration into whole hours/minutes/seconds for editing. */
export function secondsToHms(totalSeconds: number): Hms {
  const s = Math.max(0, Math.floor(totalSeconds));
  return {
    hours: Math.floor(s / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  };
}

/** Combine hour/minute/second fields into total seconds (clamped >= 0). */
export function hmsToSeconds(
  hours: number,
  minutes: number,
  seconds: number,
): number {
  const part = (n: number) =>
    Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0;
  return part(hours) * 3600 + part(minutes) * 60 + part(seconds);
}

/**
 * Fold any currently-running segment into elapsedSeconds and stop the clock.
 * Used by status updates so Complete/Done/Skip/Reset all stop the timer
 * while keeping the accumulated time.
 */
export function finalizeSessionPatch(
  log: Pick<ActivityLog, "elapsedSeconds" | "runningSince">,
  now: Date = new Date(),
): Pick<ActivityLog, "elapsedSeconds" | "runningSince"> {
  if (!log.runningSince) {
    return { elapsedSeconds: log.elapsedSeconds ?? 0, runningSince: null };
  }
  const ms = now.getTime() - new Date(log.runningSince).getTime();
  return {
    elapsedSeconds:
      (log.elapsedSeconds ?? 0) + Math.max(0, Math.floor(ms / 1000)),
    runningSince: null,
  };
}
