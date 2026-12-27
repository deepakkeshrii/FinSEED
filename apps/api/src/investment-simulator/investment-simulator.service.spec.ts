import { describe, expect, it, vi, beforeEach } from "vitest";
import { FindOperator } from "typeorm";
import { WalletContext } from "@finseed/shared-types";
import { InvestmentSimulatorService } from "./investment-simulator.service.js";
import { InstrumentEntity } from "../market-data/entities/instrument.entity.js";

/** Same generic in-memory stand-in pattern as trading-simulator.service.spec.ts. */
function createFakeManager() {
  const tables = new Map<unknown, Record<string, unknown>[]>();
  let nextId = 1;

  function rowsFor(entity: unknown): Record<string, unknown>[] {
    if (!tables.has(entity)) tables.set(entity, []);
    return tables.get(entity)!;
  }

  function matches(row: Record<string, unknown>, where: Record<string, unknown>): boolean {
    return Object.entries(where).every(([key, value]) => {
      if (value instanceof FindOperator) {
        if (value.type === "in") return (value.value as unknown[]).includes(row[key]);
        throw new Error(`fake manager does not support FindOperator type "${value.type}"`);
      }
      return row[key] === value;
    });
  }

  const manager = {
    create: vi.fn((entity: unknown, data: Record<string, unknown>) => ({
      __entity: entity,
      createdAt: new Date(),
      id: `row-${nextId++}`,
      ...data,
    })),
    save: vi.fn(async (data: Record<string, unknown> & { __entity?: unknown }) => {
      const entity = data.__entity;
      const { __entity, ...plain } = data;
      const rows = rowsFor(entity);
      const existing = plain.id ? rows.find((r) => r.id === plain.id) : undefined;
      if (existing) {
        Object.assign(existing, plain);
        return existing;
      }
      rows.push(plain);
      return plain;
    }),
    insert: vi.fn(async (entity: unknown, data: Record<string, unknown> | Record<string, unknown>[]) => {
      const list = Array.isArray(data) ? data : [data];
      for (const row of list) {
        rowsFor(entity).push({ id: `row-${nextId++}`, ...row });
      }
    }),
    upsert: vi.fn(async (entity: unknown, data: Record<string, unknown>, conflictPaths: string[]) => {
      const rows = rowsFor(entity);
      const existing = rows.find((row) => conflictPaths.every((key) => row[key] === data[key]));
      if (existing) Object.assign(existing, data);
      else rows.push({ id: `row-${nextId++}`, ...data });
    }),
    findOneBy: vi.fn(async (entity: unknown, where: Record<string, unknown>) => rowsFor(entity).find((r) => matches(r, where)) ?? null),
    findOneByOrFail: vi.fn(async (entity: unknown, where: Record<string, unknown>) => {
      const found = rowsFor(entity).find((r) => matches(r, where));
      if (!found) throw new Error("not found");
      return found;
    }),
    findBy: vi.fn(async (entity: unknown, where: Record<string, unknown>) => rowsFor(entity).filter((r) => matches(r, where))),
    find: vi.fn(async (entity: unknown, options?: { where?: Record<string, unknown> }) => {
      const rows = rowsFor(entity);
      return options?.where ? rows.filter((r) => matches(r, options.where!)) : [...rows];
    }),
    delete: vi.fn(async (entity: unknown, where: Record<string, unknown>) => {
      tables.set(entity, rowsFor(entity).filter((row) => !matches(row, where)));
    }),
  };

  const dataSource = {
    manager,
    transaction: vi.fn(async (callback: (m: typeof manager) => Promise<unknown>) => callback(manager)),
  };

  return { manager, dataSource, rowsFor };
}

describe("InvestmentSimulatorService", () => {
  let db: ReturnType<typeof createFakeManager>;
  let service: InvestmentSimulatorService;
  let marketData: { getInstrumentId: ReturnType<typeof vi.fn>; getReferencePrice: ReturnType<typeof vi.fn> };
  let walletBalances: Map<string, number>;
  let wallet: { debitWithManager: ReturnType<typeof vi.fn> };

  const INSTRUMENT_A = { id: "instr-a", symbol: "AAA", name: "Company A", exchange: "NSE", sector: "Tech", marketCapBucket: "large", isin: null };
  const INSTRUMENT_B = { id: "instr-b", symbol: "BBB", name: "Company B", exchange: "NSE", sector: "Finance", marketCapBucket: "mid", isin: null };

  beforeEach(() => {
    db = createFakeManager();
    db.rowsFor(InstrumentEntity).push({ ...INSTRUMENT_A }, { ...INSTRUMENT_B });

    const prices = new Map([
      ["AAA", { instrumentId: "instr-a", symbol: "AAA", name: "Company A", price: "100.00", provenance: "HISTORICAL" }],
      ["BBB", { instrumentId: "instr-b", symbol: "BBB", name: "Company B", price: "50.00", provenance: "HISTORICAL" }],
    ]);
    marketData = {
      getInstrumentId: vi.fn(async (symbol: string) => prices.get(symbol.toUpperCase())!.instrumentId),
      getReferencePrice: vi.fn(async (symbol: string) => {
        const reference = prices.get(symbol.toUpperCase());
        if (!reference) throw new Error(`no reference price for ${symbol}`);
        return reference;
      }),
    };

    walletBalances = new Map([["user-1", 100_000]]);
    wallet = {
      debitWithManager: vi.fn(async (_manager: unknown, userId: string, _context: unknown, amount: string) => {
        const balance = walletBalances.get(userId) ?? 100_000;
        const next = balance - Number(amount);
        walletBalances.set(userId, next);
        return { walletId: `wallet-${userId}`, context: WalletContext.INVESTMENT_SIM, balance: String(next) };
      }),
    };

    service = new InvestmentSimulatorService(db.dataSource as never, marketData as never, wallet as never);
  });

  it("creates a portfolio with no allocations or holdings yet", async () => {
    const portfolio = await service.createPortfolio("user-1", "My Growth Portfolio");
    expect(portfolio.name).toBe("My Growth Portfolio");
    expect(portfolio.allocations).toEqual([]);
    expect(portfolio.holdings).toEqual([]);
  });

  it("rejects allocations that sum to more than 100%", async () => {
    const portfolio = await service.createPortfolio("user-1", "P");
    await expect(
      service.setAllocations("user-1", portfolio.id, {
        allocations: [
          { symbol: "AAA", targetWeightPercent: 60 },
          { symbol: "BBB", targetWeightPercent: 60 },
        ],
      }),
    ).rejects.toThrow(/sum to at most 100%/i);
  });

  it("splits a contribution across allocations by weight, buying fractional units", async () => {
    const portfolio = await service.createPortfolio("user-1", "P");
    await service.setAllocations("user-1", portfolio.id, {
      allocations: [
        { symbol: "AAA", targetWeightPercent: 70 },
        { symbol: "BBB", targetWeightPercent: 30 },
      ],
    });

    const result = await service.contribute("user-1", portfolio.id, 1000);

    expect(walletBalances.get("user-1")).toBe(99_000);
    const holdingA = result.holdings.find((h) => h.symbol === "AAA")!;
    const holdingB = result.holdings.find((h) => h.symbol === "BBB")!;
    // 700 invested @ 100 = 7 units; 300 invested @ 50 = 6 units
    expect(holdingA.units).toBe("7.00000000");
    expect(holdingB.units).toBe("6.00000000");
  });

  it("rejects a contribution before any allocation has been set", async () => {
    const portfolio = await service.createPortfolio("user-1", "P");
    await expect(service.contribute("user-1", portfolio.id, 1000)).rejects.toThrow(/set a target allocation/i);
  });

  it("averages cost across repeated contributions to the same instrument", async () => {
    const portfolio = await service.createPortfolio("user-1", "P");
    await service.setAllocations("user-1", portfolio.id, { allocations: [{ symbol: "AAA", targetWeightPercent: 100 }] });

    await service.contribute("user-1", portfolio.id, 1000); // 10 units @ 100
    marketData.getReferencePrice.mockResolvedValueOnce({
      instrumentId: "instr-a",
      symbol: "AAA",
      name: "Company A",
      price: "200.00",
      provenance: "HISTORICAL",
    });
    const result = await service.contribute("user-1", portfolio.id, 1000); // +5 units @ 200

    const holding = result.holdings.find((h) => h.symbol === "AAA")!;
    expect(holding.units).toBe("15.00000000");
    expect(holding.avgCost).toBe("133.33");
  });

  it("reports a diversified portfolio only once at least the minimum distinct instruments are allocated", async () => {
    const portfolio = await service.createPortfolio("user-1", "P");
    expect(await service.hasDiversifiedPortfolio("user-1", 2)).toBe(false);

    await service.setAllocations("user-1", portfolio.id, {
      allocations: [
        { symbol: "AAA", targetWeightPercent: 50 },
        { symbol: "BBB", targetWeightPercent: 50 },
      ],
    });
    expect(await service.hasDiversifiedPortfolio("user-1", 2)).toBe(true);
    expect(await service.hasDiversifiedPortfolio("user-1", 3)).toBe(false);
  });
});
