import {
  clampRange,
  computeProgress,
  createId,
  generateOccurrenceDates,
  reconcileStatus,
  todayKey,
  type ActivityLog,
  type ActivityStatus,
  type BackupPayload,
  type Milestone,
  type Plan,
  type PlanStatus,
  type ProgressStats,
  type Schedule,
  type Task,
} from "@universal-tracker/shared";
import { getDatabase, getDbPath } from "./connection";
import {
  mapLog,
  mapMilestone,
  mapPlan,
  mapTask,
  type LogRow,
  type MilestoneRow,
  type PlanRow,
  type TaskRow,
} from "./mappers";

export interface CreatePlanInput {
  title: string;
  description?: string;
  type: string;
  startDate: string;
  endDate?: string | null;
  schedule: Schedule;
  color?: string;
}

export interface UpdatePlanInput {
  title?: string;
  description?: string;
  type?: string;
  startDate?: string;
  endDate?: string | null;
  schedule?: Schedule;
  color?: string;
  status?: PlanStatus;
}

function touchPlan(planId: string): void {
  const db = getDatabase();
  db.prepare(`UPDATE plans SET updated_at = ? WHERE id = ?`).run(
    new Date().toISOString(),
    planId,
  );
}

export function listPlans(): Plan[] {
  const rows = getDatabase()
    .prepare(`SELECT * FROM plans ORDER BY updated_at DESC`)
    .all() as PlanRow[];
  return rows.map(mapPlan);
}

export function getPlan(id: string): Plan | null {
  const row = getDatabase()
    .prepare(`SELECT * FROM plans WHERE id = ?`)
    .get(id) as PlanRow | undefined;
  return row ? mapPlan(row) : null;
}

export function createPlan(input: CreatePlanInput): Plan {
  const now = new Date().toISOString();
  const plan: Plan = {
    id: createId("plan"),
    title: input.title.trim(),
    description: (input.description ?? "").trim(),
    type: input.type.trim() || "custom",
    status: "active",
    startDate: input.startDate,
    endDate: input.endDate ?? null,
    schedule: input.schedule,
    color: input.color ?? "#0d9488",
    createdAt: now,
    updatedAt: now,
  };
  getDatabase()
    .prepare(
      `INSERT INTO plans (
        id, title, description, type, status, start_date, end_date,
        schedule_json, color, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      plan.id,
      plan.title,
      plan.description,
      plan.type,
      plan.status,
      plan.startDate,
      plan.endDate,
      JSON.stringify(plan.schedule),
      plan.color,
      plan.createdAt,
      plan.updatedAt,
    );
  return plan;
}

export function updatePlan(id: string, input: UpdatePlanInput): Plan {
  const existing = getPlan(id);
  if (!existing) throw new Error("Plan not found");
  const updated: Plan = {
    ...existing,
    ...input,
    title: input.title !== undefined ? input.title.trim() : existing.title,
    description:
      input.description !== undefined
        ? input.description.trim()
        : existing.description,
    type:
      input.type !== undefined ? input.type.trim() || "custom" : existing.type,
    updatedAt: new Date().toISOString(),
  };
  getDatabase()
    .prepare(
      `UPDATE plans SET
        title = ?, description = ?, type = ?, status = ?,
        start_date = ?, end_date = ?, schedule_json = ?, color = ?, updated_at = ?
      WHERE id = ?`,
    )
    .run(
      updated.title,
      updated.description,
      updated.type,
      updated.status,
      updated.startDate,
      updated.endDate,
      JSON.stringify(updated.schedule),
      updated.color,
      updated.updatedAt,
      id,
    );
  return updated;
}

export function setPlanStatus(id: string, status: PlanStatus): Plan {
  return updatePlan(id, { status });
}

export function deletePlan(id: string): void {
  getDatabase().prepare(`DELETE FROM plans WHERE id = ?`).run(id);
}

export function listTasks(planId: string): Task[] {
  const rows = getDatabase()
    .prepare(
      `SELECT * FROM tasks WHERE plan_id = ? ORDER BY order_index ASC, created_at ASC`,
    )
    .all(planId) as TaskRow[];
  return rows.map(mapTask);
}

export function createTask(
  planId: string,
  title: string,
  description = "",
): Task {
  const existing = listTasks(planId);
  const task: Task = {
    id: createId("task"),
    planId,
    title: title.trim(),
    description: description.trim(),
    active: true,
    order: existing.length,
    createdAt: new Date().toISOString(),
  };
  getDatabase()
    .prepare(
      `INSERT INTO tasks (id, plan_id, title, description, active, order_index, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      task.id,
      task.planId,
      task.title,
      task.description,
      1,
      task.order,
      task.createdAt,
    );
  touchPlan(planId);
  return task;
}

export function updateTask(
  id: string,
  patch: Partial<Pick<Task, "title" | "description" | "active" | "order">>,
): Task {
  const row = getDatabase()
    .prepare(`SELECT * FROM tasks WHERE id = ?`)
    .get(id) as TaskRow | undefined;
  if (!row) throw new Error("Task not found");
  const existing = mapTask(row);
  const updated: Task = {
    ...existing,
    ...patch,
    title: patch.title !== undefined ? patch.title.trim() : existing.title,
    description:
      patch.description !== undefined
        ? patch.description.trim()
        : existing.description,
  };
  getDatabase()
    .prepare(
      `UPDATE tasks SET title = ?, description = ?, active = ?, order_index = ? WHERE id = ?`,
    )
    .run(
      updated.title,
      updated.description,
      updated.active ? 1 : 0,
      updated.order,
      id,
    );
  touchPlan(existing.planId);
  return updated;
}

export function deleteTask(id: string): void {
  const row = getDatabase()
    .prepare(`SELECT plan_id FROM tasks WHERE id = ?`)
    .get(id) as { plan_id: string } | undefined;
  if (!row) return;
  getDatabase().prepare(`DELETE FROM tasks WHERE id = ?`).run(id);
  touchPlan(row.plan_id);
}

export function listMilestones(planId: string): Milestone[] {
  const rows = getDatabase()
    .prepare(`SELECT * FROM milestones WHERE plan_id = ?`)
    .all(planId) as MilestoneRow[];
  return rows
    .map(mapMilestone)
    .sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const ad = a.targetDate ?? "9999-12-31";
      const bd = b.targetDate ?? "9999-12-31";
      return ad.localeCompare(bd) || a.createdAt.localeCompare(b.createdAt);
    });
}

export function createMilestone(
  planId: string,
  input: {
    title: string;
    targetDate?: string | null;
    targetValue?: number | null;
    currentValue?: number | null;
    unit?: string;
  },
): Milestone {
  const milestone: Milestone = {
    id: createId("ms"),
    planId,
    title: input.title.trim(),
    targetDate: input.targetDate ?? null,
    targetValue: input.targetValue ?? null,
    currentValue: input.currentValue ?? null,
    unit: (input.unit ?? "").trim(),
    completed: false,
    createdAt: new Date().toISOString(),
  };
  getDatabase()
    .prepare(
      `INSERT INTO milestones (
        id, plan_id, title, target_date, target_value, current_value, unit, completed, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      milestone.id,
      milestone.planId,
      milestone.title,
      milestone.targetDate,
      milestone.targetValue,
      milestone.currentValue,
      milestone.unit,
      0,
      milestone.createdAt,
    );
  touchPlan(planId);
  return milestone;
}

export function updateMilestone(
  id: string,
  patch: Partial<
    Pick<
      Milestone,
      "title" | "targetDate" | "targetValue" | "currentValue" | "unit" | "completed"
    >
  >,
): Milestone {
  const row = getDatabase()
    .prepare(`SELECT * FROM milestones WHERE id = ?`)
    .get(id) as MilestoneRow | undefined;
  if (!row) throw new Error("Milestone not found");
  const existing = mapMilestone(row);
  const updated: Milestone = {
    ...existing,
    ...patch,
    title: patch.title !== undefined ? patch.title.trim() : existing.title,
    unit: patch.unit !== undefined ? patch.unit.trim() : existing.unit,
  };
  getDatabase()
    .prepare(
      `UPDATE milestones SET
        title = ?, target_date = ?, target_value = ?, current_value = ?,
        unit = ?, completed = ?
      WHERE id = ?`,
    )
    .run(
      updated.title,
      updated.targetDate,
      updated.targetValue,
      updated.currentValue,
      updated.unit,
      updated.completed ? 1 : 0,
      id,
    );
  touchPlan(existing.planId);
  return updated;
}

export function deleteMilestone(id: string): void {
  const row = getDatabase()
    .prepare(`SELECT plan_id FROM milestones WHERE id = ?`)
    .get(id) as { plan_id: string } | undefined;
  if (!row) return;
  getDatabase().prepare(`DELETE FROM milestones WHERE id = ?`).run(id);
  touchPlan(row.plan_id);
}

export function listLogsForPlan(
  planId: string,
  from?: string,
  to?: string,
): ActivityLog[] {
  let rows = getDatabase()
    .prepare(`SELECT * FROM activity_logs WHERE plan_id = ?`)
    .all(planId) as LogRow[];
  if (from) rows = rows.filter((r) => r.date >= from);
  if (to) rows = rows.filter((r) => r.date <= to);
  return rows.map(mapLog).sort((a, b) => a.date.localeCompare(b.date));
}

export function ensureOccurrences(
  planId: string,
  from: string,
  to: string,
  today = todayKey(),
): ActivityLog[] {
  const plan = getPlan(planId);
  if (!plan) return [];
  const range = clampRange(from, to, plan.startDate, plan.endDate);
  if (!range) return [];

  const tasks = listTasks(planId).filter((t) => t.active);
  const dates = generateOccurrenceDates(
    plan.schedule,
    plan.startDate,
    range.from,
    range.to,
  );

  const existing = getDatabase()
    .prepare(`SELECT * FROM activity_logs WHERE plan_id = ?`)
    .all(planId) as LogRow[];
  const byKey = new Map(existing.map((row) => [`${row.task_id}:${row.date}`, row]));

  const insert = getDatabase().prepare(
    `INSERT INTO activity_logs (
      id, plan_id, task_id, date, status, note, completed_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, '', NULL, ?)`,
  );
  const updateStatus = getDatabase().prepare(
    `UPDATE activity_logs SET status = ?, updated_at = ? WHERE id = ?`,
  );

  const now = new Date().toISOString();
  const tx = getDatabase().transaction(() => {
    for (const task of tasks) {
      for (const date of dates) {
        const key = `${task.id}:${date}`;
        const current = byKey.get(key);
        if (!current) {
          const status = reconcileStatus("pending", date, today, plan.status);
          const id = createId("log");
          insert.run(id, planId, task.id, date, status, now);
          byKey.set(key, {
            id,
            plan_id: planId,
            task_id: task.id,
            date,
            status,
            note: "",
            completed_at: null,
            updated_at: now,
          });
        } else {
          const next = reconcileStatus(
            current.status,
            current.date,
            today,
            plan.status,
          );
          if (next !== current.status) {
            updateStatus.run(next, now, current.id);
            current.status = next;
            current.updated_at = now;
          }
        }
      }
    }
  });
  tx();

  return [...byKey.values()]
    .filter((row) => row.date >= range.from && row.date <= range.to)
    .map(mapLog)
    .sort((a, b) => a.date.localeCompare(b.date) || a.taskId.localeCompare(b.taskId));
}

export function setActivityStatus(
  id: string,
  status: ActivityStatus,
  note?: string,
): ActivityLog {
  const row = getDatabase()
    .prepare(`SELECT * FROM activity_logs WHERE id = ?`)
    .get(id) as LogRow | undefined;
  if (!row) throw new Error("Activity not found");
  const now = new Date().toISOString();
  const completedAt = status === "completed" ? now : null;
  const nextNote = note !== undefined ? note : row.note;
  getDatabase()
    .prepare(
      `UPDATE activity_logs SET status = ?, note = ?, completed_at = ?, updated_at = ? WHERE id = ?`,
    )
    .run(status, nextNote, completedAt, now, id);
  return mapLog({
    ...row,
    status,
    note: nextNote,
    completed_at: completedAt,
    updated_at: now,
  });
}

export function setActivityNote(id: string, note: string): ActivityLog {
  const row = getDatabase()
    .prepare(`SELECT * FROM activity_logs WHERE id = ?`)
    .get(id) as LogRow | undefined;
  if (!row) throw new Error("Activity not found");
  const now = new Date().toISOString();
  const trimmed = note.trim();
  getDatabase()
    .prepare(`UPDATE activity_logs SET note = ?, updated_at = ? WHERE id = ?`)
    .run(trimmed, now, id);
  return mapLog({ ...row, note: trimmed, updated_at: now });
}

export function planProgress(planId: string): ProgressStats {
  const today = todayKey();
  const rows = getDatabase()
    .prepare(`SELECT status FROM activity_logs WHERE plan_id = ? AND date <= ?`)
    .all(planId, today) as Array<{ status: ActivityStatus }>;
  return computeProgress(rows);
}

export function exportBackup(): BackupPayload {
  const db = getDatabase();
  const plans = (db.prepare(`SELECT * FROM plans`).all() as PlanRow[]).map(mapPlan);
  const tasks = (db.prepare(`SELECT * FROM tasks`).all() as TaskRow[]).map(mapTask);
  const activityLogs = (
    db.prepare(`SELECT * FROM activity_logs`).all() as LogRow[]
  ).map(mapLog);
  const milestones = (
    db.prepare(`SELECT * FROM milestones`).all() as MilestoneRow[]
  ).map(mapMilestone);
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    plans,
    tasks,
    activityLogs,
    milestones,
  };
}

export function importBackup(payload: BackupPayload): void {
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

  const db = getDatabase();
  const tx = db.transaction(() => {
    db.exec(`
      DELETE FROM activity_logs;
      DELETE FROM milestones;
      DELETE FROM tasks;
      DELETE FROM plans;
    `);

    const insertPlan = db.prepare(
      `INSERT INTO plans (
        id, title, description, type, status, start_date, end_date,
        schedule_json, color, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const plan of payload.plans) {
      insertPlan.run(
        plan.id,
        plan.title,
        plan.description,
        plan.type,
        plan.status,
        plan.startDate,
        plan.endDate,
        JSON.stringify(plan.schedule),
        plan.color,
        plan.createdAt,
        plan.updatedAt,
      );
    }

    const insertTask = db.prepare(
      `INSERT INTO tasks (id, plan_id, title, description, active, order_index, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const task of payload.tasks) {
      insertTask.run(
        task.id,
        task.planId,
        task.title,
        task.description,
        task.active ? 1 : 0,
        task.order,
        task.createdAt,
      );
    }

    const insertLog = db.prepare(
      `INSERT INTO activity_logs (
        id, plan_id, task_id, date, status, note, completed_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const log of payload.activityLogs) {
      insertLog.run(
        log.id,
        log.planId,
        log.taskId,
        log.date,
        log.status,
        log.note,
        log.completedAt,
        log.updatedAt,
      );
    }

    const insertMs = db.prepare(
      `INSERT INTO milestones (
        id, plan_id, title, target_date, target_value, current_value, unit, completed, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const ms of payload.milestones) {
      insertMs.run(
        ms.id,
        ms.planId,
        ms.title,
        ms.targetDate,
        ms.targetValue,
        ms.currentValue,
        ms.unit,
        ms.completed ? 1 : 0,
        ms.createdAt,
      );
    }
  });
  tx();
}

export function getDatabaseInfo(): { path: string } {
  return { path: getDbPath() };
}

export function listAllLogs(): ActivityLog[] {
  return (getDatabase().prepare(`SELECT * FROM activity_logs`).all() as LogRow[]).map(
    mapLog,
  );
}

export function listAllTasks(): Task[] {
  return (getDatabase().prepare(`SELECT * FROM tasks`).all() as TaskRow[]).map(mapTask);
}
