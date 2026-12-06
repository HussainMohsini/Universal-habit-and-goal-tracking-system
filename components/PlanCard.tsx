"use client";

import Link from "next/link";
import type { PlanWithProgress } from "@/hooks/useLivePlans";
import { HoverLift, StaggerItem } from "./motion";
import { ProgressRing } from "./ProgressRing";

const statusLabel: Record<string, string> = {
  active: "Active",
  paused: "Paused",
  archived: "Archived",
};

export function PlanCard({ plan }: { plan: PlanWithProgress }) {
  return (
    <StaggerItem>
      <HoverLift>
        <Link
          href={`/plans/${plan.id}`}
          className="group relative block overflow-hidden rounded-3xl border border-white/70 bg-white/80 p-5 shadow-[0_12px_32px_-20px_rgba(15,23,42,0.4)] backdrop-blur-sm"
        >
          <div
            className="absolute inset-x-0 top-0 h-2"
            style={{
              background: `linear-gradient(90deg, ${plan.color}, #06b6d4, #4f46e5, #f97316, ${plan.color})`,
            }}
          />
          <div
            className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full opacity-35 blur-2xl transition group-hover:opacity-55"
            style={{ background: plan.color }}
          />
          <div
            className="pointer-events-none absolute -bottom-10 -left-6 h-24 w-24 rounded-full opacity-20 blur-2xl"
            style={{ background: "#f97316" }}
          />

          <div className="relative flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span
                  className="pulse-dot inline-block h-2.5 w-2.5 rounded-full"
                  style={{ background: plan.color }}
                />
                <span className="rounded-full bg-slate-900/5 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-slate-600">
                  {plan.type}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    plan.status === "active"
                      ? "bg-emerald-100 text-emerald-700"
                      : plan.status === "paused"
                        ? "bg-amber-100 text-amber-700"
                        : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {statusLabel[plan.status]}
                </span>
              </div>
              <h2 className="font-display text-xl text-ink transition group-hover:text-brand-deep">
                {plan.title}
              </h2>
              {plan.description ? (
                <p className="mt-1 line-clamp-2 text-sm text-muted">
                  {plan.description}
                </p>
              ) : null}

              <div className="mt-4">
                <div className="mb-1 flex justify-between text-[11px] font-semibold text-muted">
                  <span>
                    {plan.taskCount} task{plan.taskCount === 1 ? "" : "s"} ·{" "}
                    {plan.schedule.kind}
                  </span>
                  <span>
                    {plan.endDate ? `ends ${plan.endDate}` : "open-ended"}
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill shimmer-bar"
                    style={{
                      width: `${plan.progress.percent}%`,
                      background: `linear-gradient(90deg, ${plan.color}, #0284c7)`,
                    }}
                  />
                </div>
              </div>
            </div>
            <ProgressRing percent={plan.progress.percent} color={plan.color} />
          </div>
        </Link>
      </HoverLift>
    </StaggerItem>
  );
}
