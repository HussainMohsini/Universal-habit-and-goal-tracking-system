import { db } from "../db";
import { createId } from "../id";
import type { Plan, PlanStatus, Schedule } from "../types";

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

export async function listPlans(): Promise<Plan[]> {
  const plans = await db.plans.toArray();
  return plans.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getPlan(id: string): Promise<Plan | undefined> {
  return db.plans.get(id);
}

export async function createPlan(input: CreatePlanInput): Promise<Plan> {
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
  await db.plans.add(plan);
  return plan;
}

export async function updatePlan(id: string, input: UpdatePlanInput): Promise<Plan> {
  const existing = await db.plans.get(id);
  if (!existing) throw new Error("Plan not found");
  const updated: Plan = {
    ...existing,
    ...input,
    title: input.title !== undefined ? input.title.trim() : existing.title,
    description:
      input.description !== undefined
        ? input.description.trim()
        : existing.description,
    type: input.type !== undefined ? input.type.trim() || "custom" : existing.type,
    updatedAt: new Date().toISOString(),
  };
  await db.plans.put(updated);
  return updated;
}

export async function setPlanStatus(id: string, status: PlanStatus): Promise<Plan> {
  return updatePlan(id, { status });
}

export async function deletePlan(id: string): Promise<void> {
  await db.transaction("rw", db.plans, db.tasks, db.activityLogs, db.milestones, async () => {
    await db.tasks.where("planId").equals(id).delete();
    await db.activityLogs.where("planId").equals(id).delete();
    await db.milestones.where("planId").equals(id).delete();
    await db.plans.delete(id);
  });
}
