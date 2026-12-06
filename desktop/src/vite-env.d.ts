/// <reference types="vite/client" />

import type { TrackerApi } from "../electron/preload";

declare global {
  interface Window {
    trackerApi: TrackerApi;
  }
}

export {};
