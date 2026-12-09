import { db } from "../db";
import type { BackupPayload } from "../types";

export async function exportBackup(): Promise<BackupPayload> {
  const [plans, tasks, activityLogs, milestones] = await Promise.all([
    db.plans.toArray(),
    db.tasks.toArray(),
    db.activityLogs.toArray(),
    db.milestones.toArray(),
  ]);

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    plans,
    tasks,
    activityLogs,
    milestones,
  };
}

export async function importBackup(payload: BackupPayload): Promise<void> {
  if (!payload || payload.version !== 1) {
    throw new Error("Unsupported backup version");
  }
  if (
    !Array.isArray(payload.plans) ||
    !Array.isArray(payload.tasks) ||
    !Array.isArray(payload.activityLogs) ||
    !Array.isArray(payload.milestones)
  ) {
    throw new Error("Invalid backup payload");
  }

  await db.transaction(
    "rw",
    db.plans,
    db.tasks,
    db.activityLogs,
    db.milestones,
    async () => {
      await Promise.all([
        db.activityLogs.clear(),
        db.milestones.clear(),
        db.tasks.clear(),
        db.plans.clear(),
      ]);
      if (payload.plans.length) await db.plans.bulkAdd(payload.plans);
      if (payload.tasks.length) await db.tasks.bulkAdd(payload.tasks);
      if (payload.activityLogs.length) {
        // Normalize logs from pre-timer backups.
        const logs = payload.activityLogs.map((log) => ({
          ...log,
          startedAt: log.startedAt ?? null,
          runningSince: log.runningSince ?? null,
          elapsedSeconds: log.elapsedSeconds ?? 0,
          targetMinutes: log.targetMinutes ?? null,
        }));
        await db.activityLogs.bulkAdd(logs);
      }
      if (payload.milestones.length) {
        await db.milestones.bulkAdd(payload.milestones);
      }
    },
  );
}

export function downloadBackupJson(payload: BackupPayload): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `universal-tracker-backup-${payload.exportedAt.slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
