"use client";

import Link from "next/link";
import { HabitCheckCard } from "@/components/HabitCheckCard";
import { PageMotion, Stagger, StaggerItem } from "@/components/motion";
import { ProgressRing } from "@/components/ProgressRing";
import { EmptyState, Panel, SectionTitle } from "@/components/ui";
import { useHabits } from "@/hooks/useHabits";
import { useI18n } from "@/lib/i18n";

export default function HabitsPage() {
  const { t, fmtNum, fmtPercent, fmtDate } = useI18n();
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
          title={t("habits.title")}
          subtitle={`${t("habits.subtitle")} · ${fmtDate(today)}`}
        />
        <Link
          href="/plans/new"
          className="rounded-full bg-gradient-to-r from-teal-500 via-sky-500 to-rose-500 px-4 py-2 text-sm font-semibold text-white shadow-md"
        >
          {t("habits.newPlan")}
        </Link>
      </div>

      <Panel className="!p-0 overflow-hidden">
        <div className="h-1.5 bg-gradient-to-r from-orange-400 via-lime-400 to-cyan-400" />
        <div className="grid gap-3 p-5 sm:grid-cols-3">
          <div className="rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-500 p-4 text-white">
            <p className="text-[11px] font-bold uppercase text-white/80">
              {t("habits.todayDone")}
            </p>
            <p className="mt-1 font-display text-3xl">
              {fmtNum(completedToday)}/{fmtNum(dueToday.length || 0)}
            </p>
          </div>
          <div className="rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 p-4 text-white">
            <p className="text-[11px] font-bold uppercase text-white/80">
              {t("habits.todayProgress")}
            </p>
            <p className="mt-1 font-display text-3xl">{fmtPercent(pct)}</p>
          </div>
          <div className="rounded-2xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 p-4 text-white">
            <p className="text-[11px] font-bold uppercase text-white/80">
              {t("habits.planCount")}
            </p>
            <p className="mt-1 font-display text-3xl">
              {fmtNum(habitPlanCount)}
            </p>
          </div>
        </div>
        <div className="border-t border-white/60 px-5 pb-5">
          <div className="progress-track mt-1 h-3">
            <div
              className="progress-fill"
              style={{
                width: `${pct}%`,
                background:
                  "linear-gradient(90deg, #f97316, #65a30d, #06b6d4, #db2777)",
              }}
            />
          </div>
          <p className="mt-2 text-xs text-muted">{t("habits.hint")}</p>
        </div>
      </Panel>

      {!loading && items.length > 0 ? (
        <Panel>
          <h3 className="font-display text-lg text-ink">
            {t("habits.progressByHabit")}
          </h3>
          <ul className="mt-3 space-y-3">
            {items.map((habit) => (
              <li
                key={`summary-${habit.plan.id}:${habit.task.id}`}
                className="flex items-center gap-3 rounded-2xl bg-white/70 px-3 py-2"
              >
                <ProgressRing
                  percent={habit.progress.percent}
                  color={habit.plan.color}
                  size={48}
                  stroke={5}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-ink">
                    {habit.task.title}
                  </p>
                  <p className="text-xs text-muted">
                    {t("habits.summary", {
                      done: fmtNum(habit.progress.completed),
                      total: fmtNum(habit.progress.total),
                      streak: fmtNum(habit.streak.current),
                      pct: fmtNum(habit.progress.percent),
                    })}
                  </p>
                  <div className="progress-track mt-1.5">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${habit.progress.percent}%`,
                        background: `linear-gradient(90deg, ${habit.plan.color}, #06b6d4)`,
                      }}
                    />
                  </div>
                </div>
                <span className="rounded-full bg-slate-900/5 px-2.5 py-1 text-sm font-bold text-ink">
                  {fmtPercent(habit.progress.percent)}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}

      {loading ? (
        <p className="text-sm text-muted">{t("habits.loading")}</p>
      ) : items.length === 0 ? (
        <EmptyState
          title={t("habits.emptyTitle")}
          body={t("habits.emptyBody")}
          emojiTone="lime"
          action={
            <Link
              href="/plans/new"
              className="rounded-full bg-gradient-to-r from-teal-500 to-orange-500 px-5 py-2.5 text-sm font-semibold text-white"
            >
              {t("habits.emptyAction")}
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
