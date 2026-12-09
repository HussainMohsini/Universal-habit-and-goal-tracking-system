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

/** Scoped keyframes: draw-in, marching ants, pulse, sliding accent, hue cycle. */
const CHART_CSS = `
.hpc-accent {
  background: linear-gradient(90deg,#22d3ee,#a78bfa,#f472b6,#facc15,#22d3ee);
  background-size: 300% 100%;
  animation: hpc-slide 6s linear infinite;
}
@keyframes hpc-slide { to { background-position: 300% 0; } }
.hpc-number {
  background: linear-gradient(90deg,#06b6d4,#8b5cf6,#ec4899);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: hpc-hue 6s linear infinite;
}
@keyframes hpc-hue { to { filter: hue-rotate(360deg); } }
.hpc-draw { animation: hpc-draw 1.4s ease-out forwards; }
@keyframes hpc-draw { to { stroke-dashoffset: 0; } }
.hpc-ants { animation: hpc-ants 1.1s linear infinite; }
@keyframes hpc-ants { to { stroke-dashoffset: -18; } }
.hpc-pulse {
  transform-box: fill-box;
  transform-origin: center;
  animation: hpc-pulse 1.8s ease-out infinite;
}
@keyframes hpc-pulse {
  0% { transform: scale(1); opacity: .9; }
  70% { transform: scale(3); opacity: 0; }
  100% { transform: scale(3); opacity: 0; }
}
.hpc-fade { animation: hpc-fade .8s ease-out; }
@keyframes hpc-fade { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .hpc-accent, .hpc-number, .hpc-ants, .hpc-pulse, .hpc-fade { animation: none; }
  .hpc-draw { animation: none; stroke-dashoffset: 0; }
}
`;

const CYCLE = "#22d3ee;#a78bfa;#f472b6;#facc15;#22d3ee";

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
      <div className="overflow-hidden rounded-2xl bg-white/70 ring-1 ring-line">
        <style>{CHART_CSS}</style>
        <div className="hpc-accent h-1.5 w-full" />
        <div className="px-3 py-3">
          <p className="text-xs font-bold uppercase tracking-wide text-muted">
            {t("chart.overall")}
          </p>
          <p className="mt-1 text-sm text-muted">{t("chart.noDays")}</p>
        </div>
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
    <div className="overflow-hidden rounded-2xl bg-white/70 ring-1 ring-line">
      <style>{CHART_CSS}</style>
      <div className="hpc-accent h-1.5 w-full" />
      <div className="px-3 py-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">
          {t("chart.overall")}
        </p>
        <p className="hpc-number font-display text-lg">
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
          {/* Actual line — colors cycle continuously. */}
          <linearGradient id={`${gradId}-line`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#22d3ee">
              <animate attributeName="stop-color" values={CYCLE} dur="8s" repeatCount="indefinite" />
            </stop>
            <stop offset="50%" stopColor="#f472b6">
              <animate attributeName="stop-color" values="#f472b6;#facc15;#22d3ee;#a78bfa;#f472b6" dur="8s" repeatCount="indefinite" />
            </stop>
            <stop offset="100%" stopColor="#a78bfa">
              <animate attributeName="stop-color" values="#a78bfa;#f472b6;#facc15;#22d3ee;#a78bfa" dur="8s" repeatCount="indefinite" />
            </stop>
          </linearGradient>
          {/* Area fill — fades from plan color down, slowly shifting hues. */}
          <linearGradient id={`${gradId}-area`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={plan.color} stopOpacity="0.38">
              <animate attributeName="stop-color" values={`${plan.color};#22d3ee;#a78bfa;${plan.color}`} dur="10s" repeatCount="indefinite" />
            </stop>
            <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.03">
              <animate attributeName="stop-color" values="#a78bfa;#f472b6;#22d3ee;#a78bfa" dur="10s" repeatCount="indefinite" />
            </stop>
          </linearGradient>
          {/* Planned pace — warm gradient for the marching dashes. */}
          <linearGradient id={`${gradId}-plan`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#f59e0b">
              <animate attributeName="stop-color" values="#f59e0b;#f472b6;#a78bfa;#f59e0b" dur="7s" repeatCount="indefinite" />
            </stop>
            <stop offset="100%" stopColor="#a78bfa">
              <animate attributeName="stop-color" values="#a78bfa;#f59e0b;#f472b6;#a78bfa" dur="7s" repeatCount="indefinite" />
            </stop>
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

        {areaPath ? (
          <path className="hpc-fade" d={areaPath} fill={`url(#${gradId}-area)`} />
        ) : null}

        {/* Marching-ants dashes move along the planned pace. */}
        <polyline
          className="hpc-ants"
          points={plannedPts.map((p) => `${p.x},${p.y}`).join(" ")}
          fill="none"
          stroke={`url(#${gradId}-plan)`}
          strokeWidth="2"
          strokeDasharray="5 4"
        />
        {actualPts.length ? (
          <path
            key={data.completedDays}
            className="hpc-draw"
            d={pathFrom(actualPts)}
            fill="none"
            stroke={`url(#${gradId}-line)`}
            strokeWidth="3"
            strokeLinejoin="round"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1}
          />
        ) : null}
        {lastActual ? (
          <g>
            <circle
              className="hpc-pulse"
              cx={lastActual.x}
              cy={lastActual.y}
              r="4"
              fill="none"
              stroke={plan.color}
              strokeWidth="2"
            />
            <circle
              cx={lastActual.x}
              cy={lastActual.y}
              r="4"
              fill={plan.color}
              stroke="#fff"
              strokeWidth="1.5"
            />
          </g>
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
            className="inline-block h-1 w-5 rounded-full"
            style={{
              background:
                "linear-gradient(90deg,#22d3ee,#a78bfa,#f472b6)",
            }}
          />
          {t("chart.actual")}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="inline-block h-1 w-5 rounded-full"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg,#f59e0b 0 5px,transparent 5px 9px)",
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
    </div>
  );
}
