import { describe, expect, it } from "vitest";
import { buildHabitChart } from "./habitChart";
import type { ActivityLog, Plan } from "./types";

const TODAY = "2026-12-09";

function makePlan(over: Partial<Plan> = {}): Plan {
  return {
    id: "p1",
    title: "Habit",
    description: "",
    type: "habit",
    status: "active",
    startDate: "2026-12-06",
    endDate: "2026-12-09",
    schedule: { kind: "daily" },
    color: "#0d9488",
    createdAt: "2026-12-06T00:00:00Z",
    updatedAt: "2026-12-06T00:00:00Z",
    ...over,
  };
}

function log(date: string, status: ActivityLog["status"]): ActivityLog {
  return {
    id: `log_${date}_${status}`,
    planId: "p1",
    taskId: "t1",
    date,
    status,
    note: "",
    completedAt: status === "completed" ? `${date}T12:00:00Z` : null,
    updatedAt: `${date}T12:00:00Z`,
    startedAt: null,
    runningSince: null,
    elapsedSeconds: 0,
    targetMinutes: null,
  };
}

describe("buildHabitChart", () => {
  it("climbs to 100% when every scheduled day is completed", () => {
    const data = buildHabitChart(
      makePlan(),
      ["2026-12-06", "2026-12-07", "2026-12-08", "2026-12-09"].map((d) =>
        log(d, "completed"),
      ),
      TODAY,
    );
    expect(data.totalDays).toBe(4);
    expect(data.completedDays).toBe(4);
    expect(data.overallPercent).toBe(100);
    expect(data.points.at(-1)?.actual).toBe(100);
    expect(data.points.at(-1)?.planned).toBe(100);
  });

  it("tracks cumulative planned vs actual per day", () => {
    const data = buildHabitChart(
      makePlan(),
      [log("2026-12-06", "completed"), log("2026-12-08", "completed")],
      TODAY,
    );
    expect(data.overallPercent).toBe(50);
    expect(data.points.map((p) => Math.round(p.planned))).toEqual([
      25, 50, 75, 100,
    ]);
    expect(data.points.map((p) => p.actual)).toEqual([25, 25, 50, 50]);
  });

  it("marks actual as null after today", () => {
    const data = buildHabitChart(
      makePlan({ endDate: "2026-12-11" }),
      [log("2026-12-07", "completed")],
      TODAY,
    );
    expect(data.points).toHaveLength(6); // Dec 6 → Dec 11
    const afterToday = data.points.filter((p) => p.date > TODAY);
    expect(afterToday.every((p) => p.actual === null)).toBe(true);
    expect(afterToday.every((p) => p.planned > 0)).toBe(true);
    expect(data.remainingDays).toBe(2);
  });

  it("honors non-daily schedules", () => {
    const data = buildHabitChart(
      makePlan({
        startDate: "2026-12-07", // Monday
        endDate: "2026-12-14",
        schedule: { kind: "weekly", daysOfWeek: [1, 3, 5] },
      }),
      [log("2026-12-07", "completed")],
      TODAY,
    );
    // Mon 7, Wed 9, Fri 11, Sun? no — weekly on Mon/Wed/Fri over Dec 7-14:
    // Dec 7 (Mon), 9 (Wed), 11 (Fri), 14 (Mon) → 4 scheduled days
    expect(data.totalDays).toBe(4);
    expect(data.completedDays).toBe(1);
    expect(data.overallPercent).toBe(25);
  });

  it("uses today as the range end for open-ended plans", () => {
    const data = buildHabitChart(
      makePlan({ startDate: "2026-12-08", endDate: null }),
      [log("2026-12-08", "completed")],
      TODAY,
    );
    expect(data.rangeTo).toBe(TODAY);
    expect(data.totalDays).toBe(2);
    expect(data.overallPercent).toBe(50);
  });

  it("returns empty data for an invalid range", () => {
    const data = buildHabitChart(
      makePlan({ startDate: "2026-12-10", endDate: "2026-12-09" }),
      [],
      TODAY,
    );
    expect(data.points).toHaveLength(0);
    expect(data.overallPercent).toBe(0);
  });
});
