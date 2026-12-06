import { todayKey } from "@universal-tracker/shared";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ActivityRow } from "@/components/ActivityRow";
import { MilestoneList } from "@/components/MilestoneList";
import { PageMotion } from "@/components/motion";
import { ProgressRing } from "@/components/ProgressRing";
import { StatsBar } from "@/components/StatsBar";
import { TaskList } from "@/components/TaskList";
import { Button, EmptyState, Panel } from "@/components/ui";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useRefresh } from "@/hooks/useRefresh";
import { api } from "@/lib/api";

export function PlanDetailPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { refresh } = useRefresh();
  const { data, loading } = useAsyncData(async () => {
    const tracker = api();
    const plan = await tracker.getPlan(id);
    if (!plan) return null;
    const today = todayKey();
    const to = plan.endDate && plan.endDate < today ? plan.endDate : today;
    await tracker.ensureOccurrences(plan.id, plan.startDate, to);
    const [tasks, milestones, logs, progress] = await Promise.all([
      tracker.listTasks(plan.id),
      tracker.listMilestones(plan.id),
      tracker.listLogsForPlan(plan.id),
      tracker.planProgress(plan.id),
    ]);
    return { plan, tasks, milestones, logs, progress };
  }, [id]);

  if (loading) return <p className="text-sm text-muted">Loading…</p>;
  if (!data?.plan) {
    return (
      <EmptyState
        title="Plan not found"
        body="It may have been deleted."
        action={<Link to="/">Back</Link>}
      />
    );
  }

  const { plan, tasks, milestones, logs, progress } = data;
  const taskMap = new Map(tasks.map((t) => [t.id, t]));
  const today = todayKey();
  const recent = logs
    .filter((l) => l.date <= today)
    .slice(0, 12)
    .map((log) => {
      const task = taskMap.get(log.taskId);
      return task ? { log, task } : null;
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  return (
    <PageMotion className="space-y-6">
      <Panel accent={plan.color}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase text-muted">
              {plan.type} · {plan.status}
            </p>
            <h2 className="mt-1 font-display text-3xl text-ink">{plan.title}</h2>
            <p className="mt-3 text-sm text-muted">
              {plan.startDate}
              {plan.endDate ? ` → ${plan.endDate}` : " → open-ended"} · {plan.schedule.kind}
            </p>
          </div>
          <ProgressRing percent={progress.percent} color={plan.color} size={80} />
        </div>
      </Panel>

      <div className="flex flex-wrap gap-2">
        <Link
          to={`/plans/${plan.id}/edit`}
          className="rounded-full border border-white/70 bg-white/80 px-4 py-2 text-sm font-semibold"
        >
          Edit
        </Link>
        {plan.status === "active" ? (
          <Button
            variant="secondary"
            onClick={() => void api().setPlanStatus(plan.id, "paused").then(refresh)}
          >
            Pause
          </Button>
        ) : null}
        {plan.status !== "active" ? (
          <Button onClick={() => void api().setPlanStatus(plan.id, "active").then(refresh)}>
            Resume
          </Button>
        ) : null}
        {plan.status !== "archived" ? (
          <Button
            variant="secondary"
            onClick={() => void api().setPlanStatus(plan.id, "archived").then(refresh)}
          >
            Archive
          </Button>
        ) : null}
        <Button
          variant="danger"
          onClick={() => {
            if (!window.confirm(`Delete “${plan.title}”?`)) return;
            void api()
              .deletePlan(plan.id)
              .then(() => navigate("/"));
          }}
        >
          Delete
        </Button>
      </div>

      <StatsBar stats={progress} />
      <div className="grid gap-6 lg:grid-cols-2">
        <TaskList planId={plan.id} tasks={tasks} />
        <MilestoneList planId={plan.id} milestones={milestones} />
      </div>
      <section className="space-y-3">
        <h3 className="font-display text-xl">Recent activity</h3>
        {recent.map(({ log, task }) => (
          <ActivityRow key={log.id} log={log} task={task} />
        ))}
      </section>
    </PageMotion>
  );
}
