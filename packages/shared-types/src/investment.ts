import { z } from "zod";
import type { DataProvenance } from "./data-provenance.js";

/** The mandatory disclaimer every projection/scenario response carries (REQUIREMENTS.md §5.4) —
 * a structural field, not just UI copy, so no response can omit it. */
export const PROJECTION_DISCLAIMER =
  "This is a simulated educational scenario, not a prediction or guarantee of future returns.";

export const createInvestmentPortfolioSchema = z.object({
  name: z.string().trim().min(1).max(200),
});
export type CreateInvestmentPortfolioInput = z.infer<typeof createInvestmentPortfolioSchema>;

export const setInvestmentAllocationsSchema = z.object({
  allocations: z
    .array(
      z.object({
        symbol: z.string().trim().min(1),
        targetWeightPercent: z.number().min(0.01).max(100),
      }),
    )
    .min(1),
});
export type SetInvestmentAllocationsInput = z.infer<typeof setInvestmentAllocationsSchema>;

export const contributeToPortfolioSchema = z.object({
  amount: z.number().positive(),
});
export type ContributeToPortfolioInput = z.infer<typeof contributeToPortfolioSchema>;

export interface InvestmentAllocationSnapshot {
  symbol: string;
  name: string;
  targetWeightPercent: number;
}

export interface InvestmentHoldingSnapshot {
  symbol: string;
  name: string;
  units: string;
  avgCost: string;
  currentPrice: string | null;
  currentProvenance: DataProvenance | null;
  currentValue: string | null;
  unrealizedPnl: string | null;
}

export interface InvestmentPortfolioSnapshot {
  id: string;
  name: string;
  createdAt: string;
  allocations: InvestmentAllocationSnapshot[];
  holdings: InvestmentHoldingSnapshot[];
}

export interface InvestmentContributionSnapshot {
  id: string;
  portfolioId: string;
  amount: string;
  contributedAt: string;
}

export const compoundingProjectionRequestSchema = z.object({
  principal: z.number().min(0),
  monthlyContribution: z.number().min(0),
  annualRatePercent: z.number().min(-50).max(50),
  years: z.number().int().min(1).max(50),
});
export type CompoundingProjectionRequest = z.infer<typeof compoundingProjectionRequestSchema>;

export interface CompoundingProjectionResponse {
  points: { year: number; cumulativeContributions: string; portfolioValue: string }[];
  disclaimer: string;
}

export const dividendProjectionRequestSchema = z.object({
  principal: z.number().min(0),
  annualDividendYieldPercent: z.number().min(0).max(20),
  years: z.number().int().min(1).max(50),
  reinvest: z.boolean(),
});
export type DividendProjectionRequest = z.infer<typeof dividendProjectionRequestSchema>;

export interface DividendProjectionResponse {
  points: { year: number; portfolioValue: string; cumulativeDividendsReceived: string }[];
  disclaimer: string;
}

export const downturnStressRequestSchema = z.object({
  currentValue: z.number().min(0),
  drawdownPercent: z.number().min(0).max(99.99),
});
export type DownturnStressRequest = z.infer<typeof downturnStressRequestSchema>;

export interface DownturnStressResponse {
  valueBeforeDrawdown: string;
  valueAfterDrawdown: string;
  lossAmount: string;
  gainNeededToRecoverPercent: string;
  disclaimer: string;
}
