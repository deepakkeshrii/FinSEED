import type { MarketFundamentalsContent } from "./types.js";

const ILLUSTRATIVE_NOTE =
  "Illustrative data for learning — approximate figures, not a live or current quote. Always check an official source (exchange or company filing) before relying on a number.";

/**
 * A small, hand-picked set of well-known NSE large/mid-cap companies, for teaching purposes only.
 * Figures are rough, order-of-magnitude approximations — they exist so Level 3+ lessons and the
 * Explorer can reference real company names with plausible numbers, never to be read as current
 * market data. See ARCHITECTURE.md §5 and `types.ts`'s `MarketFundamentalsContent` doc comment.
 */
export const marketFundamentals: MarketFundamentalsContent[] = [
  { symbol: "RELIANCE", exchange: "NSE", name: "Reliance Industries Ltd", sector: "Energy & Conglomerate", marketCapBucket: "large", peRatio: 24, eps: 102, dividendYield: 0.4, note: ILLUSTRATIVE_NOTE },
  { symbol: "TCS", exchange: "NSE", name: "Tata Consultancy Services Ltd", sector: "Information Technology", marketCapBucket: "large", peRatio: 28, eps: 134, dividendYield: 1.6, note: ILLUSTRATIVE_NOTE },
  { symbol: "INFY", exchange: "NSE", name: "Infosys Ltd", sector: "Information Technology", marketCapBucket: "large", peRatio: 24, eps: 63, dividendYield: 2.2, note: ILLUSTRATIVE_NOTE },
  { symbol: "HDFCBANK", exchange: "NSE", name: "HDFC Bank Ltd", sector: "Banking & Financial Services", marketCapBucket: "large", peRatio: 19, eps: 88, dividendYield: 1.1, note: ILLUSTRATIVE_NOTE },
  { symbol: "ICICIBANK", exchange: "NSE", name: "ICICI Bank Ltd", sector: "Banking & Financial Services", marketCapBucket: "large", peRatio: 18, eps: 66, dividendYield: 0.8, note: ILLUSTRATIVE_NOTE },
  { symbol: "HINDUNILVR", exchange: "NSE", name: "Hindustan Unilever Ltd", sector: "FMCG", marketCapBucket: "large", peRatio: 52, eps: 44, dividendYield: 1.8, note: ILLUSTRATIVE_NOTE },
  { symbol: "ITC", exchange: "NSE", name: "ITC Ltd", sector: "FMCG", marketCapBucket: "large", peRatio: 23, eps: 15, dividendYield: 3.2, note: ILLUSTRATIVE_NOTE },
  { symbol: "BHARTIARTL", exchange: "NSE", name: "Bharti Airtel Ltd", sector: "Telecommunications", marketCapBucket: "large", peRatio: 38, eps: 34, dividendYield: 0.5, note: ILLUSTRATIVE_NOTE },
  { symbol: "SBIN", exchange: "NSE", name: "State Bank of India", sector: "Banking & Financial Services", marketCapBucket: "large", peRatio: 10, eps: 72, dividendYield: 1.9, note: ILLUSTRATIVE_NOTE },
  { symbol: "LT", exchange: "NSE", name: "Larsen & Toubro Ltd", sector: "Infrastructure & Engineering", marketCapBucket: "large", peRatio: 32, eps: 106, dividendYield: 0.9, note: ILLUSTRATIVE_NOTE },
  { symbol: "KOTAKBANK", exchange: "NSE", name: "Kotak Mahindra Bank Ltd", sector: "Banking & Financial Services", marketCapBucket: "large", peRatio: 20, eps: 90, dividendYield: 0.1, note: ILLUSTRATIVE_NOTE },
  { symbol: "AXISBANK", exchange: "NSE", name: "Axis Bank Ltd", sector: "Banking & Financial Services", marketCapBucket: "large", peRatio: 13, eps: 82, dividendYield: 0.1, note: ILLUSTRATIVE_NOTE },
  { symbol: "MARUTI", exchange: "NSE", name: "Maruti Suzuki India Ltd", sector: "Automobile", marketCapBucket: "large", peRatio: 27, eps: 440, dividendYield: 1.0, note: ILLUSTRATIVE_NOTE },
  { symbol: "SUNPHARMA", exchange: "NSE", name: "Sun Pharmaceutical Industries Ltd", sector: "Pharmaceuticals", marketCapBucket: "large", peRatio: 36, eps: 45, dividendYield: 0.8, note: ILLUSTRATIVE_NOTE },
  { symbol: "TITAN", exchange: "NSE", name: "Titan Company Ltd", sector: "Consumer Durables", marketCapBucket: "large", peRatio: 70, eps: 46, dividendYield: 0.4, note: ILLUSTRATIVE_NOTE },
  { symbol: "ASIANPAINT", exchange: "NSE", name: "Asian Paints Ltd", sector: "Consumer Durables", marketCapBucket: "large", peRatio: 48, eps: 48, dividendYield: 1.5, note: ILLUSTRATIVE_NOTE },
  { symbol: "BAJFINANCE", exchange: "NSE", name: "Bajaj Finance Ltd", sector: "Banking & Financial Services", marketCapBucket: "large", peRatio: 30, eps: 230, dividendYield: 0.4, note: ILLUSTRATIVE_NOTE },
  { symbol: "WIPRO", exchange: "NSE", name: "Wipro Ltd", sector: "Information Technology", marketCapBucket: "mid", peRatio: 22, eps: 12, dividendYield: 1.1, note: ILLUSTRATIVE_NOTE },
  { symbol: "DMART", exchange: "NSE", name: "Avenue Supermarts Ltd", sector: "Retail", marketCapBucket: "mid", peRatio: 90, eps: 41, dividendYield: 0, note: ILLUSTRATIVE_NOTE },
  { symbol: "ZOMATO", exchange: "NSE", name: "Eternal Ltd (Zomato)", sector: "Consumer Internet", marketCapBucket: "mid", peRatio: 110, eps: 2, dividendYield: 0, note: ILLUSTRATIVE_NOTE },
];

export function getMarketFundamentalsBySymbol(symbol: string): MarketFundamentalsContent | undefined {
  return marketFundamentals.find((entry) => entry.symbol === symbol.toUpperCase());
}
