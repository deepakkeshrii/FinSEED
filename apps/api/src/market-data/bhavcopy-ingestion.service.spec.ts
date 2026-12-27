import { describe, expect, it, vi } from "vitest";
import { BhavcopyIngestionService } from "./bhavcopy-ingestion.service.js";
import { InstrumentEntity } from "./entities/instrument.entity.js";
import { InstrumentPriceHistoryEntity } from "./entities/instrument-price-history.entity.js";
import { InstrumentFundamentalsSnapshotEntity } from "./entities/instrument-fundamentals-snapshot.entity.js";
import type { BhavcopyRow } from "./bhavcopy-parser.js";

/** A tiny in-memory stand-in for TypeORM's EntityManager, enough for ingestRows' logic. */
function createMockManager() {
  const instruments: InstrumentEntity[] = [];
  const priceHistory: InstrumentPriceHistoryEntity[] = [];
  const fundamentals: InstrumentFundamentalsSnapshotEntity[] = [];
  let nextId = 1;

  const manager = {
    findOneBy: vi.fn(async (entity: unknown, where: Record<string, unknown>) => {
      if (entity === InstrumentEntity) {
        return (
          instruments.find((row) => row.symbol === where.symbol && row.exchange === where.exchange) ?? null
        );
      }
      throw new Error("unexpected findOneBy entity in mock");
    }),
    create: vi.fn((entity: unknown, data: Record<string, unknown>) => {
      if (entity === InstrumentEntity) return { ...data } as InstrumentEntity;
      throw new Error("unexpected create entity in mock");
    }),
    save: vi.fn(async (data: Record<string, unknown>) => {
      const row = { ...data, id: data.id ?? `instrument-${nextId++}` } as unknown as InstrumentEntity;
      instruments.push(row);
      return row;
    }),
    update: vi.fn(async (entity: unknown, id: string, data: Record<string, unknown>) => {
      if (entity === InstrumentEntity) {
        const row = instruments.find((r) => r.id === id);
        if (row) Object.assign(row, data);
        return;
      }
      throw new Error("unexpected update entity in mock");
    }),
    upsert: vi.fn(async (entity: unknown, data: Record<string, unknown>, conflictPaths: string[]) => {
      const matches = (row: Record<string, unknown>) => conflictPaths.every((key) => row[key] === data[key]);
      if (entity === InstrumentPriceHistoryEntity) {
        const existing = priceHistory.find((row) => matches(row as unknown as Record<string, unknown>));
        if (existing) Object.assign(existing, data);
        else priceHistory.push({ ...data, id: `price-${nextId++}` } as InstrumentPriceHistoryEntity);
        return;
      }
      if (entity === InstrumentFundamentalsSnapshotEntity) {
        const existing = fundamentals.find((row) => matches(row as unknown as Record<string, unknown>));
        if (existing) Object.assign(existing, data);
        else fundamentals.push({ ...data, id: `fund-${nextId++}` } as InstrumentFundamentalsSnapshotEntity);
        return;
      }
      throw new Error("unexpected upsert entity in mock");
    }),
  };

  return { manager, instruments, priceHistory, fundamentals };
}

function buildService(manager: unknown) {
  const dataSource = {
    transaction: vi.fn(async (callback: (manager: unknown) => Promise<unknown>) => callback(manager)),
  };
  return new BhavcopyIngestionService(dataSource as never);
}

const RELIANCE_ROW: BhavcopyRow = {
  symbol: "RELIANCE",
  series: "EQ",
  date: "2026-12-18",
  open: "2442.00",
  high: "2460.50",
  low: "2438.00",
  close: "2451.00",
  volume: "1234567",
  isin: "INE002A01018",
};

const UNKNOWN_ROW: BhavcopyRow = {
  symbol: "SOMEOBSCURECO",
  series: "EQ",
  date: "2026-12-18",
  open: "10.00",
  high: "10.50",
  low: "9.80",
  close: "10.20",
  volume: "500",
  isin: null,
};

describe("BhavcopyIngestionService.ingestRows", () => {
  it("creates a new instrument, enriched from curated fundamentals, on first sight", async () => {
    const { manager, instruments } = createMockManager();
    const service = buildService(manager);

    const summary = await service.ingestRows(new Date("2026-12-18T00:00:00Z"), [RELIANCE_ROW]);

    expect(summary).toMatchObject({ rowsParsed: 1, instrumentsUpserted: 1, priceRowsUpserted: 1, fundamentalsUpserted: 1 });
    expect(instruments).toHaveLength(1);
    expect(instruments[0]).toMatchObject({
      symbol: "RELIANCE",
      exchange: "NSE",
      name: "Reliance Industries Ltd",
      sector: "Energy & Conglomerate",
      marketCapBucket: "large",
    });
  });

  it("falls back to 'Unclassified' when no curated fundamentals match the symbol", async () => {
    const { manager, instruments } = createMockManager();
    const service = buildService(manager);

    const summary = await service.ingestRows(new Date("2026-12-18T00:00:00Z"), [UNKNOWN_ROW]);

    expect(summary.fundamentalsUpserted).toBe(0);
    expect(instruments[0]).toMatchObject({
      symbol: "SOMEOBSCURECO",
      sector: "Unclassified",
      marketCapBucket: "unclassified",
    });
  });

  it("is idempotent: ingesting the same row twice does not duplicate the instrument or price row", async () => {
    const { manager, instruments, priceHistory } = createMockManager();
    const service = buildService(manager);

    await service.ingestRows(new Date("2026-12-18T00:00:00Z"), [RELIANCE_ROW]);
    await service.ingestRows(new Date("2026-12-18T00:00:00Z"), [RELIANCE_ROW]);

    expect(instruments).toHaveLength(1);
    expect(priceHistory).toHaveLength(1);
    expect(priceHistory[0]).toMatchObject({ close: "2451.00", source: "historical_official" });
  });

  it("adds a new price-history row for a later date against the same instrument", async () => {
    const { manager, instruments, priceHistory } = createMockManager();
    const service = buildService(manager);

    await service.ingestRows(new Date("2026-12-18T00:00:00Z"), [RELIANCE_ROW]);
    await service.ingestRows(new Date("2026-12-19T00:00:00Z"), [{ ...RELIANCE_ROW, date: "2026-12-19", close: "2460.00" }]);

    expect(instruments).toHaveLength(1);
    expect(priceHistory).toHaveLength(2);
  });
});
