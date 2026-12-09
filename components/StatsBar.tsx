"use client";

import { motion } from "framer-motion";
import { useI18n, type MessageKey } from "@/lib/i18n";
import type { ProgressStats } from "@/lib/types";
import { Stagger, StaggerItem } from "./motion";

export function StatsBar({ stats }: { stats: ProgressStats }) {
  const { t, fmtNum } = useI18n();
  const items: Array<{
    labelKey: MessageKey;
    value: number;
    tone: string;
    text: string;
  }> = [
    {
      labelKey: "status.completed",
      value: stats.completed,
      tone: "from-emerald-400/30 to-lime-300/20",
      text: "text-ok",
    },
    {
      labelKey: "status.pending",
      value: stats.pending,
      tone: "from-sky-400/25 to-cyan-200/20",
      text: "text-accent-sky",
    },
    {
      labelKey: "status.skipped",
      value: stats.skipped,
      tone: "from-amber-400/30 to-orange-200/20",
      text: "text-warn",
    },
    {
      labelKey: "status.overdue",
      value: stats.overdue,
      tone: "from-rose-400/30 to-pink-200/20",
      text: "text-danger",
    },
  ];

  return (
    <Stagger className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {items.map((item) => (
        <StaggerItem key={item.labelKey}>
          <div
            className={`rounded-2xl border border-white/70 bg-gradient-to-br p-4 shadow-sm ${item.tone}`}
          >
            <p className="text-[11px] font-bold uppercase tracking-wide text-muted">
              {t(item.labelKey)}
            </p>
            <motion.p
              key={item.value}
              initial={{ y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className={`mt-1 font-display text-3xl ${item.text}`}
            >
              {fmtNum(item.value)}
            </motion.p>
          </div>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
