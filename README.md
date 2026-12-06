<img src="assets/icon.svg" width="64" height="64" alt="">

# Universal Tracker

Offline-first plan and goal tracking.

Created in [T3 Code](https://t3.codes).

## Targets

| Target | Stack | Role |
|---|---|---|
| **Desktop** (`desktop/`) | Electron · React · SQLite · TypeScript | **Product** — fully offline |
| **Web demo** (repo root) | Next.js · Dexie | Secondary browser demo |
| **Shared** (`shared/`) | Domain types + schedule/progress | Used by desktop |

## Desktop (product)

```bash
cd desktop
npm install
npm test
npm run build
npm run dev
```

- SQLite DB path: OS `userData` / `universal-tracker.sqlite` (not install/temp)
- Auto-create + migrations on first launch
- JSON backup/restore
- No login, no remote DB
- **Windows `.exe` packaging is deferred until core tests pass**

## Web demo

```bash
npm install
npm run dev    # http://localhost:3000
npm test
```

## Docs

- [Offline desktop design](docs/superpowers/specs/2026-12-06-offline-desktop-design.md)
- [Desktop core plan](docs/superpowers/plans/2026-12-06-offline-desktop-core.md)
# Universal-habit-and-goal-tracking-system
