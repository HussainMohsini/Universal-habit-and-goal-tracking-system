"use client";

import { motion } from "framer-motion";
import { ACTIVITY_STATUS_KEY, useI18n } from "@/lib/i18n";
import type { ActivityLog, Task } from "@/lib/types";
import { Panel } from "./ui";

export function Timeline({
  logs,
  tasks,
}: {
  logs: ActivityLog[];
  tasks: Task[];
}) {
  const { t, dir, fmtDate } = useI18n();
  const taskMap = new Map(tasks.map((task) => [task.id, task]));
  const recent = logs.slice(0, 30);
  const slideX = dir === "rtl" ? 8 : -8;

  if (recent.length === 0) {
    return (
      <Panel>
        <h2 className="font-display text-xl text-ink">{t("timeline.title")}</h2>
        <p className="mt-2 text-sm text-muted">{t("timeline.empty")}</p>
      </Panel>
    );
  }

  return (
    <Panel accent="#0284c7">
      <h2 className="font-display text-xl text-ink">{t("timeline.title")}</h2>
      <ol className="mt-4 space-y-0">
        {recent.map((log, idx) => {
          const task = taskMap.get(log.taskId);
          const color =
            log.status === "completed"
              ? "#16a34a"
              : log.status === "overdue"
                ? "#e11d48"
                : log.status === "skipped"
                  ? "#d97706"
                  : "#94a3b8";
          return (
            <motion.li
              key={log.id}
              initial={{ opacity: 0, x: slideX }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: Math.min(idx * 0.03, 0.3) }}
              className="relative flex gap-4 pb-5 ps-2"
            >
              <div className="relative flex flex-col items-center">
                <span
                  className="mt-1 h-3 w-3 rounded-full ring-4 ring-white"
                  style={{ background: color }}
                />
                {idx < recent.length - 1 ? (
                  <span className="mt-1 w-px flex-1 bg-gradient-to-b from-slate-300 to-transparent" />
                ) : null}
              </div>
              <div>
                <p className="text-sm font-semibold text-ink">
                  {task?.title ?? t("common.task")} ·{" "}
                  <span className="text-muted">
                    {t(ACTIVITY_STATUS_KEY[log.status])}
                  </span>
                </p>
                <p className="text-xs text-muted">{fmtDate(log.date)}</p>
                {log.note ? (
                  <p className="mt-1 text-sm text-muted">{log.note}</p>
                ) : null}
              </div>
            </motion.li>
          );
        })}
      </ol>
    </Panel>
  );
}
