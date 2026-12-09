"use client";

import { useEffect, useState } from "react";
import {
  formatElapsed,
  hasSession,
  isSessionRunning,
  sessionElapsedSeconds,
  sessionProgress,
} from "@/lib/sessions";
import type { ActivityLog } from "@/lib/types";

export interface SessionTimerState {
  hasSession: boolean;
  running: boolean;
  elapsedSeconds: number;
  /** `m:ss` / `h:mm:ss` display of the effective elapsed time. */
  display: string;
  /** 0-100 vs targetMinutes, or null when no target is set. */
  percentOfTarget: number | null;
}

/** Live-ticking view of a log's session; re-renders each second while running. */
export function useSessionTimer(
  log: Pick<
    ActivityLog,
    "startedAt" | "runningSince" | "elapsedSeconds" | "targetMinutes"
  > | null,
): SessionTimerState {
  const [now, setNow] = useState(() => new Date());
  const running = isSessionRunning(log ?? { runningSince: null });

  useEffect(() => {
    if (!running) return;
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const elapsed = log ? sessionElapsedSeconds(log, now) : 0;
  return {
    hasSession: log ? hasSession(log) : false,
    running,
    elapsedSeconds: elapsed,
    display: formatElapsed(elapsed),
    percentOfTarget: log ? sessionProgress(log, now) : null,
  };
}
