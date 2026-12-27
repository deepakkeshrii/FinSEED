import { describe, expect, it } from "vitest";
import { compoundingProjection, dividendProjection, downturnStressScenario } from "./investment-projections.js";

describe("compoundingProjection", () => {
  it("grows a lump sum with no contributions at the stated annual rate", () => {
    const points = compoundingProjection("100000", "0", "12", 1);
    expect(points).toHaveLength(1);
    // 12%/yr compounded monthly for 12 months ≈ 1.1268 * 100000
    expect(Number(points[0]!.portfolioValue)).toBeCloseTo(112682.5, 0);
    expect(points[0]!.cumulativeContributions).toBe("100000.00");
  });

  it("tracks cumulative contributions separately from portfolio value growth", () => {
    const points = compoundingProjection("0", "5000", "0", 2);
    // 0% return: value should equal contributions exactly (24 months * 5000)
    expect(points[1]!.cumulativeContributions).toBe("120000.00");
    expect(points[1]!.portfolioValue).toBe("120000.00");
  });

  it("produces one point per year, in order", () => {
    const points = compoundingProjection("10000", "1000", "8", 5);
    expect(points.map((p) => p.year)).toEqual([1, 2, 3, 4, 5]);
  });

  it("rejects a non-positive or non-integer year count", () => {
    expect(() => compoundingProjection("1000", "0", "8", 0)).toThrow(RangeError);
    expect(() => compoundingProjection("1000", "0", "8", 1.5)).toThrow(RangeError);
  });
});

describe("dividendProjection", () => {
  it("keeps portfolio value flat when dividends are not reinvested", () => {
    const points = dividendProjection("100000", "4", 3, false);
    for (const point of points) {
      expect(point.portfolioValue).toBe("100000.00");
    }
    // 4% of 100000 = 4000/year, flat (not compounding) since not reinvested
    expect(points[2]!.cumulativeDividendsReceived).toBe("12000.00");
  });

  it("compounds portfolio value when dividends are reinvested", () => {
    const points = dividendProjection("100000", "4", 3, true);
    // Year 1: +4000 -> 104000; cumulative dividends grow faster each year as value grows
    expect(points[0]!.portfolioValue).toBe("104000.00");
    expect(Number(points[2]!.portfolioValue)).toBeGreaterThan(Number(points[2]!.cumulativeDividendsReceived) + 100000 - 1);
  });
});

describe("downturnStressScenario", () => {
  it("computes the asymmetric recovery gain needed after a drawdown", () => {
    const result = downturnStressScenario("100000", "50");
    expect(result.valueAfterDrawdown).toBe("50000.00");
    expect(result.lossAmount).toBe("50000.00");
    // The classic, counter-intuitive teaching point: a 50% loss needs a 100% gain to recover.
    expect(result.gainNeededToRecoverPercent).toBe("100.00");
  });

  it("rejects an out-of-range drawdown percentage", () => {
    expect(() => downturnStressScenario("100000", "-5")).toThrow(RangeError);
    expect(() => downturnStressScenario("100000", "100")).toThrow(RangeError);
  });
});
