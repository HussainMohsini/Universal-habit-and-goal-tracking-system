import { db } from "../db";
import { createId } from "../id";
import type { Task } from "../types";

export async function listTasks(planId: string): Promise<Task[]> {
  const tasks = await db.tasks.where("planId").equals(planId).toArray();
  return tasks.sort((a, b) => a.order - b.order || a.createdAt.localeCompare(b.createdAt));
}

export async function createTask(
  planId: string,
  title: string,
  description = "",
): Promise<Task> {
  const existing = await db.tasks.where("planId").equals(planId).toArray();
  const task: Task = {
    id: createId("task"),
    planId,
    title: title.trim(),
    description: description.trim(),
    active: true,
    order: existing.length,
    createdAt: new Date().toISOString(),
  };
  await db.tasks.add(task);
  await touchPlan(planId);
  return task;
}

export async function updateTask(
  id: string,
  patch: Partial<Pick<Task, "title" | "description" | "active" | "order">>,
): Promise<Task> {
  const existing = await db.tasks.get(id);
  if (!existing) throw new Error("Task not found");
  const updated: Task = {
    ...existing,
    ...patch,
    title: patch.title !== undefined ? patch.title.trim() : existing.title,
    description:
      patch.description !== undefined
        ? patch.description.trim()
        : existing.description,
  };
  await db.tasks.put(updated);
  await touchPlan(existing.planId);
  return updated;
}

export async function deleteTask(id: string): Promise<void> {
  const existing = await db.tasks.get(id);
  if (!existing) return;
  await db.transaction("rw", db.tasks, db.activityLogs, db.plans, async () => {
    await db.activityLogs.where("taskId").equals(id).delete();
    await db.tasks.delete(id);
    await touchPlan(existing.planId);
  });
}

async function touchPlan(planId: string): Promise<void> {
  const plan = await db.plans.get(planId);
  if (!plan) return;
  await db.plans.put({ ...plan, updatedAt: new Date().toISOString() });
}
