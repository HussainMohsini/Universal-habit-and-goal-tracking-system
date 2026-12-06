import type { ActivityLog, ActivityStatus, PlanStatus, ProgressStats } from "./types";

export function reconcileStatus(
  status: ActivityStatus,
  date: string,
  today: string,
  planStatus: PlanStatus,
): ActivityStatus {
  if (status === "completed" || status === "skipped") return status;
  if (planStatus !== "active") {
    return status === "overdue" ? "pending" : status;
  }
  if (date < today && (status === "pending" || status === "overdue")) {
    return "overdue";
  }
  if (date >= today && status === "overdue") {
    return "pending";
  }
  return status;
}

export function computeProgress(logs: Pick<ActivityLog, "status">[]): ProgressStats {
  const counts = {
    completed: 0,
    pending: 0,
    skipped: 0,
    overdue: 0,
  };

  for (const log of logs) {
    counts[log.status] += 1;
  }

  const total =
    counts.completed + counts.pending + counts.skipped + counts.overdue;
  const percent = total === 0 ? 0 : Math.round((counts.completed / total) * 100);

  return { ...counts, total, percent };
}
