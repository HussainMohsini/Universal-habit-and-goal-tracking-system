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

/** Human label like "25 min" / "1 h 5 min" for recorded time spent. */
export function formatDuration(totalSeconds: number): string {
  const minutes = Math.round(totalSeconds / 60);
  if (minutes < 1) return "<1 min";
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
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
