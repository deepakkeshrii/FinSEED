import { z } from "zod";
import type { DataProvenance } from "./data-provenance.js";

export const OrderSide = {
  BUY: "buy",
  SELL: "sell",
} as const;
export type OrderSide = (typeof OrderSide)[keyof typeof OrderSide];

export const OrderType = {
  MARKET: "market",
  LIMIT: "limit",
} as const;
export type OrderType = (typeof OrderType)[keyof typeof OrderType];

export const OrderStatus = {
  OPEN: "open",
  FILLED: "filled",
  CANCELLED: "cancelled",
  REJECTED: "rejected",
} as const;
export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];

/** A limit order must carry a limit price; a market order must not (it fills at the current reference price). */
export const placeOrderSchema = z
  .object({
    symbol: z.string().trim().min(1).max(32),
    side: z.enum([OrderSide.BUY, OrderSide.SELL]),
    orderType: z.enum([OrderType.MARKET, OrderType.LIMIT]),
    quantity: z.number().int().positive(),
    limitPrice: z.string().regex(/^\d+(\.\d{1,2})?$/).optional(),
  })
  .superRefine((value, ctx) => {
    if (value.orderType === OrderType.LIMIT && !value.limitPrice) {
      ctx.addIssue({ code: "custom", message: "limitPrice is required for a limit order", path: ["limitPrice"] });
    }
    if (value.orderType === OrderType.MARKET && value.limitPrice) {
      ctx.addIssue({ code: "custom", message: "limitPrice is not allowed for a market order", path: ["limitPrice"] });
    }
  });
export type PlaceOrderInput = z.infer<typeof placeOrderSchema>;

export interface OrderSnapshot {
  id: string;
  symbol: string;
  side: OrderSide;
  orderType: OrderType;
  quantity: number;
  limitPrice: string | null;
  status: OrderStatus;
  createdAt: string;
  filledAt: string | null;
}

export interface TradeSnapshot {
  id: string;
  orderId: string;
  symbol: string;
  side: OrderSide;
  quantity: number;
  price: string;
  provenance: DataProvenance;
  /** Only set for a sell: realized gain/loss against the holding's average cost at the time of sale. */
  realizedPnl: string | null;
  executedAt: string;
}

export interface HoldingSnapshot {
  symbol: string;
  name: string;
  quantity: number;
  avgPrice: string;
  currentPrice: string | null;
  currentProvenance: DataProvenance | null;
  unrealizedPnl: string | null;
}

export const createWatchlistSchema = z.object({
  name: z.string().trim().min(1).max(64),
});
export type CreateWatchlistInput = z.infer<typeof createWatchlistSchema>;

export const addWatchlistItemSchema = z.object({
  symbol: z.string().trim().min(1).max(32),
});
export type AddWatchlistItemInput = z.infer<typeof addWatchlistItemSchema>;

export interface WatchlistItemSnapshot {
  symbol: string;
  name: string;
  sector: string;
}

export interface WatchlistSnapshot {
  id: string;
  name: string;
  items: WatchlistItemSnapshot[];
}

/** Realtime WebSocket payloads pushed by RealtimeGateway — never claim LIVE (ARCHITECTURE.md §7). */
export interface PriceTickEvent {
  symbol: string;
  price: string;
  provenance: DataProvenance;
  asOf: string;
}

export interface OrderFillEvent {
  orderId: string;
  symbol: string;
  side: OrderSide;
  quantity: number;
  price: string;
  provenance: DataProvenance;
  executedAt: string;
}
