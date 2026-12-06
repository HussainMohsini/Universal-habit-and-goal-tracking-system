import { todayKey } from "@universal-tracker/shared";
import { ActivityRow } from "@/components/ActivityRow";
import { PageMotion, Stagger, StaggerItem } from "@/components/motion";
import { EmptyState, SectionTitle } from "@/components/ui";
import { useAsyncData } from "@/hooks/useAsyncData";
import { api } from "@/lib/api";

export function TodayPage() {
  const today = todayKey();
  const { data, loading } = useAsyncData(async () => {
    const tracker = api();
    const plans = (await tracker.listPlans()).filter((p) => p.status === "active");
    const tasks = await tracker.listAllTasks();
    for (const plan of plans) {
      await tracker.ensureOccurrences(plan.id, today, today, today);
    }
    const logs = await tracker.listAllLogs();
    const planMap = new Map(plans.map((p) => [p.id, p]));
    const taskMap = new Map(tasks.map((t) => [t.id, t]));
    return logs
      .filter((log) => {
        const plan = planMap.get(log.planId);
        if (!plan) return false;
        return log.date === today || log.status === "overdue";
      })
      .map((log) => {
        const plan = planMap.get(log.planId)!;
        const task = taskMap.get(log.taskId);
        if (!task?.active) return null;
        return { log, plan, task };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [today]);

  const items = data ?? [];
  const done = items.filter((i) => i.log.status === "completed").length;

  return (
    <PageMotion className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <SectionTitle title="Today" subtitle={`Due and overdue · ${today}`} />
        <div className="rounded-2xl bg-gradient-to-br from-accent-coral/20 to-accent-magenta/15 px-4 py-2 text-sm font-semibold">
          {done}/{items.length} done
        </div>
      </div>
      {loading ? (
        <p className="text-sm text-muted">Loading…</p>
      ) : items.length === 0 ? (
        <EmptyState title="You're clear" body="Nothing due today." emojiTone="lime" />
      ) : (
        <Stagger className="space-y-3">
          {items.map(({ log, plan, task }) => (
            <StaggerItem key={log.id}>
              <ActivityRow log={log} plan={plan} task={task} showPlan />
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </PageMotion>
  );
}
