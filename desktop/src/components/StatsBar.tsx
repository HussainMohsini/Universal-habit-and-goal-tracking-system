
import { motion } from "framer-motion";
import type { ProgressStats } from "@universal-tracker/shared";
import { Stagger, StaggerItem } from "./motion";

export function StatsBar({ stats }: { stats: ProgressStats }) {
  const items = [
    {
      label: "Completed",
      value: stats.completed,
      tone: "from-emerald-400/30 to-lime-300/20",
      text: "text-ok",
    },
    {
      label: "Pending",
      value: stats.pending,
      tone: "from-sky-400/25 to-cyan-200/20",
      text: "text-accent-sky",
    },
    {
      label: "Skipped",
      value: stats.skipped,
      tone: "from-amber-400/30 to-orange-200/20",
      text: "text-warn",
    },
    {
      label: "Overdue",
      value: stats.overdue,
      tone: "from-rose-400/30 to-pink-200/20",
      text: "text-danger",
    },
  ];

  return (
    <Stagger className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {items.map((item) => (
        <StaggerItem key={item.label}>
          <div
            className={`rounded-2xl border border-white/70 bg-gradient-to-br p-4 shadow-sm ${item.tone}`}
          >
            <p className="text-[11px] font-bold uppercase tracking-wide text-muted">
              {item.label}
            </p>
            <motion.p
              key={item.value}
              initial={{ y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className={`mt-1 font-display text-3xl ${item.text}`}
            >
              {item.value}
            </motion.p>
          </div>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
