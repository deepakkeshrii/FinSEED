import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource, In } from "typeorm";
import { Decimal } from "decimal.js";
import { applyContributionToHolding, unitHoldingUnrealizedPnl, unitHoldingValue } from "@finseed/financial-calc";
import {
  WalletContext,
  type InvestmentPortfolioSnapshot,
  type SetInvestmentAllocationsInput,
} from "@finseed/shared-types";
import { MarketDataService } from "../market-data/market-data.service.js";
import { InstrumentEntity } from "../market-data/entities/instrument.entity.js";
import { WalletService } from "../wallet/wallet.service.js";
import { InvestmentPortfolioEntity } from "./entities/investment-portfolio.entity.js";
import { InvestmentAllocationEntity } from "./entities/investment-allocation.entity.js";
import { InvestmentHoldingEntity } from "./entities/investment-holding.entity.js";
import { InvestmentContributionEntity } from "./entities/investment-contribution.entity.js";

/**
 * Longer-horizon portfolio practice (REQUIREMENTS.md §5.4) — deliberately simpler than
 * TradingSimulatorModule's order-matching engine: a user sets a target allocation (weights
 * across instruments) and "contributes" virtual money, which is split across that allocation at
 * the current reference price into fractional units. There is no sell/withdraw path in this
 * phase (see `investment-holdings.ts`); this module models building a portfolio over time, not
 * trading it.
 */
@Injectable()
export class InvestmentSimulatorService {
  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly marketData: MarketDataService,
    private readonly wallet: WalletService,
  ) {}

  async listPortfolios(userId: string): Promise<InvestmentPortfolioSnapshot[]> {
    const portfolios = await this.dataSource.manager.find(InvestmentPortfolioEntity, { where: { userId } });
    return Promise.all(portfolios.map((p) => this.toSnapshot(p)));
  }

  async createPortfolio(userId: string, name: string): Promise<InvestmentPortfolioSnapshot> {
    const portfolio = this.dataSource.manager.create(InvestmentPortfolioEntity, { userId, name });
    await this.dataSource.manager.save(portfolio);
    return this.toSnapshot(portfolio);
  }

  /** Replaces a portfolio's whole allocation set — simpler to reason about than incremental
   * add/remove, and allocations are cheap to redeclare since they carry no history of their own. */
  async setAllocations(
    userId: string,
    portfolioId: string,
    input: SetInvestmentAllocationsInput,
  ): Promise<InvestmentPortfolioSnapshot> {
    const portfolio = await this.requirePortfolio(userId, portfolioId);
    const totalWeight = input.allocations.reduce((sum, a) => sum + a.targetWeightPercent, 0);
    if (totalWeight > 100.001) {
      throw new BadRequestException(`Target weights must sum to at most 100%, got ${totalWeight}%`);
    }
    const symbols = new Set(input.allocations.map((a) => a.symbol.toUpperCase()));
    if (symbols.size !== input.allocations.length) {
      throw new BadRequestException("Duplicate symbol in allocations");
    }

    const resolved = await Promise.all(
      input.allocations.map(async (a) => ({
        instrumentId: await this.marketData.getInstrumentId(a.symbol),
        targetWeightPercent: a.targetWeightPercent,
      })),
    );

    await this.dataSource.transaction(async (manager) => {
      await manager.delete(InvestmentAllocationEntity, { portfolioId });
      await manager.insert(
        InvestmentAllocationEntity,
        resolved.map((r) => ({
          portfolioId,
          instrumentId: r.instrumentId,
          targetWeightPercent: r.targetWeightPercent.toFixed(2),
        })),
      );
    });

    return this.toSnapshot(portfolio);
  }

  /** Splits `amount` across the portfolio's allocation by weight, buying fractional units of
   * each instrument at its current reference price, debiting the investment_sim wallet in the
   * same transaction as the holding updates (same reasoning as TradingSimulatorService). */
  async contribute(userId: string, portfolioId: string, amount: number): Promise<InvestmentPortfolioSnapshot> {
    const portfolio = await this.requirePortfolio(userId, portfolioId);
    const allocations = await this.dataSource.manager.findBy(InvestmentAllocationEntity, { portfolioId });
    if (allocations.length === 0) {
      throw new BadRequestException("Set a target allocation for this portfolio before contributing");
    }

    const prices = await Promise.all(
      allocations.map(async (a) => {
        const instrument = await this.dataSource.manager.findOneByOrFail(InstrumentEntity, { id: a.instrumentId });
        const reference = await this.marketData.getReferencePrice(instrument.symbol);
        return { allocation: a, price: reference.price };
      }),
    );

    const totalAmount = new Decimal(amount);
    await this.dataSource.transaction(async (manager) => {
      await this.wallet.debitWithManager(manager, userId, WalletContext.INVESTMENT_SIM, totalAmount.toFixed(2), {
        refType: "investment_contribution",
        refId: portfolioId,
      });
      await manager.insert(InvestmentContributionEntity, { portfolioId, amount: totalAmount.toFixed(2) });

      for (const { allocation, price } of prices) {
        const amountForInstrument = totalAmount.times(allocation.targetWeightPercent).dividedBy(100).toFixed(2);
        const existing = await manager.findOneBy(InvestmentHoldingEntity, {
          portfolioId,
          instrumentId: allocation.instrumentId,
        });
        const updated = applyContributionToHolding(
          existing ? { units: existing.units, avgCost: existing.avgCost } : null,
          amountForInstrument,
          price,
        );
        await manager.upsert(
          InvestmentHoldingEntity,
          { portfolioId, instrumentId: allocation.instrumentId, units: updated.units, avgCost: updated.avgCost },
          ["portfolioId", "instrumentId"],
        );
      }
    });

    return this.toSnapshot(portfolio);
  }

  private async requirePortfolio(userId: string, portfolioId: string): Promise<InvestmentPortfolioEntity> {
    const portfolio = await this.dataSource.manager.findOneBy(InvestmentPortfolioEntity, { id: portfolioId, userId });
    if (!portfolio) {
      throw new NotFoundException(`Unknown portfolio "${portfolioId}"`);
    }
    return portfolio;
  }

  /** Read-only check for ChallengesModule's "build a diversified virtual portfolio" challenge —
   * counts distinct instruments allocated across any of the user's portfolios. */
  async hasDiversifiedPortfolio(userId: string, minDistinctInstruments: number): Promise<boolean> {
    const portfolios = await this.dataSource.manager.findBy(InvestmentPortfolioEntity, { userId });
    if (portfolios.length === 0) return false;
    const allocations = await this.dataSource.manager.findBy(InvestmentAllocationEntity, {
      portfolioId: In(portfolios.map((p) => p.id)),
    });
    const distinctInstruments = new Set(allocations.map((a) => a.instrumentId));
    return distinctInstruments.size >= minDistinctInstruments;
  }

  private async toSnapshot(portfolio: InvestmentPortfolioEntity): Promise<InvestmentPortfolioSnapshot> {
    const [allocations, holdings] = await Promise.all([
      this.dataSource.manager.findBy(InvestmentAllocationEntity, { portfolioId: portfolio.id }),
      this.dataSource.manager.findBy(InvestmentHoldingEntity, { portfolioId: portfolio.id }),
    ]);
    const instrumentIds = new Set([...allocations.map((a) => a.instrumentId), ...holdings.map((h) => h.instrumentId)]);
    const instruments = instrumentIds.size
      ? await this.dataSource.manager.findBy(InstrumentEntity, { id: In([...instrumentIds]) })
      : [];
    const instrumentById = new Map(instruments.map((i) => [i.id, i]));

    const holdingSnapshots = await Promise.all(
      holdings.map(async (holding) => {
        const instrument = instrumentById.get(holding.instrumentId);
        let currentPrice: string | null = null;
        let currentProvenance: InvestmentPortfolioSnapshot["holdings"][number]["currentProvenance"] = null;
        if (instrument) {
          try {
            const reference = await this.marketData.getReferencePrice(instrument.symbol);
            currentPrice = reference.price;
            currentProvenance = reference.provenance;
          } catch {
            // No price history yet for this instrument — leave current price/value null.
          }
        }
        return {
          symbol: instrument?.symbol ?? "UNKNOWN",
          name: instrument?.name ?? "Unknown instrument",
          units: holding.units,
          avgCost: holding.avgCost,
          currentPrice,
          currentProvenance,
          currentValue: currentPrice ? unitHoldingValue({ units: holding.units, avgCost: holding.avgCost }, currentPrice) : null,
          unrealizedPnl: currentPrice
            ? unitHoldingUnrealizedPnl({ units: holding.units, avgCost: holding.avgCost }, currentPrice)
            : null,
        };
      }),
    );

    return {
      id: portfolio.id,
      name: portfolio.name,
      createdAt: portfolio.createdAt.toISOString(),
      allocations: allocations.map((a) => {
        const instrument = instrumentById.get(a.instrumentId);
        return {
          symbol: instrument?.symbol ?? "UNKNOWN",
          name: instrument?.name ?? "Unknown instrument",
          targetWeightPercent: Number(a.targetWeightPercent),
        };
      }),
      holdings: holdingSnapshots,
    };
  }
}
