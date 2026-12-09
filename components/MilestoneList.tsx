"use client";

import { CheckCircle2, Trash2 } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import {
  createMilestone,
  deleteMilestone,
  updateMilestone,
} from "@/lib/services/milestoneService";
import type { Milestone } from "@/lib/types";
import { Button, Panel } from "./ui";

export function MilestoneList({
  planId,
  milestones,
}: {
  planId: string;
  milestones: Milestone[];
}) {
  const { t, fmtNum, fmtDate } = useI18n();
  const [title, setTitle] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [targetValue, setTargetValue] = useState("");
  const [unit, setUnit] = useState("");

  async function onAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    await createMilestone(planId, {
      title,
      targetDate: targetDate || null,
      targetValue: targetValue ? Number(targetValue) : null,
      currentValue: 0,
      unit,
    });
    setTitle("");
    setTargetDate("");
    setTargetValue("");
    setUnit("");
  }

  return (
    <Panel accent="#db2777">
      <h2 className="font-display text-xl text-ink">{t("milestones.title")}</h2>
      <p className="mt-1 text-sm text-muted">{t("milestones.subtitle")}</p>

      <ul className="mt-4 space-y-3">
        {milestones.map((m) => {
          const pct =
            m.targetValue && m.targetValue > 0
              ? Math.min(100, Math.round(((m.currentValue ?? 0) / m.targetValue) * 100))
              : m.completed
                ? 100
                : 0;
          return (
            <li
              key={m.id}
              className="rounded-xl border border-white/80 bg-white/80 px-3 py-3 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p
                    className={`font-semibold ${m.completed ? "text-muted line-through" : "text-ink"}`}
                  >
                    {m.title}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {m.targetDate
                      ? t("milestones.target", { date: fmtDate(m.targetDate) })
                      : t("milestones.noTargetDate")}
                    {m.targetValue != null
                      ? ` · ${fmtNum(m.currentValue ?? 0)}/${fmtNum(m.targetValue)}${m.unit ? ` ${m.unit}` : ""}`
                      : null}
                  </p>
                  <div className="progress-track mt-2">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${pct}%`,
                        background:
                          "linear-gradient(90deg, #db2777, #f97316, #0d9488)",
                      }}
                    />
                  </div>
                  {m.targetValue != null ? (
                    <input
                      type="number"
                      className="mt-2 w-28 rounded-lg border border-line px-2 py-1 text-xs"
                      value={m.currentValue ?? 0}
                      onChange={(e) =>
                        void updateMilestone(m.id, {
                          currentValue: Number(e.target.value),
                          completed: Number(e.target.value) >= (m.targetValue ?? 0),
                        })
                      }
                    />
                  ) : null}
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    aria-label={t("milestones.toggleComplete")}
                    onClick={() =>
                      void updateMilestone(m.id, { completed: !m.completed })
                    }
                    className="rounded-lg p-1.5 text-muted hover:bg-brand-soft hover:text-brand-deep"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={t("milestones.delete")}
                    onClick={() => void deleteMilestone(m.id)}
                    className="rounded-lg p-1.5 text-muted hover:bg-rose-50 hover:text-danger"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </li>
          );
        })}
        {milestones.length === 0 ? (
          <li className="text-sm text-muted">{t("milestones.empty")}</li>
        ) : null}
      </ul>

      <form onSubmit={onAdd} className="mt-4 grid gap-2 sm:grid-cols-2">
        <input
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm outline-none ring-brand focus:ring-2 sm:col-span-2"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t("milestones.titlePh")}
        />
        <input
          type="date"
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm"
          value={targetDate}
          onChange={(e) => setTargetDate(e.target.value)}
        />
        <div className="flex gap-2">
          <input
            type="number"
            className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm"
            value={targetValue}
            onChange={(e) => setTargetValue(e.target.value)}
            placeholder={t("milestones.targetValuePh")}
          />
          <input
            className="w-24 rounded-xl border border-line bg-white px-3 py-2 text-sm"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            placeholder={t("milestones.unitPh")}
          />
        </div>
        <Button type="submit" className="sm:col-span-2 !rounded-xl">
          {t("milestones.add")}
        </Button>
      </form>
    </Panel>
  );
}
