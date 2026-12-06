import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  PLAN_COLORS,
  PLAN_TYPE_PRESETS,
  todayKey,
  type Plan,
  type Schedule,
  type ScheduleKind,
} from "@universal-tracker/shared";
import { api } from "@/lib/api";
import { useRefresh } from "@/hooks/useRefresh";
import { Button, Panel } from "./ui";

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
  const navigate = useNavigate();
  const { refresh } = useRefresh();
  const [title, setTitle] = useState(plan?.title ?? "");
  const [description, setDescription] = useState(plan?.description ?? "");
  const [type, setType] = useState(plan?.type ?? "habit");
  const [customType, setCustomType] = useState("");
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
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    if (!openEnded && endDate && endDate < startDate) {
      setError("End date must be on or after the start date.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload = {
        title,
        description,
        type: type === "custom" && customType.trim() ? customType.trim() : type,
        startDate,
        endDate: openEnded ? null : endDate || null,
        schedule: buildSchedule(),
        color,
      };
      if (plan) {
        await api().updatePlan(plan.id, payload);
        refresh();
        navigate(`/plans/${plan.id}`);
      } else {
        const created = await api().createPlan(payload);
        if (firstTask.trim()) await api().createTask(created.id, firstTask.trim());
        refresh();
        navigate(`/plans/${created.id}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save plan.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-2xl space-y-6">
      <Panel>
        <label className="block text-sm font-semibold text-ink">Title</label>
        <input
          className="mt-2 w-full rounded-xl border border-line bg-white px-3 py-2.5"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <label className="mt-4 block text-sm font-semibold text-ink">Description</label>
        <textarea
          className="mt-2 min-h-24 w-full rounded-xl border border-line bg-white px-3 py-2.5"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <label className="mt-4 block text-sm font-semibold text-ink">Type</label>
        <div className="mt-2 flex flex-wrap gap-2">
          {PLAN_TYPE_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setType(preset)}
              className={`rounded-full px-3 py-1.5 text-sm capitalize ${
                type === preset ? "bg-brand text-white" : "bg-surface-2 text-muted"
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
        {type === "custom" ? (
          <input
            className="mt-3 w-full rounded-xl border border-line bg-white px-3 py-2.5"
            value={customType}
            onChange={(e) => setCustomType(e.target.value)}
            placeholder="Custom type"
          />
        ) : null}
      </Panel>

      <Panel>
        <h2 className="font-display text-lg text-ink">Duration</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-sm font-semibold">Start</label>
            <input
              type="date"
              className="mt-2 w-full rounded-xl border border-line bg-white px-3 py-2.5"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="text-sm font-semibold">End</label>
            <input
              type="date"
              className="mt-2 w-full rounded-xl border border-line bg-white px-3 py-2.5 disabled:opacity-50"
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
      </Panel>

      <Panel>
        <h2 className="font-display text-lg text-ink">Schedule</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {(["daily", "weekly", "monthly", "custom"] as ScheduleKind[]).map((kind) => (
            <button
              key={kind}
              type="button"
              onClick={() => setScheduleKind(kind)}
              className={`rounded-full px-3 py-1.5 text-sm capitalize ${
                scheduleKind === kind ? "bg-brand text-white" : "bg-surface-2 text-muted"
              }`}
            >
              {kind}
            </button>
          ))}
        </div>
        {scheduleKind === "weekly" ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {WEEKDAYS.map((d) => (
              <button
                key={d.value}
                type="button"
                onClick={() =>
                  setDaysOfWeek((prev) =>
                    prev.includes(d.value)
                      ? prev.filter((x) => x !== d.value)
                      : [...prev, d.value].sort(),
                  )
                }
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
          <input
            type="number"
            min={1}
            max={31}
            className="mt-4 w-32 rounded-xl border border-line bg-white px-3 py-2"
            value={dayOfMonth}
            onChange={(e) => setDayOfMonth(Number(e.target.value))}
          />
        ) : null}
        {scheduleKind === "custom" ? (
          <input
            type="number"
            min={1}
            className="mt-4 w-32 rounded-xl border border-line bg-white px-3 py-2"
            value={intervalDays}
            onChange={(e) => setIntervalDays(Number(e.target.value))}
          />
        ) : null}
      </Panel>

      <Panel>
        <h2 className="font-display text-lg text-ink">Color</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {PLAN_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={c}
              onClick={() => setColor(c)}
              className={`h-9 w-9 rounded-full ${color === c ? "ring-2 ring-offset-2 ring-ink" : ""}`}
              style={{ background: c }}
            />
          ))}
        </div>
        {!plan ? (
          <input
            className="mt-4 w-full rounded-xl border border-line bg-white px-3 py-2.5"
            value={firstTask}
            onChange={(e) => setFirstTask(e.target.value)}
            placeholder="First task (optional)"
          />
        ) : null}
      </Panel>

      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <div className="flex gap-3">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : plan ? "Save changes" : "Create plan"}
        </Button>
        <Button variant="ghost" onClick={() => navigate(-1)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
