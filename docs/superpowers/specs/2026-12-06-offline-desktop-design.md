# Offline Desktop Architecture — Design

**Date:** 2026-12-06  
**Status:** Approved (option B — desktop product + web demo)

## Goals

Ship Universal Tracker as a fully offline Windows-ready Electron app with SQLite local storage, while keeping the existing Next.js + Dexie web app as a secondary demo.

## Non-Goals (this phase)

- Windows installer / electron-builder packaging (deferred until core is tested)
- Cloud sync, auth, remote APIs

## Architecture

```
shared/          Domain types + schedule/progress/dates (used by desktop; web can adopt)
desktop/         Electron product
  electron/      Main, preload, SQLite, migrations, IPC
  src/           Vite + React renderer (ported UI)
app/ …           Existing Next.js web demo (Dexie) — unchanged as demo target
```

### Data

- Engine: `better-sqlite3`
- Path: `app.getPath('userData')/universal-tracker.sqlite` (never temp/install dir)
- Auto-create + migrate on launch (`schema_migrations` table)
- Backup/restore: JSON export/import via IPC (same payload shape as web) + optional raw DB copy later

### IPC

Renderer talks only through `window.trackerApi` (preload contextBridge). No Node in renderer. No network for core features.

### Offline

`webPreferences`: no remote content required. App loads local Vite build / localhost only in dev.

## Testing gate before packaging

1. Shared domain unit tests
2. SQLite repository tests against temp DB file
3. `desktop` typecheck + Vite build
4. Electron main can open DB in userData (or override path for CI)

Only after those pass: Windows `.exe` packaging (separate task).
