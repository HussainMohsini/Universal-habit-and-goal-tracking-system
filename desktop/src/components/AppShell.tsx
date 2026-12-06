import { motion } from "framer-motion";
import { CalendarDays, Home, Plus, Sparkles, SunMedium } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/cn";

const links = [
  { href: "/", label: "Plans", icon: Home, tone: "from-brand to-accent-sky" },
  {
    href: "/today",
    label: "Today",
    icon: SunMedium,
    tone: "from-accent-coral to-accent-magenta",
  },
  {
    href: "/calendar",
    label: "Calendar",
    icon: CalendarDays,
    tone: "from-accent-sky to-accent-lime",
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const hideChrome =
    pathname.startsWith("/plans/new") || pathname.includes("/edit");

  return (
    <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col px-4 pb-28 pt-6 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72 overflow-hidden">
        <div className="orb orb-a !left-[5%] !top-0" />
        <div className="orb orb-b !right-[5%] !top-8" />
      </div>

      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <motion.div
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-brand-deep ring-1 ring-brand/20 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-accent-coral" />
            Universal Tracker · Desktop
          </div>
          <h1 className="mt-3 bg-gradient-to-r from-ink via-brand-deep to-accent-coral bg-clip-text font-display text-3xl text-transparent sm:text-4xl">
            Your plans, your pace
          </h1>
          <p className="mt-2 max-w-lg text-sm text-muted">
            Offline SQLite tracking — habits, goals, projects on your machine.
          </p>
        </motion.div>

        {!hideChrome ? (
          <Link
            to="/plans/new"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-br from-brand via-accent-sky to-accent-lime px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand/30 transition hover:brightness-105"
          >
            <Plus className="h-4 w-4" />
            New plan
          </Link>
        ) : null}
      </header>

      <main className="flex-1">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-30 px-3 pb-3">
        <div className="mx-auto flex max-w-md items-center justify-around rounded-2xl border border-white/70 bg-white/85 p-1.5 shadow-[0_12px_40px_-16px_rgba(15,23,42,0.45)] backdrop-blur-xl">
          {links.map(({ href, label, icon: Icon, tone }) => {
            const active =
              href === "/"
                ? pathname === "/"
                : pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                to={href}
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
                  {label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
