import { addDaysKey, computeProgress, todayKey, type PlanStatus } from "@universal-tracker/shared";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BackupControls } from "@/components/BackupControls";
import { PageMotion, Stagger } from "@/components/motion";
import { PlanCard, type PlanWithProgress } from "@/components/PlanCard";
import { Chip, EmptyState, Panel } from "@/components/ui";
import { useAsyncData } from "@/hooks/useAsyncData";
import { api } from "@/lib/api";

const filters: Array<PlanStatus | "all"> = ["all", "active", "paused", "archived"];

export function HomePage() {
  const [filter, setFilter] = useState<PlanStatus | "all">("active");
  const { data, loading } = useAsyncData(async () => {
    const tracker = api();
    const plans = await tracker.listPlans();
    const tasks = await tracker.listAllTasks();
    const today = todayKey();
    const from = addDaysKey(today, -90);
    for (const plan of plans) {
      if (plan.status === "archived") continue;
      await tracker.ensureOccurrences(
        plan.id,
        plan.startDate < from ? from : plan.startDate,
        today,
      );
    }
    const logs = await tracker.listAllLogs();
    const withProgress: PlanWithProgress[] = plans
      .filter((p) => filter === "all" || p.status === filter)
      .map((plan) => {
        const planLogs = logs.filter((l) => l.planId === plan.id && l.date <= today);
        return {
          ...plan,
          progress: computeProgress(planLogs),
          taskCount: tasks.filter((t) => t.planId === plan.id && t.active).length,
        };
      });
    return withProgress;
  }, [filter]);

  const summary = useMemo(() => {
    const plans = data ?? [];
    const avg =
      plans.length === 0
        ? 0
        : Math.round(plans.reduce((s, p) => s + p.progress.percent, 0) / plans.length);
    return { count: plans.length, avg };
  }, [data]);

  return (
    <PageMotion className="space-y-8">
      <Panel className="!p-0 overflow-hidden">
        <div className="grid md:grid-cols-[1.4fr_1fr]">
          <div className="p-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent-coral">
              Desktop · Offline
            </p>
            <p className="mt-2 text-base text-muted">
              SQLite-backed plans on this machine. No account, no cloud required.
            </p>
          </div>
          <div className="flex gap-3 bg-gradient-to-br from-brand/10 via-accent-sky/10 to-accent-coral/10 p-5">
            <div className="flex-1 rounded-2xl bg-white/70 p-4 text-center">
              <p className="text-[11px] font-bold uppercase text-muted">Plans</p>
              <p className="font-display text-3xl text-brand-deep">{summary.count}</p>
            </div>
            <div className="flex-1 rounded-2xl bg-white/70 p-4 text-center">
              <p className="text-[11px] font-bold uppercase text-muted">Avg</p>
              <p className="font-display text-3xl text-accent-coral">{summary.avg}%</p>
            </div>
          </div>
        </div>
      </Panel>

      <div className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <Chip key={f} active={filter === f} onClick={() => setFilter(f)}>
            {f}
          </Chip>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-muted">Loading plans…</p>
      ) : !data?.length ? (
        <EmptyState
          title="No plans here yet"
          body="Create a plan with any schedule. Data stays in your app data folder."
          action={
            <Link
              to="/plans/new"
              className="rounded-full bg-gradient-to-r from-brand to-accent-coral px-5 py-2.5 text-sm font-semibold text-white"
            >
              Create your first plan
            </Link>
          }
        />
      ) : (
        <Stagger className="grid gap-4 md:grid-cols-2">
          {data.map((plan) => (
            <PlanCard key={plan.id} plan={plan} />
          ))}
        </Stagger>
      )}

      <BackupControls />
    </PageMotion>
  );
}
