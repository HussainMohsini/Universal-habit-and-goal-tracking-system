import { CheckCircle2, Trash2 } from "lucide-react";
import { useState } from "react";
import type { Milestone } from "@universal-tracker/shared";
import { useRefresh } from "@/hooks/useRefresh";
import { api } from "@/lib/api";
import { Button, Panel } from "./ui";

export function MilestoneList({
  planId,
  milestones,
}: {
  planId: string;
  milestones: Milestone[];
}) {
  const { refresh } = useRefresh();
  const [title, setTitle] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [targetValue, setTargetValue] = useState("");
  const [unit, setUnit] = useState("");

  async function onAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    await api().createMilestone(planId, {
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
    refresh();
  }

  return (
    <Panel accent="#db2777">
      <h2 className="font-display text-xl text-ink">Milestones</h2>
      <ul className="mt-4 space-y-3">
        {milestones.map((m) => (
          <li
            key={m.id}
            className="flex items-start justify-between gap-3 rounded-xl border border-white/80 bg-white/80 px-3 py-3"
          >
            <div>
              <p className={`font-semibold ${m.completed ? "line-through text-muted" : "text-ink"}`}>
                {m.title}
              </p>
              <p className="mt-1 text-xs text-muted">
                {m.targetDate ? `Target ${m.targetDate}` : "No target date"}
                {m.targetValue != null
                  ? ` · ${m.currentValue ?? 0}/${m.targetValue}${m.unit ? ` ${m.unit}` : ""}`
                  : null}
              </p>
            </div>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() =>
                  void api()
                    .updateMilestone(m.id, { completed: !m.completed })
                    .then(refresh)
                }
                className="rounded-lg p-1.5 text-muted hover:text-brand-deep"
              >
                <CheckCircle2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => void api().deleteMilestone(m.id).then(refresh)}
                className="rounded-lg p-1.5 text-muted hover:text-danger"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </li>
        ))}
        {milestones.length === 0 ? (
          <li className="text-sm text-muted">No milestones yet.</li>
        ) : null}
      </ul>
      <form onSubmit={onAdd} className="mt-4 grid gap-2 sm:grid-cols-2">
        <input
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm sm:col-span-2"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Milestone title"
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
            placeholder="Target"
          />
          <input
            className="w-24 rounded-xl border border-line bg-white px-3 py-2 text-sm"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            placeholder="Unit"
          />
        </div>
        <Button type="submit" className="sm:col-span-2">
          Add milestone
        </Button>
      </form>
    </Panel>
  );
}
