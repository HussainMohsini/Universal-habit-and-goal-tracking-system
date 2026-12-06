import { ipcMain } from "electron";
import * as store from "../db/store";
import { IPC } from "./channels";

export function registerIpcHandlers(): void {
  ipcMain.handle(IPC.getDbInfo, () => store.getDatabaseInfo());
  ipcMain.handle(IPC.listPlans, () => store.listPlans());
  ipcMain.handle(IPC.getPlan, (_e, id: string) => store.getPlan(id));
  ipcMain.handle(IPC.createPlan, (_e, input) => store.createPlan(input));
  ipcMain.handle(IPC.updatePlan, (_e, id: string, input) =>
    store.updatePlan(id, input),
  );
  ipcMain.handle(IPC.setPlanStatus, (_e, id: string, status) =>
    store.setPlanStatus(id, status),
  );
  ipcMain.handle(IPC.deletePlan, (_e, id: string) => store.deletePlan(id));

  ipcMain.handle(IPC.listTasks, (_e, planId: string) => store.listTasks(planId));
  ipcMain.handle(IPC.createTask, (_e, planId: string, title: string, description?: string) =>
    store.createTask(planId, title, description),
  );
  ipcMain.handle(IPC.updateTask, (_e, id: string, patch) => store.updateTask(id, patch));
  ipcMain.handle(IPC.deleteTask, (_e, id: string) => store.deleteTask(id));

  ipcMain.handle(IPC.listMilestones, (_e, planId: string) =>
    store.listMilestones(planId),
  );
  ipcMain.handle(IPC.createMilestone, (_e, planId: string, input) =>
    store.createMilestone(planId, input),
  );
  ipcMain.handle(IPC.updateMilestone, (_e, id: string, patch) =>
    store.updateMilestone(id, patch),
  );
  ipcMain.handle(IPC.deleteMilestone, (_e, id: string) => store.deleteMilestone(id));

  ipcMain.handle(
    IPC.ensureOccurrences,
    (_e, planId: string, from: string, to: string, today?: string) =>
      store.ensureOccurrences(planId, from, to, today),
  );
  ipcMain.handle(IPC.listLogsForPlan, (_e, planId: string, from?: string, to?: string) =>
    store.listLogsForPlan(planId, from, to),
  );
  ipcMain.handle(IPC.setActivityStatus, (_e, id: string, status, note?: string) =>
    store.setActivityStatus(id, status, note),
  );
  ipcMain.handle(IPC.setActivityNote, (_e, id: string, note: string) =>
    store.setActivityNote(id, note),
  );
  ipcMain.handle(IPC.planProgress, (_e, planId: string) => store.planProgress(planId));
  ipcMain.handle(IPC.listAllLogs, () => store.listAllLogs());
  ipcMain.handle(IPC.listAllTasks, () => store.listAllTasks());
  ipcMain.handle(IPC.exportBackup, () => store.exportBackup());
  ipcMain.handle(IPC.importBackup, (_e, payload) => store.importBackup(payload));
}
