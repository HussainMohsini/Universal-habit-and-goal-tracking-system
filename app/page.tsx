"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BackupControls } from "@/components/BackupControls";
import { ColorMoodStrip } from "@/components/ColorMoodStrip";
import { PageMotion, Stagger } from "@/components/motion";
import { PlanCard } from "@/components/PlanCard";
import { Chip, EmptyState, Panel } from "@/components/ui";
import { useLivePlans } from "@/hooks/useLivePlans";
import {
  PLAN_STATUS_KEY,
  useI18n,
  type MessageKey,
} from "@/lib/i18n";
import type { PlanStatus } from "@/lib/types";

const filters: Array<{
  id: PlanStatus | "all";
  color: string;
}> = [
  { id: "all", color: "linear-gradient(135deg,#06b6d4,#4f46e5,#db2777)" },
  { id: "active", color: "linear-gradient(135deg,#0d9488,#16a34a)" },
  { id: "paused", color: "linear-gradient(135deg,#f59e0b,#f97316)" },
  { id: "archived", color: "linear-gradient(135deg,#64748b,#475569)" },
];

export default function HomePage() {
  const { t, fmtNum, fmtPercent } = useI18n();
  const [filter, setFilter] = useState<PlanStatus | "all">("active");
  const { plans, loading } = useLivePlans(filter);

  const summary = useMemo(() => {
    const avg =
      plans.length === 0
        ? 0
        : Math.round(
            plans.reduce((sum, p) => sum + p.progress.percent, 0) / plans.length,
          );
    return { count: plans.length, avg };
  }, [plans]);

  const filterLabel = (id: PlanStatus | "all"): string =>
    id === "all" ? t("filter.all") : t(PLAN_STATUS_KEY[id] as MessageKey);

  return (
    <PageMotion className="space-y-8">
      <Panel className="!p-0 overflow-hidden">
        <div className="h-1.5 w-full bg-gradient-to-r from-orange-400 via-lime-400 via-cyan-400 to-rose-400" />
        <div className="grid gap-0 md:grid-cols-[1.35fr_1fr]">
          <div className="p-6 sm:p-7">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent-coral">
              {t("home.dashboard")}
            </p>
            <p className="mt-2 max-w-xl text-base text-muted sm:text-lg">
              {t("home.intro")}
            </p>
            <div className="mt-5">
              <ColorMoodStrip />
            </div>
          </div>
          <div className="flex items-stretch gap-3 border-t border-white/60 bg-gradient-to-br from-cyan-100/80 via-lime-50/70 to-rose-100/80 p-5 md:border-s md:border-t-0">
            <div className="flex-1 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-500 p-4 text-center text-white shadow-md shadow-teal-200/50">
              <p className="text-[11px] font-bold uppercase tracking-wide text-white/85">
                {t("home.plans")}
              </p>
              <p className="mt-1 font-display text-3xl">
                {fmtNum(summary.count)}
              </p>
            </div>
            <div className="flex-1 rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 p-4 text-center text-white shadow-md shadow-orange-200/50">
              <p className="text-[11px] font-bold uppercase tracking-wide text-white/85">
                {t("home.avg")}
              </p>
              <p className="mt-1 font-display text-3xl">
                {fmtPercent(summary.avg)}
              </p>
            </div>
          </div>
        </div>
      </Panel>

      <div className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <Chip
            key={f.id}
            active={filter === f.id}
            color={f.color}
            onClick={() => setFilter(f.id)}
          >
            {filterLabel(f.id)}
          </Chip>
        ))}
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="h-40 animate-pulse rounded-3xl bg-gradient-to-br from-cyan-100 via-white to-orange-100"
              style={{ animationDelay: `${i * 120}ms` }}
            />
          ))}
        </div>
      ) : plans.length === 0 ? (
        <EmptyState
          title={t("home.emptyTitle")}
          body={t("home.emptyBody")}
          emojiTone="coral"
          action={
            <Link
              href="/plans/new"
              className="rounded-full bg-gradient-to-r from-teal-500 via-sky-500 to-rose-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md"
            >
              {t("home.emptyAction")}
            </Link>
          }
        />
      ) : (
        <Stagger className="grid gap-4 md:grid-cols-2">
          {plans.map((plan) => (
            <PlanCard key={plan.id} plan={plan} />
          ))}
        </Stagger>
      )}

      <BackupControls />
    </PageMotion>
  );
}
