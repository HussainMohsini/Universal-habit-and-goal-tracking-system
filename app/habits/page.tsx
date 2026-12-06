"use client";

import Link from "next/link";
import { HabitCheckCard } from "@/components/HabitCheckCard";
import { PageMotion, Stagger, StaggerItem } from "@/components/motion";
import { EmptyState, Panel, SectionTitle } from "@/components/ui";
import { useHabits } from "@/hooks/useHabits";

export default function HabitsPage() {
  const {
    items,
    dueToday,
    completedToday,
    today,
    loading,
    habitPlanCount,
  } = useHabits(28);

  const pct =
    dueToday.length === 0
      ? 0
      : Math.round((completedToday / dueToday.length) * 100);

  return (
    <PageMotion className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <SectionTitle
          title="Habits"
          subtitle={`Mark each habit every day · ${today}`}
        />
        <Link
          href="/plans/new"
          className="rounded-full bg-gradient-to-r from-teal-500 via-sky-500 to-rose-500 px-4 py-2 text-sm font-semibold text-white shadow-md"
        >
          New habit plan
        </Link>
      </div>

      <Panel className="!p-0 overflow-hidden">
        <div className="h-1.5 bg-gradient-to-r from-orange-400 via-lime-400 to-cyan-400" />
        <div className="grid gap-3 p-5 sm:grid-cols-3">
          <div className="rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-500 p-4 text-white">
            <p className="text-[11px] font-bold uppercase text-white/80">
              Today done
            </p>
            <p className="mt-1 font-display text-3xl">
              {completedToday}/{dueToday.length || 0}
            </p>
          </div>
          <div className="rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 p-4 text-white">
            <p className="text-[11px] font-bold uppercase text-white/80">
              Today progress
            </p>
            <p className="mt-1 font-display text-3xl">{pct}%</p>
          </div>
          <div className="rounded-2xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 p-4 text-white">
            <p className="text-[11px] font-bold uppercase text-white/80">
              Habit plans
            </p>
            <p className="mt-1 font-display text-3xl">{habitPlanCount}</p>
          </div>
        </div>
        <div className="border-t border-white/60 px-5 pb-5">
          <div className="progress-track mt-1">
            <div
              className="progress-fill"
              style={{
                width: `${pct}%`,
                background:
                  "linear-gradient(90deg, #f97316, #65a30d, #06b6d4, #db2777)",
              }}
            />
          </div>
          <p className="mt-2 text-xs text-muted">
            Tap a habit to mark that day completed, or use Completed / Pending /
            Skipped / Overdue. Pick any day in the grid to update it.
          </p>
        </div>
      </Panel>

      {loading ? (
        <p className="text-sm text-muted">Loading habits…</p>
      ) : items.length === 0 ? (
        <EmptyState
          title="No habits yet"
          body="Create a plan with type Habit (or a daily schedule), add the habits as tasks, then check them off here every day."
          emojiTone="lime"
          action={
            <Link
              href="/plans/new"
              className="rounded-full bg-gradient-to-r from-teal-500 to-orange-500 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Create a habit plan
            </Link>
          }
        />
      ) : (
        <Stagger className="space-y-4">
          {items.map((habit) => (
            <StaggerItem key={`${habit.plan.id}:${habit.task.id}`}>
              <HabitCheckCard habit={habit} />
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </PageMotion>
  );
}
