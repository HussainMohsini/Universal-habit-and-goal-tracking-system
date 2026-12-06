"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ActivityRow } from "@/components/ActivityRow";
import { MilestoneList } from "@/components/MilestoneList";
import { PageMotion } from "@/components/motion";
import { ProgressRing } from "@/components/ProgressRing";
import { StatsBar } from "@/components/StatsBar";
import { TaskList } from "@/components/TaskList";
import { Timeline } from "@/components/Timeline";
import { Button, EmptyState, Panel } from "@/components/ui";
import { usePlanDetail } from "@/hooks/usePlanDetail";
import { todayKey } from "@/lib/dates";
import { deletePlan, setPlanStatus } from "@/lib/services/planService";

export default function PlanDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { plan, tasks, milestones, logs, progress, loading } = usePlanDetail(
    params.id,
  );

  if (loading) {
    return (
      <div className="space-y-3">
        <div className="h-28 animate-pulse rounded-3xl bg-white/60" />
        <div className="h-24 animate-pulse rounded-3xl bg-white/60" />
      </div>
    );
  }

  if (!plan) {
    return (
      <EmptyState
        title="Plan not found"
        body="It may have been deleted."
        action={
          <Link href="/" className="text-sm font-semibold text-brand-deep">
            Back to plans
          </Link>
        }
      />
    );
  }

  const taskMap = new Map(tasks.map((t) => [t.id, t]));
  const today = todayKey();
  const recentDue = logs
    .filter((l) => l.date <= today)
    .slice(0, 12)
    .map((log) => {
      const task = taskMap.get(log.taskId);
      return task ? { log, task } : null;
    })
    .filter((x): x is { log: (typeof logs)[number]; task: (typeof tasks)[number] } =>
      Boolean(x),
    );

  async function onDelete() {
    if (!plan) return;
    if (!window.confirm(`Delete “${plan.title}” and all its history?`)) return;
    await deletePlan(plan.id);
    router.push("/");
  }

  return (
    <PageMotion className="space-y-6">
      <Panel accent={plan.color}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted">
              <span
                className="pulse-dot inline-block h-2.5 w-2.5 rounded-full"
                style={{ background: plan.color }}
              />
              {plan.type} · {plan.status}
            </div>
            <h2 className="mt-1 font-display text-3xl text-ink">{plan.title}</h2>
            {plan.description ? (
              <p className="mt-2 max-w-2xl text-muted">{plan.description}</p>
            ) : null}
            <p className="mt-3 text-sm text-muted">
              {plan.startDate}
              {plan.endDate ? ` → ${plan.endDate}` : " → open-ended"} ·{" "}
              {plan.schedule.kind} schedule
            </p>
          </div>
          <ProgressRing percent={progress.percent} color={plan.color} size={80} />
        </div>
      </Panel>

      <div className="flex flex-wrap gap-2">
        <Link
          href={`/plans/${plan.id}/edit`}
          className="inline-flex items-center rounded-full border border-white/70 bg-white/80 px-4 py-2 text-sm font-semibold text-ink shadow-sm"
        >
          Edit
        </Link>
        {plan.status === "active" ? (
          <Button variant="secondary" onClick={() => void setPlanStatus(plan.id, "paused")}>
            Pause
          </Button>
        ) : null}
        {plan.status === "paused" || plan.status === "archived" ? (
          <Button onClick={() => void setPlanStatus(plan.id, "active")}>Resume</Button>
        ) : null}
        {plan.status !== "archived" ? (
          <Button variant="secondary" onClick={() => void setPlanStatus(plan.id, "archived")}>
            Archive
          </Button>
        ) : null}
        <Button variant="danger" onClick={() => void onDelete()}>
          Delete
        </Button>
      </div>

      <StatsBar stats={progress} />

      <div className="grid gap-6 lg:grid-cols-2">
        <TaskList planId={plan.id} tasks={tasks} />
        <MilestoneList planId={plan.id} milestones={milestones} />
      </div>

      <section className="space-y-3">
        <h3 className="font-display text-xl text-ink">Recent activity</h3>
        {recentDue.length === 0 ? (
          <p className="text-sm text-muted">No activity logged yet.</p>
        ) : (
          recentDue.map(({ log, task }) => (
            <ActivityRow key={log.id} log={log} task={task} />
          ))
        )}
      </section>

      <Timeline logs={logs} tasks={tasks} />
    </PageMotion>
  );
}
