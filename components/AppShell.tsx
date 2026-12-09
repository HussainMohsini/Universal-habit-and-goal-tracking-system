"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  Home,
  Plus,
  Sparkles,
  Target,
} from "lucide-react";
import { useI18n, type MessageKey } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import { LanguageSwitcher } from "./LanguageSwitcher";

const links: Array<{
  href: string;
  labelKey: MessageKey;
  icon: typeof Home;
  tone: string;
}> = [
  {
    href: "/",
    labelKey: "nav.plans",
    icon: Home,
    tone: "from-teal-500 via-cyan-500 to-sky-500",
  },
  {
    href: "/habits",
    labelKey: "nav.habits",
    icon: Target,
    tone: "from-orange-500 via-amber-400 to-rose-500",
  },
  {
    href: "/calendar",
    labelKey: "nav.calendar",
    icon: CalendarDays,
    tone: "from-sky-500 via-indigo-500 to-fuchsia-500",
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { t, dir } = useI18n();
  const hideChrome =
    pathname.startsWith("/plans/new") || pathname.includes("/edit");
  const slideX = dir === "rtl" ? 12 : -12;

  return (
    <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col px-4 pb-28 pt-0 sm:px-6 lg:px-8">
      <div className="color-ribbon -mx-4 mb-6 sm:-mx-6 lg:-mx-8" aria-hidden />

      <div className="pointer-events-none absolute inset-x-0 top-6 -z-10 h-80 overflow-hidden">
        <div className="orb orb-a" />
        <div className="orb orb-b" />
        <div className="orb orb-c" />
      </div>

      <header className="mb-8 flex flex-wrap items-end justify-between gap-4 pt-2">
        <motion.div
          initial={{ opacity: 0, x: slideX }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-white/90 via-cyan-50/90 to-orange-50/90 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-brand-deep ring-1 ring-cyan-200/60 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-accent-coral" />
            {t("app.name")}
          </div>
          <h1 className="mt-3 bg-gradient-to-r from-teal-700 via-sky-600 to-rose-500 bg-clip-text font-display text-3xl text-transparent sm:text-4xl">
            {t("app.tagline")}
          </h1>
          <p className="mt-2 max-w-lg text-sm text-muted">
            {t("app.subtitle")}
          </p>
        </motion.div>

        {!hideChrome ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex flex-wrap items-center gap-2"
          >
            <LanguageSwitcher />
            <Link
              href="/habits"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-br from-orange-500 to-rose-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-300/40 transition hover:brightness-105"
            >
              <Target className="h-4 w-4" />
              {t("action.checkHabits")}
            </Link>
            <Link
              href="/plans/new"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-br from-teal-500 via-sky-500 to-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-300/40 transition hover:brightness-105"
            >
              <Plus className="h-4 w-4" />
              {t("action.newPlan")}
            </Link>
          </motion.div>
        ) : (
          <LanguageSwitcher />
        )}
      </header>

      <main className="flex-1">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-30 px-3 pb-3">
        <div className="mx-auto flex max-w-md items-center justify-around rounded-2xl border border-white/80 bg-white/90 p-1.5 shadow-[0_16px_40px_-16px_rgba(15,23,42,0.4)] backdrop-blur-xl">
          {links.map(({ href, labelKey, icon: Icon, tone }) => {
            const active =
              href === "/"
                ? pathname === "/"
                : pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "relative flex flex-1 flex-col items-center gap-0.5 rounded-xl px-3 py-2 text-[11px] font-semibold transition",
                  active ? "text-white" : "text-muted hover:text-ink",
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="nav-pill"
                    className={cn(
                      "absolute inset-0 rounded-xl bg-gradient-to-br nav-glow",
                      tone,
                    )}
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                ) : null}
                <span className="relative z-10 flex flex-col items-center gap-0.5">
                  <Icon className="h-5 w-5" />
                  {t(labelKey)}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
