# Offline Desktop Core Implementation Plan

> Execute inline. Packaging is explicitly out of scope until core tests pass.

**Goal:** Electron + React + SQLite offline desktop core; keep Next.js web as demo.

**Architecture:** shared domain package; Electron main owns SQLite in userData; Vite React renderer via typed IPC.

**Tech Stack:** Electron, Vite, React 19, TypeScript, better-sqlite3, react-router-dom, Vitest

## Global Constraints

- No remote DB / APIs for core features
- DB only under userData
- Safe migrations
- No electron-builder installer in this phase

---

### Task 1: shared domain
- Create `shared/` with types, dates, schedule, progress, id + tests

### Task 2: Electron SQLite + IPC
- Create `desktop/electron` main/preload/db/migrations/repositories/ipc
- Vitest sqlite tests with temp path

### Task 3: Desktop React UI
- Vite app porting existing colorful UI; react-router; trackerApi hooks

### Task 4: Wire root scripts + README
- `npm run desktop:dev`, keep `npm run dev` for web
- Document dual targets; packaging deferred
