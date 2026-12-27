import { z } from "zod";
import type { DataProvenance } from "./data-provenance.js";

export const Exchange = {
  NSE: "NSE",
  BSE: "BSE",
} as const;
export type Exchange = (typeof Exchange)[keyof typeof Exchange];

export const MarketCapBucket = {
  LARGE: "large",
  MID: "mid",
  SMALL: "small",
  UNCLASSIFIED: "unclassified",
} as const;
export type MarketCapBucket = (typeof MarketCapBucket)[keyof typeof MarketCapBucket];

export interface InstrumentSummary {
  symbol: string;
  exchange: Exchange;
  name: string;
  sector: string;
  marketCapBucket: MarketCapBucket;
}

export interface FundamentalsSnapshot {
  asOf: string;
  peRatio: string | null;
  eps: string | null;
  dividendYield: string | null;
  note: string;
}

export interface InstrumentDetail extends InstrumentSummary {
  isin: string | null;
  latestFundamentals: FundamentalsSnapshot | null;
}

export interface PriceBar {
  date: string;
  open: string;
  high: string;
  low: string;
  close: string;
  volume: string;
  provenance: DataProvenance;
}

export interface SimulatedPricePoint {
  asOf: string;
  price: string;
  basedOnCloseDate: string;
  provenance: DataProvenance;
}

export const instrumentSearchSchema = z.object({
  q: z.string().trim().max(64).optional(),
  sector: z.string().trim().max(64).optional(),
  exchange: z.enum([Exchange.NSE, Exchange.BSE]).optional(),
});

export const priceHistoryQuerySchema = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export type InstrumentSearchQuery = z.infer<typeof instrumentSearchSchema>;
export type PriceHistoryQuery = z.infer<typeof priceHistoryQuerySchema>;
