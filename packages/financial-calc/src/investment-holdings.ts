import { Decimal } from "decimal.js";

/**
 * Fractional-unit holdings math for the Investment Simulator — deliberately separate from
 * `holdings.ts` (the Trading Practice Simulator's whole-share math), because a contribution here
 * buys fractional units of a notional allocation, not whole shares, and quantities need Decimal
 * precision throughout rather than a plain JS `number`. There is no sell/withdraw path in this
 * phase — the Investment Simulator models contributing and holding, not trading (REQUIREMENTS.md
 * §5.4's "longer-horizon practice" framing); withdrawal support is a possible later refinement.
 */

export interface UnitHolding {
  units: string;
  avgCost: string;
}

/** Folds a contribution (money invested at a reference price) into an existing holding, via
 * weighted-average cost, the same principle as `applyBuyToHolding` but for fractional units. */
export function applyContributionToHolding(current: UnitHolding | null, amountInvested: string, price: string): UnitHolding {
  const unitsBought = new Decimal(amountInvested).dividedBy(price);
  if (!current) {
    return { units: unitsBought.toFixed(8), avgCost: new Decimal(price).toFixed(2) };
  }
  const existingCost = new Decimal(current.avgCost).times(current.units);
  const addedCost = new Decimal(amountInvested);
  const totalUnits = new Decimal(current.units).plus(unitsBought);
  const newAvgCost = existingCost.plus(addedCost).dividedBy(totalUnits);
  return { units: totalUnits.toFixed(8), avgCost: newAvgCost.toFixed(2) };
}

export function unitHoldingValue(holding: UnitHolding, currentPrice: string): string {
  return new Decimal(holding.units).times(currentPrice).toFixed(2);
}

export function unitHoldingUnrealizedPnl(holding: UnitHolding, currentPrice: string): string {
  return new Decimal(currentPrice).minus(holding.avgCost).times(holding.units).toFixed(2);
}
