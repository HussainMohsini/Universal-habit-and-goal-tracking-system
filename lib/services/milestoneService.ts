import { db } from "../db";
import { createId } from "../id";
import type { Milestone } from "../types";

export async function listMilestones(planId: string): Promise<Milestone[]> {
  const items = await db.milestones.where("planId").equals(planId).toArray();
  return items.sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    const ad = a.targetDate ?? "9999-12-31";
    const bd = b.targetDate ?? "9999-12-31";
    return ad.localeCompare(bd) || a.createdAt.localeCompare(b.createdAt);
  });
}

export interface CreateMilestoneInput {
  title: string;
  targetDate?: string | null;
  targetValue?: number | null;
  currentValue?: number | null;
  unit?: string;
}

export async function createMilestone(
  planId: string,
  input: CreateMilestoneInput,
): Promise<Milestone> {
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
  await db.milestones.add(milestone);
  await touchPlan(planId);
  return milestone;
}

export async function updateMilestone(
  id: string,
  patch: Partial<
    Pick<
      Milestone,
      "title" | "targetDate" | "targetValue" | "currentValue" | "unit" | "completed"
    >
  >,
): Promise<Milestone> {
  const existing = await db.milestones.get(id);
  if (!existing) throw new Error("Milestone not found");
  const updated: Milestone = {
    ...existing,
    ...patch,
    title: patch.title !== undefined ? patch.title.trim() : existing.title,
    unit: patch.unit !== undefined ? patch.unit.trim() : existing.unit,
  };
  await db.milestones.put(updated);
  await touchPlan(existing.planId);
  return updated;
}

export async function deleteMilestone(id: string): Promise<void> {
  const existing = await db.milestones.get(id);
  if (!existing) return;
  await db.milestones.delete(id);
  await touchPlan(existing.planId);
}

async function touchPlan(planId: string): Promise<void> {
  const plan = await db.plans.get(planId);
  if (!plan) return;
  await db.plans.put({ ...plan, updatedAt: new Date().toISOString() });
}
