import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  closeDatabase,
  openDatabase,
  openTestDatabase,
} from "../electron/db/connection";
import * as store from "../electron/db/store";

const tmpDir = path.join(os.tmpdir(), "universal-tracker-tests");

describe("sqlite store", () => {
  let dbFile = "";

  beforeEach(() => {
    fs.mkdirSync(tmpDir, { recursive: true });
    dbFile = path.join(tmpDir, `test-${Date.now()}-${Math.random()}.sqlite`);
    openTestDatabase(dbFile);
  });

  afterEach(() => {
    closeDatabase();
  });

  it("creates database and persists a plan across reopen", () => {
    store.createPlan({
      title: "Morning run",
      type: "habit",
      startDate: "2026-01-01",
      endDate: null,
      schedule: { kind: "daily" },
      color: "#0d9488",
    });
    expect(store.listPlans()).toHaveLength(1);

    const dbPath = store.getDatabaseInfo().path;
    closeDatabase();
    openDatabase(dbPath);
    expect(store.listPlans()[0]?.title).toBe("Morning run");
  });

  it("runs migrations and supports CRUD", () => {
    store.createPlan({
      title: "X",
      type: "goal",
      startDate: "2026-01-01",
      schedule: { kind: "weekly", daysOfWeek: [1] },
    });
    expect(store.listPlans()).toHaveLength(1);
  });

  it("generates occurrences and marks overdue for active plans", () => {
    const plan = store.createPlan({
      title: "Daily",
      type: "habit",
      startDate: "2026-01-01",
      schedule: { kind: "daily" },
    });
    store.createTask(plan.id, "Write");
    const logs = store.ensureOccurrences(
      plan.id,
      "2026-01-01",
      "2026-01-03",
      "2026-01-05",
    );
    expect(logs.length).toBe(3);
    expect(logs.every((l) => l.status === "overdue")).toBe(true);
  });

  it("does not mark overdue while paused", () => {
    const plan = store.createPlan({
      title: "Paused",
      type: "habit",
      startDate: "2026-01-01",
      schedule: { kind: "daily" },
    });
    store.setPlanStatus(plan.id, "paused");
    store.createTask(plan.id, "Write");
    const logs = store.ensureOccurrences(
      plan.id,
      "2026-01-01",
      "2026-01-02",
      "2026-01-05",
    );
    expect(logs.every((l) => l.status === "pending")).toBe(true);
  });

  it("exports and imports backup", () => {
    const plan = store.createPlan({
      title: "Backup me",
      type: "project",
      startDate: "2026-02-01",
      schedule: { kind: "custom", intervalDays: 2 },
    });
    store.createTask(plan.id, "Ship");
    store.createMilestone(plan.id, { title: "MVP", targetValue: 1, unit: "done" });
    const backup = store.exportBackup();
    expect(backup.version).toBe(1);
    expect(backup.plans).toHaveLength(1);

    store.deletePlan(plan.id);
    expect(store.listPlans()).toHaveLength(0);

    store.importBackup(backup);
    expect(store.listPlans()[0]?.title).toBe("Backup me");
    expect(store.listTasks(plan.id)).toHaveLength(1);
    expect(store.listMilestones(plan.id)).toHaveLength(1);
  });

  it("uses an absolute sqlite path", () => {
    const info = store.getDatabaseInfo();
    expect(path.isAbsolute(info.path)).toBe(true);
    expect(info.path.endsWith(".sqlite")).toBe(true);
  });
});
