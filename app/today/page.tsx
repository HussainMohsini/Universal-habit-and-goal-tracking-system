"use client";

import { ActivityRow } from "@/components/ActivityRow";
import { PageMotion, Stagger, StaggerItem } from "@/components/motion";
import { EmptyState, SectionTitle } from "@/components/ui";
import { useToday } from "@/hooks/useToday";

export default function TodayPage() {
  const { items, today, loading } = useToday();
  const due = items.filter((i) => i.log.status === "pending" || i.log.status === "overdue");
  const done = items.filter((i) => i.log.status === "completed").length;

  return (
    <PageMotion className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <SectionTitle
          title="Today"
          subtitle={`Due and overdue across active plans · ${today}`}
        />
        <div className="rounded-2xl bg-gradient-to-br from-orange-500 via-rose-500 to-fuchsia-500 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-rose-200/60">
          {done}/{items.length || 0} done
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-white/60" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="You're clear"
          body="Nothing due today. Enjoy the slack — or create a plan."
          emojiTone="lime"
        />
      ) : (
        <Stagger className="space-y-3">
          {due.length > 0 ? (
            <StaggerItem>
              <p className="text-xs font-bold uppercase tracking-wide text-accent-coral">
                Needs attention ({due.length})
              </p>
            </StaggerItem>
          ) : null}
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
