import { Decimal } from "decimal.js";

/**
 * Whether a limit order would fill against the current reference price right now: a buy limit
 * fills once the reference price has fallen to (or below) the limit, a sell limit once it has
 * risen to (or above) it. Used both at order placement (an immediately-marketable limit order
 * fills on the spot) and by RealtimeGateway's tick loop (re-checking every still-open order
 * against the latest simulated price).
 */
export function isOrderMarketable(side: "buy" | "sell", limitPrice: string, referencePrice: string): boolean {
  const limit = new Decimal(limitPrice);
  const reference = new Decimal(referencePrice);
  return side === "buy" ? limit.greaterThanOrEqualTo(reference) : limit.lessThanOrEqualTo(reference);
}
