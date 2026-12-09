import { db } from "../db";
import { createId } from "../id";
import type { ActivityLog } from "../types";
import { ensureOccurrences } from "./occurrenceService";

function runningSegmentSeconds(log: ActivityLog, now: Date): number {
  if (!log.runningSince) return 0;
  const ms = now.getTime() - new Date(log.runningSince).getTime();
  return Math.max(0, Math.floor(ms / 1000));
}

async function getLog(logId: string): Promise<ActivityLog> {
  const log = await db.activityLogs.get(logId);
  if (!log) throw new Error("Activity not found");
  return log;
}

/** Ensure the scheduled row exists for task+date (same contract as markHabitDay). */
async function ensureLog(
  planId: string,
  taskId: string,
  date: string,
): Promise<ActivityLog> {
  await ensureOccurrences(planId, date, date);
  let log = await db.activityLogs
    .where("[taskId+date]")
    .equals([taskId, date])
    .first();

  if (!log) {
    const now = new Date().toISOString();
    log = {
      id: createId("log"),
      planId,
      taskId,
      date,
      status: "pending",
      note: "",
      completedAt: null,
      updatedAt: now,
      startedAt: null,
      runningSince: null,
      elapsedSeconds: 0,
      targetMinutes: null,
    };
    await db.activityLogs.add(log);
  }
  return log;
}

export async function startSession(
  planId: string,
  taskId: string,
  date: string,
  targetMinutes?: number | null,
): Promise<ActivityLog> {
  const log = await ensureLog(planId, taskId, date);
  const now = new Date().toISOString();
  const updated: ActivityLog = {
    ...log,
    startedAt: log.startedAt ?? now,
    runningSince: now,
    targetMinutes:
      targetMinutes === undefined ? log.targetMinutes : targetMinutes,
    updatedAt: now,
  };
  await db.activityLogs.put(updated);
  return updated;
}

export async function pauseSession(logId: string): Promise<ActivityLog> {
  const log = await getLog(logId);
  const now = new Date();
  const updated: ActivityLog = {
    ...log,
    elapsedSeconds: (log.elapsedSeconds ?? 0) + runningSegmentSeconds(log, now),
    runningSince: null,
    updatedAt: now.toISOString(),
  };
  await db.activityLogs.put(updated);
  return updated;
}

export async function resumeSession(logId: string): Promise<ActivityLog> {
  const log = await getLog(logId);
  const now = new Date().toISOString();
  const updated: ActivityLog = {
    ...log,
    startedAt: log.startedAt ?? now,
    runningSince: now,
    updatedAt: now,
  };
  await db.activityLogs.put(updated);
  return updated;
}

export async function editSession(
  logId: string,
  patch: { elapsedSeconds?: number; targetMinutes?: number | null },
): Promise<ActivityLog> {
  const log = await getLog(logId);
  const now = new Date();
  const updated: ActivityLog = { ...log, updatedAt: now.toISOString() };
  if (patch.elapsedSeconds !== undefined) {
    updated.elapsedSeconds = Math.max(0, Math.floor(patch.elapsedSeconds));
    // Keep the running clock consistent after a manual adjustment.
    if (updated.runningSince) updated.runningSince = now.toISOString();
  }
  if (patch.targetMinutes !== undefined) {
    updated.targetMinutes = patch.targetMinutes;
  }
  await db.activityLogs.put(updated);
  return updated;
}

export async function cancelSession(logId: string): Promise<ActivityLog> {
  const log = await getLog(logId);
  const updated: ActivityLog = {
    ...log,
    startedAt: null,
    runningSince: null,
    elapsedSeconds: 0,
    targetMinutes: null,
    updatedAt: new Date().toISOString(),
  };
  await db.activityLogs.put(updated);
  return updated;
}
