import { describe, expect, it } from "vitest";
import { isOrderMarketable } from "./order-matching.js";

describe("isOrderMarketable", () => {
  it("fills a buy limit once the reference price has fallen to the limit", () => {
    expect(isOrderMarketable("buy", "100.00", "100.00")).toBe(true);
    expect(isOrderMarketable("buy", "100.00", "99.00")).toBe(true);
  });

  it("does not fill a buy limit while the reference price is above the limit", () => {
    expect(isOrderMarketable("buy", "100.00", "100.01")).toBe(false);
  });

  it("fills a sell limit once the reference price has risen to the limit", () => {
    expect(isOrderMarketable("sell", "100.00", "100.00")).toBe(true);
    expect(isOrderMarketable("sell", "100.00", "101.00")).toBe(true);
  });

  it("does not fill a sell limit while the reference price is below the limit", () => {
    expect(isOrderMarketable("sell", "100.00", "99.99")).toBe(false);
  });
});
