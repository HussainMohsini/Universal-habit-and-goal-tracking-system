# Universal Plan and Goal Tracking System — Design

**Date:** 2026-12-05  
**Status:** Approved for unattended implementation (sensible defaults locked)

## Problem

Users need a flexible system to create, organize, manage, and track personal plans, goals, habits, routines, and projects — without fixed-duration challenges or rigid predefined structures.

## Locked Decisions (Assumptions)

| Decision | Choice | Rationale |
|---|---|---|
| Platform | Local-first web app (Next.js App Router) | No server/auth required for v1; works offline; portable |
| Persistence | IndexedDB via Dexie | Survives refresh; handles calendars/logs at scale better than localStorage |
| Auth / multi-user | None in v1 | Personal tracker; export/import JSON for backup/portability |
| Plan types | Free-form string + suggested presets (habit, goal, project, routine, custom) | Non-goal: no forced categories |
| End date | Optional (`null` = open-ended) | Explicit non-goal requirement |
| Schedules | `daily` \| `weekly` \| `monthly` \| `custom` (interval-N-days) | Covers stated schedule needs without cron complexity |
| Progress | Auto from activity occurrence statuses | Measurable without manual percent entry |
| Hosting | Static/client SPA-style Next.js export-friendly | Deployable anywhere |

## Approaches Considered

### A. Local-first SPA (Dexie) — **Recommended**
Client-only Next.js app; all data in IndexedDB; optional JSON export/import.

- Pros: Zero backend, offline, fast iteration, matches personal-use scope
- Cons: No cross-device sync without export/import

### B. Next.js + SQLite (server)
API routes + better-sqlite3 / Prisma.

- Pros: Classic CRUD, easier multi-device later
- Cons: Needs always-on server; overkill for single-user local use

### C. Full SaaS (auth + Postgres)
Clerk/NextAuth + Postgres.

- Pros: Real multi-user product
- Cons: Out of scope; auth/billing not requested

**Choice:** Approach A.

## Domain Model

```
Plan
  id, title, description?, type, status (active|paused|archived)
  startDate (ISO date), endDate? (ISO date | null)
  schedule: Schedule
  color (hex), createdAt, updatedAt

Schedule
  kind: daily | weekly | monthly | custom
  daysOfWeek?: number[]   // 0=Sun..6=Sat when weekly
  dayOfMonth?: number     // 1-31 when monthly
  intervalDays?: number   // N when custom (every N days from startDate)

Task
  id, planId, title, description?, active (bool)
  order, createdAt

ActivityLog (occurrence)
  id, planId, taskId, date (YYYY-MM-DD)
  status: pending | completed | skipped | overdue
  note?, completedAt?, updatedAt

Milestone
  id, planId, title, targetDate?, targetValue?, currentValue?
  unit?, completed (bool), createdAt
```

### Occurrence generation

For a plan’s active window and each active task, generate expected dates from `schedule` between `startDate` and `min(today, endDate|∞)`. Persist logs lazily: on first view/mutation for a date range, ensure rows exist. Paused plans do not advance overdue; archived plans are read-only.

### Progress

```
progress = completed / max(1, completed + pending + skipped + overdue)
```

Scoped to occurrences with `date <= today` (and `date >= startDate`). Future pending slots are excluded from the denominator.

### Lifecycle

- Create → `active`
- Pause / Resume toggles `paused` ↔ `active`
- Archive → `archived` (data retained)
- Delete → hard-delete plan + tasks + logs + milestones
- Edit anytime except while archived (unarchive via resume-to-active or explicit restore to active)

## UI Structure

1. **Home (`/`)** — list of plans (filter: active / paused / archived / all), progress rings, CTA to create
2. **Today (`/today`)** — due/overdue activities across active plans; complete / skip / note
3. **Calendar (`/calendar`)** — month grid of occurrences; click day → list
4. **Plan detail (`/plans/[id]`)** — overview, tasks, milestones, timeline, stats, edit/pause/archive/delete
5. **Create / Edit (`/plans/new`, `/plans/[id]/edit`)** — form: title, type, dates, schedule, color
6. **Settings strip** — export / import JSON on home or settings page

### Visual direction

Brand teal `#0d9488` from existing icon. Dark slate surfaces with warm off-white text is avoided as default “AI dark”; prefer light atmospheric background (soft teal → sand gradient wash), Fraunces + Source Sans 3, restrained motion (list enter, progress fill). Dashboard layout is intentional for the app shell.

## Data Flow

```
UI components
  → hooks (usePlans, useToday, useCalendar)
    → services (planService, occurrenceService, progressService)
      → Dexie db (plans, tasks, activityLogs, milestones)
```

Occurrence service owns schedule math and overdue reconciliation (`pending` + `date < today` → `overdue` when plan is active).

## Error Handling

- Form validation: required title, startDate; endDate ≥ startDate if set; schedule fields consistent with kind
- Import: validate schema version; reject on mismatch with clear toast
- Dexie failures: surface non-blocking error banner; no silent data loss

## Testing

- Unit: schedule date generation, progress math, overdue transition
- Component/integration optional for v1; prioritize pure domain tests with Vitest

## Out of Scope (v1)

- Auth, cloud sync, sharing, reminders/push, mobile native apps, AI coaching

## Success Criteria Mapping

| Criterion | How |
|---|---|
| Multiple independent plans | Dexie `plans` table; home list |
| Customize each plan | Edit form: type, dates, schedule, tasks, milestones |
| Track activities | ActivityLog + Today/Calendar/Detail |
| Accurate progress | Shared `progressService` |
| Pause / resume | Status transitions |
| Historical data preserved | Archive retains rows; pause freezes overdue |
| Varied schedules / durations | Schedule union + nullable endDate |

## File Map (target)

```
app/                     # Next.js routes & layouts
components/              # UI
lib/db.ts                # Dexie schema
lib/types.ts             # Domain types
lib/schedule.ts          # Occurrence date math
lib/progress.ts          # Progress calculation
lib/services/*.ts        # CRUD + reconciliation
hooks/*.ts               # React data hooks
```
