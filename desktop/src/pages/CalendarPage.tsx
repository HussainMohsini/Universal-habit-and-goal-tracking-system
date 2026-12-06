import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import { toDateKey, type ActivityStatus } from "@universal-tracker/shared";
import { PageMotion } from "@/components/motion";
import { Panel } from "@/components/ui";
import { useAsyncData } from "@/hooks/useAsyncData";
import { api } from "@/lib/api";
import { cn } from "@/lib/cn";

export function CalendarPage() {
  const [anchor, setAnchor] = useState(() => new Date());
  const [selected, setSelected] = useState<string | null>(null);
  const monthStart = startOfMonth(anchor);
  const monthEnd = endOfMonth(anchor);
  const from = toDateKey(startOfWeek(monthStart));
  const to = toDateKey(endOfWeek(monthEnd));

  const { data, loading } = useAsyncData(async () => {
    const tracker = api();
    const plans = (await tracker.listPlans()).filter((p) => p.status !== "archived");
    for (const plan of plans) {
      await tracker.ensureOccurrences(plan.id, from, to);
    }
    const [logs, tasks] = await Promise.all([
      tracker.listAllLogs(),
      tracker.listAllTasks(),
    ]);
    return {
      logs: logs.filter((l) => l.date >= from && l.date <= to),
      tasks,
      plans,
    };
  }, [from, to]);

  const days = useMemo(() => {
    const byDate = new Map<string, typeof data extends undefined ? never : NonNullable<typeof data>["logs"]>();
    for (const log of data?.logs ?? []) {
      const list = byDate.get(log.date) ?? [];
      list.push(log);
      byDate.set(log.date, list);
    }
    return eachDayOfInterval({
      start: startOfWeek(monthStart),
      end: endOfWeek(monthEnd),
    }).map((day) => {
      const date = toDateKey(day);
      const dayLogs = byDate.get(date) ?? [];
      const counts: Record<ActivityStatus, number> = {
        pending: 0,
        completed: 0,
        skipped: 0,
        overdue: 0,
      };
      for (const log of dayLogs) counts[log.status] += 1;
      return {
        date,
        inMonth: format(day, "yyyy-MM") === format(anchor, "yyyy-MM"),
        counts,
        logs: dayLogs,
      };
    });
  }, [data, monthStart, monthEnd, anchor]);

  const taskMap = new Map((data?.tasks ?? []).map((t) => [t.id, t]));
  const planMap = new Map((data?.plans ?? []).map((p) => [p.id, p]));
  const selectedLogs = days.find((d) => d.date === selected)?.logs ?? [];

  return (
    <PageMotion className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl text-ink">{format(anchor, "MMMM yyyy")}</h2>
        <div className="flex gap-2">
          <button
            type="button"
            className="rounded-xl border border-white/70 bg-white/80 p-2"
            onClick={() => setAnchor((d) => subMonths(d, 1))}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            className="rounded-xl border border-white/70 bg-white/80 p-2"
            onClick={() => setAnchor((d) => addMonths(d, 1))}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {days.map((day) => (
          <button
            key={day.date}
            type="button"
            onClick={() => setSelected(day.date)}
            className={cn(
              "min-h-[4.5rem] rounded-2xl border p-2 text-left",
              selected === day.date
                ? "border-transparent bg-gradient-to-br from-brand to-accent-sky text-white"
                : "border-white/70 bg-white/75",
              !day.inMonth && "opacity-40",
            )}
          >
            <div className="text-xs font-bold">{day.date.slice(-2)}</div>
            <div className="mt-2 flex gap-1">
              {day.counts.completed > 0 ? <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> : null}
              {day.counts.pending > 0 ? <span className="h-1.5 w-1.5 rounded-full bg-sky-400" /> : null}
              {day.counts.overdue > 0 ? <span className="h-1.5 w-1.5 rounded-full bg-rose-400" /> : null}
            </div>
          </button>
        ))}
      </div>
      {loading ? <p className="text-sm text-muted">Loading…</p> : null}
      {selected ? (
        <Panel>
          <h3 className="font-display text-lg">{selected}</h3>
          {selectedLogs.length === 0 ? (
            <p className="mt-2 text-sm text-muted">No scheduled activities.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {selectedLogs.map((log) => (
                <li key={log.id} className="text-sm text-muted">
                  <span className="capitalize font-semibold text-ink">{log.status}</span>
                  {" · "}
                  {taskMap.get(log.taskId)?.title ?? "Task"}
                  {planMap.get(log.planId)
                    ? ` (${planMap.get(log.planId)!.title})`
                    : ""}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      ) : null}
    </PageMotion>
  );
}
