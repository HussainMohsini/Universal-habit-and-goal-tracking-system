"use client";

import { motion } from "framer-motion";

const moods = [
  {
    label: "Calm focus",
    hint: "Teal & sky",
    className: "from-teal-400 via-cyan-300 to-sky-400",
  },
  {
    label: "Warm energy",
    hint: "Coral & amber",
    className: "from-orange-400 via-amber-300 to-yellow-300",
  },
  {
    label: "Fresh start",
    hint: "Lime & mint",
    className: "from-lime-400 via-emerald-300 to-teal-300",
  },
  {
    label: "Bright day",
    hint: "Rose & cyan",
    className: "from-rose-400 via-fuchsia-300 to-cyan-300",
  },
];

export function ColorMoodStrip() {
  return (
    <div className="space-y-3">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">
        Made to feel welcoming
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {moods.map((mood, i) => (
          <motion.div
            key={mood.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 * i, type: "spring", stiffness: 280, damping: 22 }}
            className={`mood-tile rounded-2xl bg-gradient-to-br p-3 text-slate-900 ${mood.className}`}
          >
            <p className="text-sm font-bold drop-shadow-sm">{mood.label}</p>
            <p className="mt-0.5 text-[11px] font-semibold text-slate-800/75">
              {mood.hint}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
