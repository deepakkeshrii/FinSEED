import { describe, expect, it } from "vitest";
import { simulatedPrice } from "./simulated-price.js";

describe("simulatedPrice", () => {
  it("is deterministic for the same inputs", () => {
    const a = simulatedPrice({ symbol: "RELIANCE", lastClose: "2450.00", minutesIntoSession: 42 });
    const b = simulatedPrice({ symbol: "RELIANCE", lastClose: "2450.00", minutesIntoSession: 42 });
    expect(a).toBe(b);
  });

  it("differs across symbols for the same minute", () => {
    const a = simulatedPrice({ symbol: "RELIANCE", lastClose: "2450.00", minutesIntoSession: 10 });
    const b = simulatedPrice({ symbol: "TCS", lastClose: "2450.00", minutesIntoSession: 10 });
    expect(a).not.toBe(b);
  });

  it("stays within the drift band for a full simulated session", () => {
    const lastClose = "1000.00";
    for (let minute = 0; minute <= 375; minute += 15) {
      const price = Number(simulatedPrice({ symbol: "TESTCO", lastClose, minutesIntoSession: minute }));
      expect(price).toBeGreaterThanOrEqual(970);
      expect(price).toBeLessThanOrEqual(1030);
    }
  });

  it("returns exactly the last close at minute 0 plus the first minute's tiny step", () => {
    const price = Number(simulatedPrice({ symbol: "ZEROMIN", lastClose: "500.00", minutesIntoSession: 0 }));
    expect(Math.abs(price - 500)).toBeLessThan(1);
  });

  it("always returns a two-decimal money string", () => {
    const price = simulatedPrice({ symbol: "RELIANCE", lastClose: "2450.00", minutesIntoSession: 123 });
    expect(price).toMatch(/^\d+\.\d{2}$/);
  });
});
