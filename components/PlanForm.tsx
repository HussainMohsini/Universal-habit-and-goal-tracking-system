"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { todayKey } from "@/lib/dates";
import {
  PLAN_TYPE_PRESET_KEY,
  SCHEDULE_KIND_KEY,
  useI18n,
} from "@/lib/i18n";
import { createPlan, updatePlan } from "@/lib/services/planService";
import { createTask } from "@/lib/services/taskService";
import {
  PLAN_COLORS,
  PLAN_TYPE_PRESETS,
  type Plan,
  type Schedule,
  type ScheduleKind,
} from "@/lib/types";

const WEEKDAY_VALUES = [0, 1, 2, 3, 4, 5, 6] as const;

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
  const { t, weekdayName } = useI18n();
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
      setError(t("form.errorTitleRequired"));
      return;
    }
    if (!openEnded && endDate && endDate < startDate) {
      setError(t("form.errorEndBeforeStart"));
      return;
    }
    if (scheduleKind === "weekly" && daysOfWeek.length === 0) {
      setError(t("form.errorPickWeekday"));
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
      setError(err instanceof Error ? err.message : t("form.errorSave"));
    } finally {
      setSaving(false);
    }
  }

  function toggleDay(day: number) {
    setDaysOfWeek((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort(),
    );
  }

  const typeLabel = (preset: string) =>
    t(PLAN_TYPE_PRESET_KEY[preset as (typeof PLAN_TYPE_PRESETS)[number]]);

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-2xl space-y-6 animate-rise">
      <div className="rounded-3xl border border-white/70 bg-gradient-to-br from-white/90 via-white/80 to-brand/5 p-6 shadow-[0_12px_40px_-24px_rgba(15,23,42,0.35)]">
        <label className="block text-sm font-semibold text-ink">{t("form.title")}</label>
        <input
          className="mt-2 w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none ring-brand focus:ring-2"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t("form.titlePh")}
          required
        />

        <label className="mt-4 block text-sm font-semibold text-ink">{t("form.description")}</label>
        <textarea
          className="mt-2 min-h-24 w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none ring-brand focus:ring-2"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={t("form.descriptionPh")}
        />

        <label className="mt-4 block text-sm font-semibold text-ink">{t("form.type")}</label>
        <div className="mt-2 flex flex-wrap gap-2">
          {PLAN_TYPE_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setType(preset)}
              className={`rounded-full px-3 py-1.5 text-sm ${
                type === preset
                  ? "bg-brand text-white"
                  : "bg-surface-2 text-muted hover:text-ink"
              }`}
            >
              {typeLabel(preset)}
            </button>
          ))}
        </div>
        {type === "custom" ? (
          <input
            className="mt-3 w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none ring-brand focus:ring-2"
            value={customType}
            onChange={(e) => setCustomType(e.target.value)}
            placeholder={t("form.customTypePh")}
          />
        ) : null}
      </div>

      <div className="rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-display text-lg text-ink">{t("form.duration")}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-sm font-semibold text-ink">{t("form.start")}</label>
            <input
              type="date"
              className="mt-2 w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none ring-brand focus:ring-2"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-ink">{t("form.end")}</label>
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
              {t("form.noEndDate")}
            </label>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-display text-lg text-ink">{t("form.schedule")}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {(["daily", "weekly", "monthly", "custom"] as ScheduleKind[]).map(
            (kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => setScheduleKind(kind)}
                className={`rounded-full px-3 py-1.5 text-sm ${
                  scheduleKind === kind
                    ? "bg-brand text-white"
                    : "bg-surface-2 text-muted hover:text-ink"
                }`}
              >
                {t(SCHEDULE_KIND_KEY[kind])}
              </button>
            ),
          )}
        </div>

        {scheduleKind === "weekly" ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {WEEKDAY_VALUES.map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => toggleDay(day)}
                className={`rounded-lg px-3 py-2 text-sm ${
                  daysOfWeek.includes(day)
                    ? "bg-brand-soft text-brand-deep"
                    : "bg-white text-muted ring-1 ring-line"
                }`}
              >
                {weekdayName(day)}
              </button>
            ))}
          </div>
        ) : null}

        {scheduleKind === "monthly" ? (
          <label className="mt-4 block text-sm text-muted">
            {t("form.dayOfMonth")}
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
            {t("form.everyNDays")}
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
        <h2 className="font-display text-lg text-ink">{t("form.color")}</h2>
        <p className="mt-1 text-sm text-muted">{t("form.colorHint")}</p>
        <div className="mt-3 flex flex-wrap gap-2.5">
          {PLAN_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={t("form.colorAria", { color: c })}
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
              {t("form.firstTask")}
            </label>
            <input
              className="mt-2 w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none ring-brand focus:ring-2"
              value={firstTask}
              onChange={(e) => setFirstTask(e.target.value)}
              placeholder={
                type === "habit" || type === "routine"
                  ? t("form.firstTaskPhHabit")
                  : t("form.firstTaskPh")
              }
            />
            {(type === "habit" || type === "routine") && (
              <p className="mt-2 text-xs text-muted">{t("form.habitTip")}</p>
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
          {saving
            ? t("form.saving")
            : plan
              ? t("form.saveChanges")
              : t("form.createPlan")}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-full px-5 py-2.5 text-sm font-semibold text-muted hover:text-ink"
        >
          {t("common.cancel")}
        </button>
      </div>
    </form>
  );
}
