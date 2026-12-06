import { contextBridge, ipcRenderer } from "electron";
import type {
  ActivityLog,
  ActivityStatus,
  BackupPayload,
  Milestone,
  Plan,
  PlanStatus,
  ProgressStats,
  Schedule,
  Task,
} from "@universal-tracker/shared";
import { IPC } from "./ipc/channels";

export interface CreatePlanInput {
  title: string;
  description?: string;
  type: string;
  startDate: string;
  endDate?: string | null;
  schedule: Schedule;
  color?: string;
}

export interface TrackerApi {
  getDbInfo: () => Promise<{ path: string }>;
  listPlans: () => Promise<Plan[]>;
  getPlan: (id: string) => Promise<Plan | null>;
  createPlan: (input: CreatePlanInput) => Promise<Plan>;
  updatePlan: (
    id: string,
    input: Partial<CreatePlanInput> & { status?: PlanStatus },
  ) => Promise<Plan>;
  setPlanStatus: (id: string, status: PlanStatus) => Promise<Plan>;
  deletePlan: (id: string) => Promise<void>;
  listTasks: (planId: string) => Promise<Task[]>;
  createTask: (planId: string, title: string, description?: string) => Promise<Task>;
  updateTask: (
    id: string,
    patch: Partial<Pick<Task, "title" | "description" | "active" | "order">>,
  ) => Promise<Task>;
  deleteTask: (id: string) => Promise<void>;
  listMilestones: (planId: string) => Promise<Milestone[]>;
  createMilestone: (
    planId: string,
    input: {
      title: string;
      targetDate?: string | null;
      targetValue?: number | null;
      currentValue?: number | null;
      unit?: string;
    },
  ) => Promise<Milestone>;
  updateMilestone: (
    id: string,
    patch: Partial<
      Pick<
        Milestone,
        "title" | "targetDate" | "targetValue" | "currentValue" | "unit" | "completed"
      >
    >,
  ) => Promise<Milestone>;
  deleteMilestone: (id: string) => Promise<void>;
  ensureOccurrences: (
    planId: string,
    from: string,
    to: string,
    today?: string,
  ) => Promise<ActivityLog[]>;
  listLogsForPlan: (
    planId: string,
    from?: string,
    to?: string,
  ) => Promise<ActivityLog[]>;
  setActivityStatus: (
    id: string,
    status: ActivityStatus,
    note?: string,
  ) => Promise<ActivityLog>;
  setActivityNote: (id: string, note: string) => Promise<ActivityLog>;
  planProgress: (planId: string) => Promise<ProgressStats>;
  listAllLogs: () => Promise<ActivityLog[]>;
  listAllTasks: () => Promise<Task[]>;
  exportBackup: () => Promise<BackupPayload>;
  importBackup: (payload: BackupPayload) => Promise<void>;
}

const api: TrackerApi = {
  getDbInfo: () => ipcRenderer.invoke(IPC.getDbInfo),
  listPlans: () => ipcRenderer.invoke(IPC.listPlans),
  getPlan: (id) => ipcRenderer.invoke(IPC.getPlan, id),
  createPlan: (input) => ipcRenderer.invoke(IPC.createPlan, input),
  updatePlan: (id, input) => ipcRenderer.invoke(IPC.updatePlan, id, input),
  setPlanStatus: (id, status) => ipcRenderer.invoke(IPC.setPlanStatus, id, status),
  deletePlan: (id) => ipcRenderer.invoke(IPC.deletePlan, id),
  listTasks: (planId) => ipcRenderer.invoke(IPC.listTasks, planId),
  createTask: (planId, title, description) =>
    ipcRenderer.invoke(IPC.createTask, planId, title, description),
  updateTask: (id, patch) => ipcRenderer.invoke(IPC.updateTask, id, patch),
  deleteTask: (id) => ipcRenderer.invoke(IPC.deleteTask, id),
  listMilestones: (planId) => ipcRenderer.invoke(IPC.listMilestones, planId),
  createMilestone: (planId, input) =>
    ipcRenderer.invoke(IPC.createMilestone, planId, input),
  updateMilestone: (id, patch) => ipcRenderer.invoke(IPC.updateMilestone, id, patch),
  deleteMilestone: (id) => ipcRenderer.invoke(IPC.deleteMilestone, id),
  ensureOccurrences: (planId, from, to, today) =>
    ipcRenderer.invoke(IPC.ensureOccurrences, planId, from, to, today),
  listLogsForPlan: (planId, from, to) =>
    ipcRenderer.invoke(IPC.listLogsForPlan, planId, from, to),
  setActivityStatus: (id, status, note) =>
    ipcRenderer.invoke(IPC.setActivityStatus, id, status, note),
  setActivityNote: (id, note) => ipcRenderer.invoke(IPC.setActivityNote, id, note),
  planProgress: (planId) => ipcRenderer.invoke(IPC.planProgress, planId),
  listAllLogs: () => ipcRenderer.invoke(IPC.listAllLogs),
  listAllTasks: () => ipcRenderer.invoke(IPC.listAllTasks),
  exportBackup: () => ipcRenderer.invoke(IPC.exportBackup),
  importBackup: (payload) => ipcRenderer.invoke(IPC.importBackup, payload),
};

contextBridge.exposeInMainWorld("trackerApi", api);
