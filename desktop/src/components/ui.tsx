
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
                "linear-gradient(135deg, var(--brand), var(--accent-sky))",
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
      "bg-gradient-to-br from-brand to-accent-sky text-white shadow-lg shadow-brand/25 hover:brightness-105",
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
    teal: "from-brand/30 via-accent-sky/20 to-accent-lime/20",
    coral: "from-accent-coral/30 via-brand/15 to-accent-sky/20",
    sky: "from-accent-sky/35 via-brand/15 to-white",
    lime: "from-accent-lime/35 via-brand/20 to-accent-coral/15",
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className="relative overflow-hidden rounded-3xl border border-dashed border-white/70 px-6 py-14 text-center"
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-0 bg-gradient-to-br opacity-90",
          tones[emojiTone],
        )}
      />
      <div className="orb orb-a" />
      <div className="orb orb-b" />
      <div className="relative">
        <p className="font-display text-3xl text-ink">{title}</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted">{body}</p>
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
      <h2 className="font-display text-2xl text-ink sm:text-3xl">{title}</h2>
      {subtitle ? <p className="mt-1 text-sm text-muted">{subtitle}</p> : null}
    </div>
  );
}
