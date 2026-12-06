import { describe, expect, it } from "vitest";
import { generateOccurrenceDates, isScheduledOn } from "../src/schedule";
import type { Schedule } from "../src/types";

describe("isScheduledOn", () => {
  it("matches every day for daily", () => {
    const schedule: Schedule = { kind: "daily" };
    expect(isScheduledOn(schedule, "2026-01-01", "2026-01-05")).toBe(true);
  });

  it("matches selected weekdays", () => {
    // 2026-01-05 is Monday
    const schedule: Schedule = { kind: "weekly", daysOfWeek: [1, 3, 5] };
    expect(isScheduledOn(schedule, "2026-01-01", "2026-01-05")).toBe(true);
    expect(isScheduledOn(schedule, "2026-01-01", "2026-01-06")).toBe(false);
  });

  it("matches day of month", () => {
    const schedule: Schedule = { kind: "monthly", dayOfMonth: 15 };
    expect(isScheduledOn(schedule, "2026-01-01", "2026-01-15")).toBe(true);
    expect(isScheduledOn(schedule, "2026-01-01", "2026-01-14")).toBe(false);
  });

  it("matches custom interval from startDate", () => {
    const schedule: Schedule = { kind: "custom", intervalDays: 3 };
    expect(isScheduledOn(schedule, "2026-01-01", "2026-01-01")).toBe(true);
    expect(isScheduledOn(schedule, "2026-01-01", "2026-01-04")).toBe(true);
    expect(isScheduledOn(schedule, "2026-01-01", "2026-01-03")).toBe(false);
  });
});

describe("generateOccurrenceDates", () => {
  it("returns inclusive matching dates", () => {
    const dates = generateOccurrenceDates(
      { kind: "custom", intervalDays: 2 },
      "2026-01-01",
      "2026-01-01",
      "2026-01-07",
    );
    expect(dates).toEqual([
      "2026-01-01",
      "2026-01-03",
      "2026-01-05",
      "2026-01-07",
    ]);
  });
});
