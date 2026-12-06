# Universal Tracker Desktop (product)

Offline Electron + React + SQLite app. Data lives in the OS application data directory (`userData/universal-tracker.sqlite`), never in install/temp folders.

## Develop

```bash
cd desktop
npm install
npm test          # SQLite core tests
npm run build     # renderer + electron main/preload
npm run dev       # Vite + Electron
```

## Packaging

Windows `.exe` installer is **deferred** until the core is verified (`npm test` + `npm run build` + manual smoke). Do not ship electron-builder yet.

## Web demo

The Next.js + Dexie app at the repo root remains a secondary browser demo (`npm run dev` from root).
