export type PlanStatus = "active" | "paused" | "archived";

export type ActivityStatus = "pending" | "completed" | "skipped" | "overdue";

export type ScheduleKind = "daily" | "weekly" | "monthly" | "custom";

export interface Schedule {
  kind: ScheduleKind;
  /** 0=Sun .. 6=Sat when kind === "weekly" */
  daysOfWeek?: number[];
  /** 1-31 when kind === "monthly" */
  dayOfMonth?: number;
  /** Every N days from startDate when kind === "custom" */
  intervalDays?: number;
}

export interface Plan {
  id: string;
  title: string;
  description: string;
  type: string;
  status: PlanStatus;
  startDate: string;
  endDate: string | null;
  schedule: Schedule;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  planId: string;
  title: string;
  description: string;
  active: boolean;
  order: number;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  planId: string;
  taskId: string;
  date: string;
  status: ActivityStatus;
  note: string;
  completedAt: string | null;
  updatedAt: string;
}

export interface Milestone {
  id: string;
  planId: string;
  title: string;
  targetDate: string | null;
  targetValue: number | null;
  currentValue: number | null;
  unit: string;
  completed: boolean;
  createdAt: string;
}

export interface ProgressStats {
  completed: number;
  pending: number;
  skipped: number;
  overdue: number;
  total: number;
  percent: number;
}

export interface BackupPayload {
  version: 1;
  exportedAt: string;
  plans: Plan[];
  tasks: Task[];
  activityLogs: ActivityLog[];
  milestones: Milestone[];
}

export const PLAN_TYPE_PRESETS = [
  "habit",
  "goal",
  "project",
  "routine",
  "custom",
] as const;

/** Friendly, high-contrast accents suitable for most users */
export const PLAN_COLORS = [
  "#0d9488",
  "#0284c7",
  "#06b6d4",
  "#65a30d",
  "#16a34a",
  "#f59e0b",
  "#f97316",
  "#f43f5e",
  "#db2777",
  "#4f46e5",
  "#0f766e",
  "#0369a1",
] as const;
