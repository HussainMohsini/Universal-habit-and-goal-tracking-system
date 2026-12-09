"use client";

import { motion } from "framer-motion";
import { useI18n, type MessageKey } from "@/lib/i18n";

const moods: Array<{
  labelKey: MessageKey;
  hintKey: MessageKey;
  className: string;
}> = [
  {
    labelKey: "mood.calm",
    hintKey: "mood.calmHint",
    className: "from-teal-400 via-cyan-300 to-sky-400",
  },
  {
    labelKey: "mood.warm",
    hintKey: "mood.warmHint",
    className: "from-orange-400 via-amber-300 to-yellow-300",
  },
  {
    labelKey: "mood.fresh",
    hintKey: "mood.freshHint",
    className: "from-lime-400 via-emerald-300 to-teal-300",
  },
  {
    labelKey: "mood.bright",
    hintKey: "mood.brightHint",
    className: "from-rose-400 via-fuchsia-300 to-cyan-300",
  },
];

export function ColorMoodStrip() {
  const { t } = useI18n();
  return (
    <div className="space-y-3">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">
        {t("mood.heading")}
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {moods.map((mood, i) => (
          <motion.div
            key={mood.labelKey}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 * i, type: "spring", stiffness: 280, damping: 22 }}
            className={`mood-tile rounded-2xl bg-gradient-to-br p-3 text-slate-900 ${mood.className}`}
          >
            <p className="text-sm font-bold drop-shadow-sm">
              {t(mood.labelKey)}
            </p>
            <p className="mt-0.5 text-[11px] font-semibold text-slate-800/75">
              {t(mood.hintKey)}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
