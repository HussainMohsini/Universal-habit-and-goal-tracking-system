"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useMemo } from "react";
import { useI18n } from "@/lib/i18n";
import { db } from "@/lib/db";
import { buildHabitChart } from "@/lib/habitChart";
import type { Plan, Task } from "@/lib/types";

const W = 560;
const H = 170;
const M = { top: 14, right: 10, bottom: 24, left: 36 };
const IW = W - M.left - M.right;
const IH = H - M.top - M.bottom;

function pathFrom(points: Array<{ x: number; y: number }>): string {
  return points
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(2)},${p.y.toFixed(2)}`)
    .join(" ");
}

export function HabitProgressChart({
  plan,
  task,
}: {
  plan: Plan;
  task: Task;
}) {
  const { t, fmtNum, fmtPercent, fmtDate } = useI18n();

  // Full log history for this task — the card's `habit.logs` only spans the
  // recent streak window, but the chart covers the whole plan duration.
  const logs = useLiveQuery(
    () => db.activityLogs.where("taskId").equals(task.id).toArray(),
    [task.id],
  );

  const data = useMemo(
    () => (logs ? buildHabitChart(plan, logs) : null),
    [plan, logs],
  );

  if (!logs) return null;
  if (!data || data.totalDays === 0) {
    return (
      <div className="rounded-2xl bg-white/70 px-3 py-3 ring-1 ring-line">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">
          {t("chart.overall")}
        </p>
        <p className="mt-1 text-sm text-muted">{t("chart.noDays")}</p>
      </div>
    );
  }

  const n = data.points.length;
  const x = (i: number) => M.left + (n === 1 ? IW / 2 : (i / (n - 1)) * IW);
  const y = (pct: number) => M.top + IH - (pct / 100) * IH;

  const plannedPts = data.points.map((p, i) => ({
    x: x(i),
    y: y(p.planned),
  }));
  const actualPts = data.points
    .map((p, i) => ({ x: x(i), y: p.actual == null ? null : y(p.actual) }))
    .filter((p): p is { x: number; y: number } => p.y != null);

  const areaPath = actualPts.length
    ? `${pathFrom(actualPts)} L${actualPts[actualPts.length - 1].x.toFixed(2)},${y(0)} L${actualPts[0].x.toFixed(2)},${y(0)} Z`
    : "";
  const lastActual = actualPts[actualPts.length - 1];
  const gradId = `hchart-${plan.id.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  return (
    <div className="rounded-2xl bg-white/70 px-3 py-3 ring-1 ring-line">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">
          {t("chart.overall")}
        </p>
        <p className="font-display text-lg text-ink">
          {fmtPercent(data.overallPercent)}
        </p>
      </div>

      {/* Time axis stays left-to-right in both languages. */}
      <div dir="ltr">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-1 w-full"
        role="img"
        aria-label={t("chart.overall")}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={plan.color} stopOpacity="0.35" />
            <stop offset="100%" stopColor={plan.color} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {[0, 50, 100].map((pct) => (
          <g key={pct}>
            <line
              x1={M.left}
              x2={W - M.right}
              y1={y(pct)}
              y2={y(pct)}
              stroke="rgba(148,163,184,0.25)"
              strokeDasharray={pct === 0 ? "" : "3 4"}
            />
            <text
              x={M.left - 6}
              y={y(pct) + 3}
              textAnchor="end"
              fontSize="10"
              fill="#64748b"
            >
              {fmtNum(pct)}
            </text>
          </g>
        ))}

        {areaPath ? <path d={areaPath} fill={`url(#${gradId})`} /> : null}

        <polyline
          points={plannedPts.map((p) => `${p.x},${p.y}`).join(" ")}
          fill="none"
          stroke="#94a3b8"
          strokeWidth="1.75"
          strokeDasharray="5 4"
        />
        {actualPts.length ? (
          <polyline
            points={actualPts.map((p) => `${p.x},${p.y}`).join(" ")}
            fill="none"
            stroke={plan.color}
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ) : null}
        {lastActual ? (
          <circle
            cx={lastActual.x}
            cy={lastActual.y}
            r="4"
            fill={plan.color}
            stroke="#fff"
            strokeWidth="1.5"
          />
        ) : null}

        <text x={M.left} y={H - 6} fontSize="10" fill="#64748b">
          {fmtDate(data.rangeFrom)}
        </text>
        <text
          x={W - M.right}
          y={H - 6}
          textAnchor="end"
          fontSize="10"
          fill="#64748b"
        >
          {fmtDate(data.rangeTo)}
        </text>
      </svg>
      </div>

      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-semibold text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="inline-block h-0.5 w-5 rounded-full"
            style={{ background: plan.color }}
          />
          {t("chart.actual")}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="inline-block h-0.5 w-5 rounded-full bg-slate-400"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg,#94a3b8 0 5px,transparent 5px 9px)",
              backgroundColor: "transparent",
            }}
          />
          {t("chart.planned")}
        </span>
        <span>
          {t("chart.days", {
            done: fmtNum(data.completedDays),
            total: fmtNum(data.totalDays),
          })}
        </span>
        {data.remainingDays > 0 ? (
          <span>{t("chart.left", { count: fmtNum(data.remainingDays) })}</span>
        ) : null}
      </div>
    </div>
  );
}
