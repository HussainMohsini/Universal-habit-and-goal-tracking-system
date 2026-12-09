import { describe, expect, it } from "vitest";
import {
  formatDuration,
  formatElapsed,
  hasSession,
  hmsToSeconds,
  isSessionRunning,
  secondsToHms,
  sessionElapsedSeconds,
  sessionProgress,
} from "./sessions";

const base = {
  elapsedSeconds: 0,
  runningSince: null as string | null,
  targetMinutes: null as number | null,
  startedAt: null as string | null,
};

describe("isSessionRunning / hasSession", () => {
  it("detects running and started sessions", () => {
    expect(isSessionRunning(base)).toBe(false);
    expect(hasSession(base)).toBe(false);
    const running = {
      ...base,
      startedAt: "2026-12-08T10:00:00Z",
      runningSince: "2026-12-08T10:00:00Z",
    };
    expect(isSessionRunning(running)).toBe(true);
    expect(hasSession(running)).toBe(true);
    const paused = { ...running, runningSince: null };
    expect(isSessionRunning(paused)).toBe(false);
    expect(hasSession(paused)).toBe(true);
  });
});

describe("sessionElapsedSeconds", () => {
  const now = new Date("2026-12-08T12:00:30Z");

  it("returns accumulated seconds when paused/stopped", () => {
    expect(sessionElapsedSeconds({ ...base, elapsedSeconds: 90 }, now)).toBe(90);
  });

  it("adds the running segment", () => {
    const log = {
      ...base,
      elapsedSeconds: 60,
      runningSince: "2026-12-08T12:00:00Z",
    };
    expect(sessionElapsedSeconds(log, now)).toBe(90);
  });

  it("clamps negative running segments (clock skew)", () => {
    const log = { ...base, runningSince: "2026-12-08T13:00:00Z" };
    expect(sessionElapsedSeconds(log, now)).toBe(0);
  });
});

describe("sessionProgress", () => {
  const now = new Date("2026-12-08T12:10:00Z");

  it("is null without a target", () => {
    expect(sessionProgress({ ...base, elapsedSeconds: 300 }, now)).toBeNull();
  });

  it("computes percent vs target", () => {
    const log = { ...base, elapsedSeconds: 300, targetMinutes: 20 };
    expect(sessionProgress(log, now)).toBe(25);
  });

  it("includes running segment and caps at 100", () => {
    const log = {
      ...base,
      elapsedSeconds: 0,
      runningSince: "2026-12-08T11:40:00Z", // 30.5 min running
      targetMinutes: 20,
    };
    expect(sessionProgress(log, now)).toBe(100);
  });
});

describe("formatElapsed", () => {
  it("formats under an hour as m:ss", () => {
    expect(formatElapsed(0)).toBe("0:00");
    expect(formatElapsed(65)).toBe("1:05");
    expect(formatElapsed(3599)).toBe("59:59");
  });

  it("formats an hour or more as h:mm:ss", () => {
    expect(formatElapsed(3600)).toBe("1:00:00");
    expect(formatElapsed(3725)).toBe("1:02:05");
  });
});

describe("formatDuration", () => {
  it("labels short and long durations", () => {
    expect(formatDuration(20)).toBe("<1 min");
    expect(formatDuration(1500)).toBe("25 min");
    expect(formatDuration(3600)).toBe("1 h");
    expect(formatDuration(3900)).toBe("1 h 5 min");
  });

  it("accepts custom unit labels", () => {
    const units = { hour: "ساعت", minute: "دقیقه", underMinute: "کمتر از ۱ دقیقه" };
    expect(formatDuration(20, units)).toBe("کمتر از ۱ دقیقه");
    expect(formatDuration(1500, units)).toBe("25 دقیقه");
    expect(formatDuration(3900, units)).toBe("1 ساعت 5 دقیقه");
  });
});

describe("secondsToHms / hmsToSeconds", () => {
  it("round-trips a duration", () => {
    expect(secondsToHms(3725)).toEqual({ hours: 1, minutes: 2, seconds: 5 });
    expect(hmsToSeconds(1, 2, 5)).toBe(3725);
    expect(secondsToHms(hmsToSeconds(0, 45, 30))).toEqual({
      hours: 0,
      minutes: 45,
      seconds: 30,
    });
  });

  it("clamps negatives and non-finite parts to zero", () => {
    expect(hmsToSeconds(-1, Number.NaN, 30)).toBe(30);
    expect(secondsToHms(-5)).toEqual({ hours: 0, minutes: 0, seconds: 0 });
  });
});
