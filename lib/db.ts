import Dexie, { type EntityTable } from "dexie";
import type { ActivityLog, Milestone, Plan, Task } from "./types";

export class TrackerDB extends Dexie {
  plans!: EntityTable<Plan, "id">;
  tasks!: EntityTable<Task, "id">;
  activityLogs!: EntityTable<ActivityLog, "id">;
  milestones!: EntityTable<Milestone, "id">;

  constructor() {
    super("universal-tracker");
    this.version(1).stores({
      plans: "id, status, startDate, updatedAt",
      tasks: "id, planId, order, active",
      activityLogs: "id, planId, taskId, date, status, [planId+date], [taskId+date]",
      milestones: "id, planId, completed, targetDate",
    });
    this.version(2)
      .stores({
        plans: "id, status, startDate, updatedAt",
        tasks: "id, planId, order, active",
        activityLogs:
          "id, planId, taskId, date, status, [planId+date], [taskId+date]",
        milestones: "id, planId, completed, targetDate",
      })
      .upgrade((tx) =>
        tx
          .table("activityLogs")
          .toCollection()
          .modify((log: ActivityLog) => {
            log.startedAt ??= null;
            log.runningSince ??= null;
            log.elapsedSeconds ??= 0;
            log.targetMinutes ??= null;
          }),
      );
  }
}

export const db = new TrackerDB();
