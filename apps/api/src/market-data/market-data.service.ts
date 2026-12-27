import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource, ILike } from "typeorm";
import { simulatedPrice } from "@finseed/financial-calc";
import {
  DataProvenance,
  type Exchange,
  type FundamentalsSnapshot,
  type InstrumentDetail,
  type InstrumentSummary,
  type PriceBar,
  type SimulatedPricePoint,
} from "@finseed/shared-types";
import { InstrumentEntity } from "./entities/instrument.entity.js";
import { InstrumentPriceHistoryEntity } from "./entities/instrument-price-history.entity.js";
import { InstrumentFundamentalsSnapshotEntity } from "./entities/instrument-fundamentals-snapshot.entity.js";
import { minutesIntoSimulatedSession } from "./market-hours.js";

export interface InstrumentSearchFilters {
  q?: string;
  sector?: string;
  exchange?: Exchange;
}

@Injectable()
export class MarketDataService {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  async search(filters: InstrumentSearchFilters): Promise<InstrumentSummary[]> {
    const where: Record<string, unknown> = {};
    if (filters.exchange) where.exchange = filters.exchange;
    if (filters.sector) where.sector = filters.sector;

    const instruments = await this.dataSource.manager.find(InstrumentEntity, {
      where: filters.q
        ? [
            { ...where, symbol: ILike(`%${filters.q}%`) },
            { ...where, name: ILike(`%${filters.q}%`) },
          ]
        : where,
      order: { symbol: "ASC" },
      take: 50,
    });

    return instruments.map((instrument) => MarketDataService.toSummary(instrument));
  }

  async getDetail(symbol: string): Promise<InstrumentDetail> {
    const instrument = await this.requireInstrument(symbol);

    const latestFundamentals = await this.dataSource.manager.findOne(InstrumentFundamentalsSnapshotEntity, {
      where: { instrumentId: instrument.id },
      order: { asOf: "DESC" },
    });

    return {
      ...MarketDataService.toSummary(instrument),
      isin: instrument.isin,
      latestFundamentals: latestFundamentals ? MarketDataService.toFundamentalsSnapshot(latestFundamentals) : null,
    };
  }

  async getHistory(symbol: string, from?: string, to?: string): Promise<PriceBar[]> {
    const instrument = await this.requireInstrument(symbol);

    const query = this.dataSource.manager
      .createQueryBuilder(InstrumentPriceHistoryEntity, "bar")
      .where("bar.instrumentId = :instrumentId", { instrumentId: instrument.id })
      .orderBy("bar.date", "ASC");
    if (from) query.andWhere("bar.date >= :from", { from });
    if (to) query.andWhere("bar.date <= :to", { to });

    const bars = await query.getMany();
    return bars.map((bar) => ({
      date: bar.date,
      open: bar.open,
      high: bar.high,
      low: bar.low,
      close: bar.close,
      volume: bar.volume,
      provenance: DataProvenance.HISTORICAL,
    }));
  }

  /**
   * Returns the simulated "ticking" price during simulated market hours, or null outside them
   * (ARCHITECTURE.md §5) — callers should fall back to showing the last historical close,
   * labeled HISTORICAL, when this returns null, rather than inventing an off-hours tick.
   */
  async getSimulatedPrice(symbol: string, asOf: Date = new Date()): Promise<SimulatedPricePoint | null> {
    const instrument = await this.requireInstrument(symbol);
    const minutesIntoSession = minutesIntoSimulatedSession(asOf);
    if (minutesIntoSession === null) return null;

    const latestBar = await this.dataSource.manager.findOne(InstrumentPriceHistoryEntity, {
      where: { instrumentId: instrument.id },
      order: { date: "DESC" },
    });
    if (!latestBar) return null;

    const price = simulatedPrice({ symbol: instrument.symbol, lastClose: latestBar.close, minutesIntoSession });
    return {
      asOf: asOf.toISOString(),
      price,
      basedOnCloseDate: latestBar.date,
      provenance: DataProvenance.SIMULATED,
    };
  }

  /**
   * The single price TradingSimulatorModule executes orders and values holdings against: the
   * simulated tick during simulated market hours, otherwise the last official historical close.
   * Never returns null — unlike `getSimulatedPrice`, a trade or a holding's valuation needs a
   * price unconditionally, and "last close" is always a legitimate fallback.
   */
  async getReferencePrice(
    symbol: string,
    asOf: Date = new Date(),
  ): Promise<{ instrumentId: string; symbol: string; name: string; price: string; provenance: DataProvenance }> {
    const instrument = await this.requireInstrument(symbol);
    const simulated = await this.getSimulatedPrice(symbol, asOf);
    if (simulated) {
      return {
        instrumentId: instrument.id,
        symbol: instrument.symbol,
        name: instrument.name,
        price: simulated.price,
        provenance: DataProvenance.SIMULATED,
      };
    }

    const latestBar = await this.dataSource.manager.findOne(InstrumentPriceHistoryEntity, {
      where: { instrumentId: instrument.id },
      order: { date: "DESC" },
    });
    if (!latestBar) {
      throw new NotFoundException(`No price history yet for "${symbol}" — run the bhavcopy ingestion job first`);
    }
    return {
      instrumentId: instrument.id,
      symbol: instrument.symbol,
      name: instrument.name,
      price: latestBar.close,
      provenance: DataProvenance.HISTORICAL,
    };
  }

  /** For modules (TradingSimulatorModule) that only need to resolve a symbol to its instrument id — no price history required, unlike `getReferencePrice`. */
  async getInstrumentId(symbol: string): Promise<string> {
    const instrument = await this.requireInstrument(symbol);
    return instrument.id;
  }

  private async requireInstrument(symbol: string): Promise<InstrumentEntity> {
    const instrument = await this.dataSource.manager.findOne(InstrumentEntity, {
      where: { symbol: symbol.toUpperCase() },
    });
    if (!instrument) {
      throw new NotFoundException(`No instrument with symbol "${symbol}"`);
    }
    return instrument;
  }

  private static toSummary(instrument: InstrumentEntity): InstrumentSummary {
    return {
      symbol: instrument.symbol,
      exchange: instrument.exchange,
      name: instrument.name,
      sector: instrument.sector,
      marketCapBucket: instrument.marketCapBucket,
    };
  }

  private static toFundamentalsSnapshot(snapshot: InstrumentFundamentalsSnapshotEntity): FundamentalsSnapshot {
    return {
      asOf: snapshot.asOf,
      peRatio: snapshot.peRatio,
      eps: snapshot.eps,
      dividendYield: snapshot.dividendYield,
      note: snapshot.note,
    };
  }
}
