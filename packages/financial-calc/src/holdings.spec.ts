import { describe, expect, it } from "vitest";
import { applyBuyToHolding, applySellToHolding, InsufficientHoldingError, unrealizedPnl } from "./holdings.js";

describe("applyBuyToHolding", () => {
  it("starts a new holding on the first buy", () => {
    expect(applyBuyToHolding(null, 10, "100.00")).toEqual({ quantity: 10, avgPrice: "100.00" });
  });

  it("computes a weighted average cost on a second buy", () => {
    const afterFirst = applyBuyToHolding(null, 10, "100.00");
    const afterSecond = applyBuyToHolding(afterFirst, 10, "120.00");
    expect(afterSecond).toEqual({ quantity: 20, avgPrice: "110.00" });
  });

  it("weights unevenly sized buys correctly", () => {
    const afterFirst = applyBuyToHolding(null, 1, "100.00");
    const afterSecond = applyBuyToHolding(afterFirst, 3, "200.00");
    // (1*100 + 3*200) / 4 = 175.00
    expect(afterSecond).toEqual({ quantity: 4, avgPrice: "175.00" });
  });
});

describe("applySellToHolding", () => {
  it("computes realized P/L and reduces quantity on a partial sell", () => {
    const holding = { quantity: 10, avgPrice: "100.00" };
    const result = applySellToHolding(holding, 4, "120.00");
    expect(result.realizedPnl).toBe("80.00"); // (120-100)*4
    expect(result.remaining).toEqual({ quantity: 6, avgPrice: "100.00" });
  });

  it("closes the position (remaining null) on a full sell", () => {
    const holding = { quantity: 10, avgPrice: "100.00" };
    const result = applySellToHolding(holding, 10, "90.00");
    expect(result.realizedPnl).toBe("-100.00"); // (90-100)*10
    expect(result.remaining).toBeNull();
  });

  it("throws InsufficientHoldingError when selling more than held", () => {
    const holding = { quantity: 5, avgPrice: "100.00" };
    expect(() => applySellToHolding(holding, 6, "100.00")).toThrow(InsufficientHoldingError);
  });
});

describe("unrealizedPnl", () => {
  it("is positive when the current price is above average cost", () => {
    expect(unrealizedPnl({ quantity: 10, avgPrice: "100.00" }, "110.00")).toBe("100.00");
  });

  it("is negative when the current price is below average cost", () => {
    expect(unrealizedPnl({ quantity: 10, avgPrice: "100.00" }, "90.00")).toBe("-100.00");
  });

  it("is zero at break-even", () => {
    expect(unrealizedPnl({ quantity: 10, avgPrice: "100.00" }, "100.00")).toBe("0.00");
  });
});
