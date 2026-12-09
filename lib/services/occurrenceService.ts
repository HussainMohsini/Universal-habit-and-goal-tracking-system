import { clampRange, todayKey } from "../dates";
import { db } from "../db";
import { createId } from "../id";
import { reconcileStatus } from "../progress";
import { generateOccurrenceDates } from "../schedule";
import { finalizeSessionPatch } from "../sessions";
import type { ActivityLog, ActivityStatus, Plan } from "../types";

export async function ensureOccurrences(
  planId: string,
  from: string,
  to: string,
  today = todayKey(),
): Promise<ActivityLog[]> {
  const plan = await db.plans.get(planId);
  if (!plan) return [];

  const range = clampRange(from, to, plan.startDate, plan.endDate);
  if (!range) return [];

  const tasks = await db.tasks.where("planId").equals(planId).toArray();
  const activeTasks = tasks.filter((t) => t.active);
  const dates = generateOccurrenceDates(
    plan.schedule,
    plan.startDate,
    range.from,
    range.to,
  );

  const existing = await db.activityLogs.where("planId").equals(planId).toArray();
  const byKey = new Map(existing.map((log) => [`${log.taskId}:${log.date}`, log]));

  const toAdd: ActivityLog[] = [];
  const toUpdate: ActivityLog[] = [];
  const now = new Date().toISOString();

  for (const task of activeTasks) {
    for (const date of dates) {
      const key = `${task.id}:${date}`;
      const current = byKey.get(key);
      if (!current) {
        const status = reconcileStatus("pending", date, today, plan.status);
        const log: ActivityLog = {
          id: createId("log"),
          planId,
          taskId: task.id,
          date,
          status,
          note: "",
          completedAt: null,
          updatedAt: now,
          startedAt: null,
          runningSince: null,
          elapsedSeconds: 0,
          targetMinutes: null,
        };
        toAdd.push(log);
        byKey.set(key, log);
      } else {
        const nextStatus = reconcileStatus(
          current.status,
          current.date,
          today,
          plan.status,
        );
        if (nextStatus !== current.status) {
          const updated = { ...current, status: nextStatus, updatedAt: now };
          toUpdate.push(updated);
          byKey.set(key, updated);
        }
      }
    }
  }

  if (toAdd.length || toUpdate.length) {
    await db.transaction("rw", db.activityLogs, async () => {
      if (toAdd.length) await db.activityLogs.bulkAdd(toAdd);
      if (toUpdate.length) await db.activityLogs.bulkPut(toUpdate);
    });
  }

  return [...byKey.values()]
    .filter((log) => log.date >= range.from && log.date <= range.to)
    .sort((a, b) => a.date.localeCompare(b.date) || a.taskId.localeCompare(b.taskId));
}

export async function ensureForPlans(
  plans: Plan[],
  from: string,
  to: string,
  today = todayKey(),
): Promise<ActivityLog[]> {
  const all: ActivityLog[] = [];
  for (const plan of plans) {
    const logs = await ensureOccurrences(plan.id, from, to, today);
    all.push(...logs);
  }
  return all;
}

export async function setActivityStatus(
  id: string,
  status: ActivityStatus,
  note?: string,
): Promise<ActivityLog> {
  const existing = await db.activityLogs.get(id);
  if (!existing) throw new Error("Activity not found");
  const now = new Date();
  const updated: ActivityLog = {
    ...existing,
    status,
    note: note !== undefined ? note : existing.note,
    completedAt: status === "completed" ? now.toISOString() : null,
    updatedAt: now.toISOString(),
    // Any explicit status change stops a running session, keeping the time.
    ...finalizeSessionPatch(existing, now),
  };
  await db.activityLogs.put(updated);
  return updated;
}

/** Ensure the scheduled row exists for task+date, then set its status. */
export async function markHabitDay(
  planId: string,
  taskId: string,
  date: string,
  status: ActivityStatus,
): Promise<ActivityLog> {
  await ensureOccurrences(planId, date, date);
  let log = await db.activityLogs
    .where("[taskId+date]")
    .equals([taskId, date])
    .first();

  if (!log) {
    // Schedule may not include this date — still allow an explicit check-in row.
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

  return setActivityStatus(log.id, status);
}

export async function setActivityNote(id: string, note: string): Promise<ActivityLog> {
  const existing = await db.activityLogs.get(id);
  if (!existing) throw new Error("Activity not found");
  const updated: ActivityLog = {
    ...existing,
    note: note.trim(),
    updatedAt: new Date().toISOString(),
  };
  await db.activityLogs.put(updated);
  return updated;
}

export async function listLogsForPlan(
  planId: string,
  from?: string,
  to?: string,
): Promise<ActivityLog[]> {
  let logs = await db.activityLogs.where("planId").equals(planId).toArray();
  if (from) logs = logs.filter((l) => l.date >= from);
  if (to) logs = logs.filter((l) => l.date <= to);
  return logs.sort((a, b) => a.date.localeCompare(b.date));
}
