import { describe, expect, it } from "vitest";
import { computeProgress, reconcileStatus } from "../src/progress";

describe("reconcileStatus", () => {
  it("marks past pending as overdue for active plans", () => {
    expect(reconcileStatus("pending", "2026-01-01", "2026-01-05", "active")).toBe(
      "overdue",
    );
  });

  it("does not advance overdue while paused", () => {
    expect(reconcileStatus("pending", "2026-01-01", "2026-01-05", "paused")).toBe(
      "pending",
    );
  });

  it("preserves completed and skipped", () => {
    expect(
      reconcileStatus("completed", "2026-01-01", "2026-01-05", "active"),
    ).toBe("completed");
    expect(reconcileStatus("skipped", "2026-01-01", "2026-01-05", "active")).toBe(
      "skipped",
    );
  });

  it("resets future overdue to pending", () => {
    expect(reconcileStatus("overdue", "2026-01-10", "2026-01-05", "active")).toBe(
      "pending",
    );
  });
});

describe("computeProgress", () => {
  it("returns zero percent with no logs", () => {
    expect(computeProgress([])).toEqual({
      completed: 0,
      pending: 0,
      skipped: 0,
      overdue: 0,
      total: 0,
      percent: 0,
    });
  });

  it("computes percent from completed over all statuses", () => {
    const stats = computeProgress([
      { status: "completed" },
      { status: "completed" },
      { status: "pending" },
      { status: "skipped" },
      { status: "overdue" },
    ]);
    expect(stats.total).toBe(5);
    expect(stats.percent).toBe(40);
    expect(stats.completed).toBe(2);
  });
});
