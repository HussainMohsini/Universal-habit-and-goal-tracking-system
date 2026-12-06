import type { TrackerApi } from "../../electron/preload";

export function api(): TrackerApi {
  if (typeof window === "undefined" || !window.trackerApi) {
    throw new Error("trackerApi is only available inside the Electron renderer");
  }
  return window.trackerApi;
}
