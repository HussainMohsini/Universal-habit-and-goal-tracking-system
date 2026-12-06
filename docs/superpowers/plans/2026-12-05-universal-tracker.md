# Universal Tracker Implementation Plan

> **For agentic workers:** Execute inline in this session (unattended). Steps use checkbox syntax for tracking.

**Goal:** Ship a local-first Next.js app where users create and track customizable plans, tasks, milestones, and activity progress with calendar/timeline views.

**Architecture:** Client-only App Router UI over Dexie (IndexedDB). Domain services own schedule math, occurrence reconciliation, and progress. No backend.

**Tech Stack:** Next.js 15, React 19, TypeScript, Tailwind CSS 4, Dexie 4, Vitest, date-fns, Lucide icons

## Global Constraints

- No fixed-duration challenges; `endDate` is optional
- Plan `type` is free-form (presets are suggestions only)
- Schedules: daily | weekly | monthly | custom (interval days)
- Persist all tracking data in IndexedDB; support JSON export/import
- Brand teal `#0d9488`; Fraunces + Source Sans 3
- Do not commit unless the user asks

---

### Task 1: Scaffold Next.js app + domain core

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `vitest.config.ts`, `app/layout.tsx`, `app/globals.css`, `app/page.tsx`
- Create: `lib/types.ts`, `lib/db.ts`, `lib/schedule.ts`, `lib/progress.ts`
- Create: `lib/schedule.test.ts`, `lib/progress.test.ts`

**Produces:**
- Types: `Plan`, `Schedule`, `Task`, `ActivityLog`, `Milestone`, `PlanStatus`, `ActivityStatus`
- `generateOccurrenceDates(schedule, startDate, from, to): string[]`
- `computeProgress(logs): { completed, pending, skipped, overdue, total, percent }`
- `reconcileStatus(log, today, planStatus): ActivityStatus`

- [ ] Scaffold Next.js + Tailwind + Vitest deps
- [ ] Implement types, Dexie schema, schedule + progress with tests
- [ ] Run `npx vitest run` — all pass

### Task 2: Services + hooks

**Files:**
- Create: `lib/services/planService.ts`, `lib/services/taskService.ts`, `lib/services/occurrenceService.ts`, `lib/services/milestoneService.ts`, `lib/services/backupService.ts`
- Create: `hooks/usePlans.ts`, `hooks/usePlan.ts`, `hooks/useToday.ts`, `hooks/useCalendar.ts`

**Produces:**
- CRUD for plans/tasks/milestones
- `ensureOccurrences(planId, from, to)` lazy generation + overdue reconcile
- `exportBackup()` / `importBackup(json)`
- Live query hooks via `dexie-react-hooks`

- [ ] Implement services and hooks
- [ ] Unit-test occurrence ensure + overdue for paused plans

### Task 3: App shell + home + create/edit

**Files:**
- Create: `components/AppShell.tsx`, `components/PlanCard.tsx`, `components/PlanForm.tsx`, `components/ProgressRing.tsx`
- Create: `app/plans/new/page.tsx`, `app/plans/[id]/edit/page.tsx`
- Modify: `app/layout.tsx`, `app/page.tsx`

- [ ] Navigation: Home, Today, Calendar
- [ ] Home lists plans with filters and progress
- [ ] Create/edit plan form with schedule fields

### Task 4: Plan detail, today, calendar, milestones

**Files:**
- Create: `app/plans/[id]/page.tsx`, `app/today/page.tsx`, `app/calendar/page.tsx`
- Create: `components/TaskList.tsx`, `components/ActivityRow.tsx`, `components/MilestoneList.tsx`, `components/Timeline.tsx`, `components/CalendarMonth.tsx`, `components/StatsBar.tsx`, `components/BackupControls.tsx`

- [ ] Plan detail: tasks, milestones, timeline, stats, pause/resume/archive/delete
- [ ] Today: complete/skip/note across active plans
- [ ] Calendar month view
- [ ] Export/import controls

### Task 5: Verify

- [ ] `npx vitest run` passes
- [ ] `npm run build` succeeds
- [ ] Manual smoke via preview if available
