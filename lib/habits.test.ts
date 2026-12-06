import { describe, expect, it } from "vitest";
import {
  completedDateSet,
  computeStreaks,
  isHabitPlan,
  lastNDates,
} from "./habits";
import type { ActivityLog } from "./types";

describe("isHabitPlan", () => {
  it("treats habit and routine types as habits", () => {
    expect(
      isHabitPlan({ type: "habit", schedule: { kind: "weekly", daysOfWeek: [1] } }),
    ).toBe(true);
    expect(
      isHabitPlan({ type: "routine", schedule: { kind: "weekly", daysOfWeek: [1] } }),
    ).toBe(true);
  });

  it("treats daily schedules as habits", () => {
    expect(isHabitPlan({ type: "custom", schedule: { kind: "daily" } })).toBe(true);
  });

  it("does not treat weekly projects as habits", () => {
    expect(
      isHabitPlan({ type: "project", schedule: { kind: "weekly", daysOfWeek: [1] } }),
    ).toBe(false);
  });
});

describe("computeStreaks", () => {
  it("counts consecutive days ending today", () => {
    const set = new Set(["2026-01-03", "2026-01-04", "2026-01-05"]);
    expect(computeStreaks(set, "2026-01-05")).toEqual({ current: 3, best: 3 });
  });

  it("uses yesterday when today is not completed", () => {
    const set = new Set(["2026-01-03", "2026-01-04"]);
    expect(computeStreaks(set, "2026-01-05")).toEqual({ current: 2, best: 2 });
  });

  it("tracks best across gaps", () => {
    const set = new Set(["2026-01-01", "2026-01-02", "2026-01-05", "2026-01-06", "2026-01-07"]);
    expect(computeStreaks(set, "2026-01-07").best).toBe(3);
  });
});

describe("completedDateSet", () => {
  it("only includes completed", () => {
    const logs = [
      { status: "completed", date: "2026-01-01" },
      { status: "pending", date: "2026-01-02" },
    ] as ActivityLog[];
    expect([...completedDateSet(logs)]).toEqual(["2026-01-01"]);
  });
});

describe("lastNDates", () => {
  it("returns inclusive window ending at today", () => {
    expect(lastNDates(3, "2026-01-05")).toEqual([
      "2026-01-03",
      "2026-01-04",
      "2026-01-05",
    ]);
  });
});
