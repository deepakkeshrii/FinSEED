import { describe, expect, it } from "vitest";
import { applyContributionToHolding, unitHoldingUnrealizedPnl, unitHoldingValue } from "./investment-holdings.js";

describe("applyContributionToHolding", () => {
  it("starts a new holding, buying fractional units at the reference price", () => {
    const holding = applyContributionToHolding(null, "1000", "250");
    expect(holding.units).toBe("4.00000000");
    expect(holding.avgCost).toBe("250.00");
  });

  it("computes a weighted-average cost across contributions at different prices", () => {
    const first = applyContributionToHolding(null, "1000", "100"); // 10 units @ 100
    const second = applyContributionToHolding(first, "1000", "200"); // +5 units @ 200
    // total cost 2000 / total units 15 = 133.33 avg cost
    expect(second.units).toBe("15.00000000");
    expect(second.avgCost).toBe("133.33");
  });
});

describe("unitHoldingValue / unitHoldingUnrealizedPnl", () => {
  it("values a holding at the current reference price", () => {
    const holding = applyContributionToHolding(null, "1000", "100");
    expect(unitHoldingValue(holding, "120")).toBe("1200.00");
  });

  it("computes unrealized P/L against average cost", () => {
    const holding = applyContributionToHolding(null, "1000", "100");
    expect(unitHoldingUnrealizedPnl(holding, "120")).toBe("200.00");
    expect(unitHoldingUnrealizedPnl(holding, "80")).toBe("-200.00");
  });
});
