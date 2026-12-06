"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Panel({
  children,
  className,
  accent,
}: {
  children: ReactNode;
  className?: string;
  accent?: string;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl border border-white/60 bg-surface/85 p-5 shadow-[0_10px_40px_-24px_rgba(15,23,42,0.35)] backdrop-blur-sm",
        className,
      )}
      style={
        accent
          ? {
              backgroundImage: `linear-gradient(135deg, ${accent}18, transparent 42%)`,
            }
          : undefined
      }
    >
      {children}
    </div>
  );
}

export function Chip({
  children,
  active,
  color,
  onClick,
  className,
}: {
  children: ReactNode;
  active?: boolean;
  color?: string;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.96 }}
      className={cn(
        "rounded-full px-3.5 py-1.5 text-sm font-semibold capitalize transition",
        active
          ? "text-white shadow-md"
          : "bg-white/70 text-muted ring-1 ring-line hover:text-ink",
        className,
      )}
      style={
        active
          ? {
              background:
                color ??
                "linear-gradient(135deg, #0d9488, #06b6d4, #4f46e5)",
            }
          : undefined
      }
    >
      {children}
    </motion.button>
  );
}

export function Button({
  children,
  variant = "primary",
  className,
  type = "button",
  disabled,
  onClick,
}: {
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "danger" | "success";
  className?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  onClick?: () => void;
}) {
  const styles = {
    primary:
      "bg-gradient-to-br from-teal-500 via-sky-500 to-indigo-500 text-white shadow-lg shadow-sky-300/40 hover:brightness-105",
    secondary: "bg-white/80 text-ink ring-1 ring-line hover:bg-white",
    ghost: "bg-transparent text-muted hover:bg-white/50 hover:text-ink",
    danger: "bg-gradient-to-br from-danger to-accent-coral text-white",
    success: "bg-gradient-to-br from-ok to-accent-lime text-white",
  } as const;

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.97 }}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50",
        styles[variant],
        className,
      )}
    >
      {children}
    </motion.button>
  );
}

export function EmptyState({
  title,
  body,
  action,
  emojiTone = "teal",
}: {
  title: string;
  body: string;
  action?: ReactNode;
  emojiTone?: "teal" | "coral" | "sky" | "lime";
}) {
  const tones = {
    teal: "from-teal-200/80 via-cyan-100/90 to-sky-200/70",
    coral: "from-orange-200/90 via-rose-100/80 to-amber-100/90",
    sky: "from-sky-200/90 via-indigo-100/80 to-cyan-100/90",
    lime: "from-lime-200/90 via-emerald-100/80 to-teal-100/90",
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className="relative overflow-hidden rounded-3xl border border-white/80 px-6 py-14 text-center shadow-[0_16px_40px_-24px_rgba(15,23,42,0.3)]"
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-0 bg-gradient-to-br",
          tones[emojiTone],
        )}
      />
      <div className="color-ribbon absolute inset-x-0 top-0" aria-hidden />
      <div className="orb orb-a" />
      <div className="orb orb-b" />
      <div className="orb orb-c" />
      <div className="relative">
        <p className="bg-gradient-to-r from-teal-700 via-sky-600 to-rose-500 bg-clip-text font-display text-3xl text-transparent">
          {title}
        </p>
        <p className="mx-auto mt-2 max-w-md text-sm font-medium text-slate-600">
          {body}
        </p>
        {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
      </div>
    </motion.div>
  );
}

export function SectionTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div>
      <h2 className="bg-gradient-to-r from-teal-700 via-indigo-600 to-rose-500 bg-clip-text font-display text-2xl text-transparent sm:text-3xl">
        {title}
      </h2>
      {subtitle ? <p className="mt-1 text-sm text-muted">{subtitle}</p> : null}
    </div>
  );
}
