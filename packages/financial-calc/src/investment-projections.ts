import { Decimal } from "decimal.js";

/**
 * Pure, deterministic "what if" calculators for the Investment Simulator (REQUIREMENTS.md §5.4).
 * These are illustrative scenario math, never a forecast — every caller must attach the mandatory
 * disclaimer ("This is a simulated educational scenario, not a prediction or guarantee of future
 * returns") rather than relying on this module to say so, since the disclaimer belongs to the API
 * response contract, not buried in a library function's return value.
 */

export interface CompoundingProjectionPoint {
  year: number;
  cumulativeContributions: string;
  portfolioValue: string;
}

/**
 * Projects portfolio value year by year assuming a constant monthly contribution and a constant
 * annual rate of return, compounded monthly. A constant rate is never realistic — real returns
 * are uneven year to year — which is exactly why this is a scenario tool, not a prediction.
 */
export function compoundingProjection(
  principal: string,
  monthlyContribution: string,
  annualRatePercent: string,
  years: number,
): CompoundingProjectionPoint[] {
  if (years < 1 || !Number.isInteger(years)) {
    throw new RangeError(`years must be a positive integer, got ${years}`);
  }
  const monthlyRate = new Decimal(annualRatePercent).dividedBy(100).dividedBy(12);
  let value = new Decimal(principal);
  let contributed = new Decimal(principal);
  const contributionPerMonth = new Decimal(monthlyContribution);

  const points: CompoundingProjectionPoint[] = [];
  for (let year = 1; year <= years; year++) {
    for (let month = 0; month < 12; month++) {
      value = value.times(new Decimal(1).plus(monthlyRate)).plus(contributionPerMonth);
      contributed = contributed.plus(contributionPerMonth);
    }
    points.push({ year, cumulativeContributions: contributed.toFixed(2), portfolioValue: value.toFixed(2) });
  }
  return points;
}

export interface DividendProjectionPoint {
  year: number;
  portfolioValue: string;
  cumulativeDividendsReceived: string;
}

/**
 * Isolates the effect of dividend income alone — no share-price appreciation is modeled, so the
 * only growth (when reinvested) comes from dividends themselves compounding.
 */
export function dividendProjection(
  principal: string,
  annualDividendYieldPercent: string,
  years: number,
  reinvest: boolean,
): DividendProjectionPoint[] {
  if (years < 1 || !Number.isInteger(years)) {
    throw new RangeError(`years must be a positive integer, got ${years}`);
  }
  const yieldRate = new Decimal(annualDividendYieldPercent).dividedBy(100);
  const principalAmount = new Decimal(principal);
  let value = principalAmount;
  let cumulativeDividends = new Decimal(0);

  const points: DividendProjectionPoint[] = [];
  for (let year = 1; year <= years; year++) {
    const dividendThisYear = reinvest ? value.times(yieldRate) : principalAmount.times(yieldRate);
    cumulativeDividends = cumulativeDividends.plus(dividendThisYear);
    if (reinvest) {
      value = value.plus(dividendThisYear);
    }
    points.push({
      year,
      portfolioValue: value.toFixed(2),
      cumulativeDividendsReceived: cumulativeDividends.toFixed(2),
    });
  }
  return points;
}

export interface DownturnStressScenario {
  valueBeforeDrawdown: string;
  valueAfterDrawdown: string;
  lossAmount: string;
  /** The gain required, from the post-drawdown value, just to get back to the original value —
   * always larger than the drawdown itself (a 50% drawdown needs a 100% gain to recover), a
   * deliberately counter-intuitive and important teaching point. */
  gainNeededToRecoverPercent: string;
}

export function downturnStressScenario(currentValue: string, drawdownPercent: string): DownturnStressScenario {
  const drawdown = new Decimal(drawdownPercent);
  if (drawdown.lt(0) || drawdown.gte(100)) {
    throw new RangeError(`drawdownPercent must be between 0 and 100 (exclusive of 100), got ${drawdownPercent}`);
  }
  const before = new Decimal(currentValue);
  const after = before.times(new Decimal(1).minus(drawdown.dividedBy(100)));
  const loss = before.minus(after);
  const gainNeededPercent = before.dividedBy(after).minus(1).times(100);
  return {
    valueBeforeDrawdown: before.toFixed(2),
    valueAfterDrawdown: after.toFixed(2),
    lossAmount: loss.toFixed(2),
    gainNeededToRecoverPercent: gainNeededPercent.toFixed(2),
  };
}
