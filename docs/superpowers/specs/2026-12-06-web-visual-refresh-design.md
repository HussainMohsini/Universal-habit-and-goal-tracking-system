# Web Visual Refresh + Desktop Path

**Date:** 2026-12-06  
**Status:** Approved via “continue” (recommended path)

## Phase 1 (this change) — Web polish

Upgrade the existing Next.js + Dexie app for:

- Stronger visual consistency (shared tokens, surfaces, buttons, chips)
- Colorful but coherent palette (teal brand + coral / sky / lime accents)
- Multiple motion types: page enter, staggered lists, hover lift, progress fill, nav indicator, confetti-lite on complete
- Usability: clearer empty states, sticky filter bar, denser plan status feedback

## Phase 2 (next, not packaging) — Electron + SQLite core

Replace Dexie with SQLite in `userData`, Electron main/preload IPC, port React UI. No Windows installer until core is tested.

## Phase 3 — Windows packaging

electron-builder `.exe` after Phase 2 verification.
