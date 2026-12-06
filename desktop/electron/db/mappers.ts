import type {
  ActivityLog,
  ActivityStatus,
  Milestone,
  Plan,
  PlanStatus,
  Schedule,
  Task,
} from "@universal-tracker/shared";

export interface PlanRow {
  id: string;
  title: string;
  description: string;
  type: string;
  status: PlanStatus;
  start_date: string;
  end_date: string | null;
  schedule_json: string;
  color: string;
  created_at: string;
  updated_at: string;
}

export interface TaskRow {
  id: string;
  plan_id: string;
  title: string;
  description: string;
  active: number;
  order_index: number;
  created_at: string;
}

export interface LogRow {
  id: string;
  plan_id: string;
  task_id: string;
  date: string;
  status: ActivityStatus;
  note: string;
  completed_at: string | null;
  updated_at: string;
}

export interface MilestoneRow {
  id: string;
  plan_id: string;
  title: string;
  target_date: string | null;
  target_value: number | null;
  current_value: number | null;
  unit: string;
  completed: number;
  created_at: string;
}

export function mapPlan(row: PlanRow): Plan {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    type: row.type,
    status: row.status,
    startDate: row.start_date,
    endDate: row.end_date,
    schedule: JSON.parse(row.schedule_json) as Schedule,
    color: row.color,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapTask(row: TaskRow): Task {
  return {
    id: row.id,
    planId: row.plan_id,
    title: row.title,
    description: row.description,
    active: Boolean(row.active),
    order: row.order_index,
    createdAt: row.created_at,
  };
}

export function mapLog(row: LogRow): ActivityLog {
  return {
    id: row.id,
    planId: row.plan_id,
    taskId: row.task_id,
    date: row.date,
    status: row.status,
    note: row.note,
    completedAt: row.completed_at,
    updatedAt: row.updated_at,
  };
}

export function mapMilestone(row: MilestoneRow): Milestone {
  return {
    id: row.id,
    planId: row.plan_id,
    title: row.title,
    targetDate: row.target_date,
    targetValue: row.target_value,
    currentValue: row.current_value,
    unit: row.unit,
    completed: Boolean(row.completed),
    createdAt: row.created_at,
  };
}
