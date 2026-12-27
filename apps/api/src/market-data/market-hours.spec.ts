import { describe, expect, it } from "vitest";
import { minutesIntoSimulatedSession } from "./market-hours.js";

describe("minutesIntoSimulatedSession", () => {
  it("returns null on a Saturday", () => {
    // 2026-12-19 10:00 IST is a Saturday
    const date = new Date("2026-12-19T04:30:00.000Z");
    expect(minutesIntoSimulatedSession(date)).toBeNull();
  });

  it("returns null before 9:15 IST on a weekday", () => {
    // 2026-12-18 09:00 IST (Friday) -> 03:30 UTC
    const date = new Date("2026-12-18T03:30:00.000Z");
    expect(minutesIntoSimulatedSession(date)).toBeNull();
  });

  it("returns null after 15:30 IST on a weekday", () => {
    // 2026-12-18 16:00 IST -> 10:30 UTC
    const date = new Date("2026-12-18T10:30:00.000Z");
    expect(minutesIntoSimulatedSession(date)).toBeNull();
  });

  it("returns 0 at exactly 9:15 IST", () => {
    // 2026-12-18 09:15 IST -> 03:45 UTC
    const date = new Date("2026-12-18T03:45:00.000Z");
    expect(minutesIntoSimulatedSession(date)).toBe(0);
  });

  it("returns elapsed minutes mid-session", () => {
    // 2026-12-18 12:15 IST -> 06:45 UTC = 3 hours after open = 180 minutes
    const date = new Date("2026-12-18T06:45:00.000Z");
    expect(minutesIntoSimulatedSession(date)).toBe(180);
  });
});
