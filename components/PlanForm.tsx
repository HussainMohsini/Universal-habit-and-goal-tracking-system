"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { todayKey } from "@/lib/dates";
import { createPlan, updatePlan } from "@/lib/services/planService";
import { createTask } from "@/lib/services/taskService";
import {
  PLAN_COLORS,
  PLAN_TYPE_PRESETS,
  type Plan,
  type Schedule,
  type ScheduleKind,
} from "@/lib/types";

const WEEKDAYS = [
  { value: 0, label: "Sun" },
  { value: 1, label: "Mon" },
  { value: 2, label: "Tue" },
  { value: 3, label: "Wed" },
  { value: 4, label: "Thu" },
  { value: 5, label: "Fri" },
  { value: 6, label: "Sat" },
];

function defaultSchedule(kind: ScheduleKind): Schedule {
  switch (kind) {
    case "weekly":
      return { kind, daysOfWeek: [1, 2, 3, 4, 5] };
    case "monthly":
      return { kind, dayOfMonth: 1 };
    case "custom":
      return { kind, intervalDays: 3 };
    default:
      return { kind: "daily" };
  }
}

export function PlanForm({ plan }: { plan?: Plan }) {
  const router = useRouter();
  const [title, setTitle] = useState(plan?.title ?? "");
  const [description, setDescription] = useState(plan?.description ?? "");
  const [type, setType] = useState(plan?.type ?? "habit");
  const [customType, setCustomType] = useState(
    plan && !PLAN_TYPE_PRESETS.includes(plan.type as (typeof PLAN_TYPE_PRESETS)[number])
      ? plan.type
      : "",
  );
  const [startDate, setStartDate] = useState(plan?.startDate ?? todayKey());
  const [endDate, setEndDate] = useState(plan?.endDate ?? "");
  const [openEnded, setOpenEnded] = useState(!plan?.endDate);
  const [scheduleKind, setScheduleKind] = useState<ScheduleKind>(
    plan?.schedule.kind ?? "daily",
  );
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>(
    plan?.schedule.daysOfWeek ?? [1, 2, 3, 4, 5],
  );
  const [dayOfMonth, setDayOfMonth] = useState(plan?.schedule.dayOfMonth ?? 1);
  const [intervalDays, setIntervalDays] = useState(
    plan?.schedule.intervalDays ?? 3,
  );
  const [color, setColor] = useState(plan?.color ?? PLAN_COLORS[0]);
  const [firstTask, setFirstTask] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function buildSchedule(): Schedule {
    const base = defaultSchedule(scheduleKind);
    if (scheduleKind === "weekly") return { ...base, daysOfWeek };
    if (scheduleKind === "monthly") return { ...base, dayOfMonth };
    if (scheduleKind === "custom") return { ...base, intervalDays };
    return base;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    if (!openEnded && endDate && endDate < startDate) {
      setError("End date must be on or after the start date.");
      return;
    }
    if (scheduleKind === "weekly" && daysOfWeek.length === 0) {
      setError("Pick at least one weekday.");
      return;
    }

    const resolvedType =
      type === "custom" && customType.trim() ? customType.trim() : type;

    setSaving(true);
    try {
      const payload = {
        title,
        description,
        type: resolvedType,
        startDate,
        endDate: openEnded ? null : endDate || null,
        schedule: buildSchedule(),
        color,
      };

      if (plan) {
        await updatePlan(plan.id, payload);
        router.push(`/plans/${plan.id}`);
      } else {
        const created = await createPlan(payload);
        if (firstTask.trim()) {
          await createTask(created.id, firstTask.trim());
        }
        router.push(`/plans/${created.id}`);
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save plan.");
    } finally {
      setSaving(false);
    }
  }

  function toggleDay(day: number) {
    setDaysOfWeek((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort(),
    );
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-2xl space-y-6 animate-rise">
      <div className="rounded-3xl border border-white/70 bg-gradient-to-br from-white/90 via-white/80 to-brand/5 p-6 shadow-[0_12px_40px_-24px_rgba(15,23,42,0.35)]">
        <label className="block text-sm font-semibold text-ink">Title</label>
        <input
          className="mt-2 w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none ring-brand focus:ring-2"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Morning mobility, Ship Q1 launch…"
          required
        />

        <label className="mt-4 block text-sm font-semibold text-ink">Description</label>
        <textarea
          className="mt-2 min-h-24 w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none ring-brand focus:ring-2"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional context for this plan"
        />

        <label className="mt-4 block text-sm font-semibold text-ink">Type</label>
        <div className="mt-2 flex flex-wrap gap-2">
          {PLAN_TYPE_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setType(preset)}
              className={`rounded-full px-3 py-1.5 text-sm capitalize ${
                type === preset
                  ? "bg-brand text-white"
                  : "bg-surface-2 text-muted hover:text-ink"
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
        {type === "custom" ? (
          <input
            className="mt-3 w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none ring-brand focus:ring-2"
            value={customType}
            onChange={(e) => setCustomType(e.target.value)}
            placeholder="Your type label"
          />
        ) : null}
      </div>

      <div className="rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-display text-lg text-ink">Duration</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-sm font-semibold text-ink">Start</label>
            <input
              type="date"
              className="mt-2 w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none ring-brand focus:ring-2"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-ink">End</label>
            <input
              type="date"
              className="mt-2 w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none ring-brand focus:ring-2 disabled:opacity-50"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              disabled={openEnded}
            />
            <label className="mt-2 flex items-center gap-2 text-sm text-muted">
              <input
                type="checkbox"
                checked={openEnded}
                onChange={(e) => setOpenEnded(e.target.checked)}
              />
              No end date
            </label>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-display text-lg text-ink">Schedule</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {(["daily", "weekly", "monthly", "custom"] as ScheduleKind[]).map(
            (kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => setScheduleKind(kind)}
                className={`rounded-full px-3 py-1.5 text-sm capitalize ${
                  scheduleKind === kind
                    ? "bg-brand text-white"
                    : "bg-surface-2 text-muted hover:text-ink"
                }`}
              >
                {kind}
              </button>
            ),
          )}
        </div>

        {scheduleKind === "weekly" ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {WEEKDAYS.map((d) => (
              <button
                key={d.value}
                type="button"
                onClick={() => toggleDay(d.value)}
                className={`rounded-lg px-3 py-2 text-sm ${
                  daysOfWeek.includes(d.value)
                    ? "bg-brand-soft text-brand-deep"
                    : "bg-white text-muted ring-1 ring-line"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        ) : null}

        {scheduleKind === "monthly" ? (
          <label className="mt-4 block text-sm text-muted">
            Day of month
            <input
              type="number"
              min={1}
              max={31}
              className="mt-2 w-32 rounded-xl border border-line bg-white px-3 py-2 outline-none ring-brand focus:ring-2"
              value={dayOfMonth}
              onChange={(e) => setDayOfMonth(Number(e.target.value))}
            />
          </label>
        ) : null}

        {scheduleKind === "custom" ? (
          <label className="mt-4 block text-sm text-muted">
            Every N days
            <input
              type="number"
              min={1}
              className="mt-2 w-32 rounded-xl border border-line bg-white px-3 py-2 outline-none ring-brand focus:ring-2"
              value={intervalDays}
              onChange={(e) => setIntervalDays(Number(e.target.value))}
            />
          </label>
        ) : null}
      </div>

      <div className="rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-display text-lg text-ink">Color</h2>
        <p className="mt-1 text-sm text-muted">
          Pick a bright accent — high-contrast options that stay readable for everyone.
        </p>
        <div className="mt-3 flex flex-wrap gap-2.5">
          {PLAN_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Color ${c}`}
              onClick={() => setColor(c)}
              className={`h-10 w-10 rounded-full shadow-sm transition hover:scale-110 ${
                color === c ? "ring-2 ring-offset-2 ring-ink scale-110" : "ring-1 ring-white/80"
              }`}
              style={{ background: c }}
            />
          ))}
        </div>

        {!plan ? (
          <>
            <label className="mt-5 block text-sm font-semibold text-ink">
              First task (optional)
            </label>
            <input
              className="mt-2 w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none ring-brand focus:ring-2"
              value={firstTask}
              onChange={(e) => setFirstTask(e.target.value)}
              placeholder={
                type === "habit" || type === "routine"
                  ? "e.g. Meditate 10 minutes (this becomes today’s check-in)"
                  : "e.g. Write for 25 minutes"
              }
            />
            {(type === "habit" || type === "routine") && (
              <p className="mt-2 text-xs text-muted">
                Tip: each task is a habit you can mark daily on the Habits page.
              </p>
            )}
          </>
        ) : null}
      </div>

      {error ? <p className="text-sm text-danger">{error}</p> : null}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-deep disabled:opacity-60"
        >
          {saving ? "Saving…" : plan ? "Save changes" : "Create plan"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-full px-5 py-2.5 text-sm font-semibold text-muted hover:text-ink"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
