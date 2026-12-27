import { Decimal } from "decimal.js";

/**
 * Pure holdings math for the Trading Practice Simulator: weighted-average cost on buys,
 * realized P/L on sells, unrealized P/L for display. Kept out of TradingSimulatorService so it's
 * unit-testable without a database, same reasoning as `ledger.ts` (REQUIREMENTS.md §6). The
 * simulator never allows a short sale — selling more than is held is a caller error, not
 * something this module tries to make sense of.
 */

export class InsufficientHoldingError extends Error {
  constructor(heldQuantity: number, sellQuantity: number) {
    super(`Cannot sell ${sellQuantity} shares: only ${heldQuantity} held (short selling is not supported)`);
    this.name = "InsufficientHoldingError";
  }
}

export interface Holding {
  quantity: number;
  avgPrice: string;
}

/** Folds a buy fill into an existing holding (or starts a new one), via weighted-average cost. */
export function applyBuyToHolding(current: Holding | null, buyQuantity: number, buyPrice: string): Holding {
  if (!current) {
    return { quantity: buyQuantity, avgPrice: new Decimal(buyPrice).toFixed(2) };
  }
  const existingCost = new Decimal(current.avgPrice).times(current.quantity);
  const addedCost = new Decimal(buyPrice).times(buyQuantity);
  const totalQuantity = current.quantity + buyQuantity;
  const newAvgPrice = existingCost.plus(addedCost).dividedBy(totalQuantity);
  return { quantity: totalQuantity, avgPrice: newAvgPrice.toFixed(2) };
}

export interface SellResult {
  /** The holding after the sell, or null when the entire position was closed. */
  remaining: Holding | null;
  realizedPnl: string;
}

/** Folds a sell fill into an existing holding, computing realized P/L against its average cost. */
export function applySellToHolding(current: Holding, sellQuantity: number, sellPrice: string): SellResult {
  if (sellQuantity > current.quantity) {
    throw new InsufficientHoldingError(current.quantity, sellQuantity);
  }
  const avgPrice = new Decimal(current.avgPrice);
  const realizedPnl = new Decimal(sellPrice).minus(avgPrice).times(sellQuantity);
  const remainingQuantity = current.quantity - sellQuantity;
  return {
    remaining: remainingQuantity > 0 ? { quantity: remainingQuantity, avgPrice: current.avgPrice } : null,
    realizedPnl: realizedPnl.toFixed(2),
  };
}

/** Unrealized P/L of a holding at a given current price — purely informational, never persisted as a trade. */
export function unrealizedPnl(holding: Holding, currentPrice: string): string {
  return new Decimal(currentPrice).minus(holding.avgPrice).times(holding.quantity).toFixed(2);
}
