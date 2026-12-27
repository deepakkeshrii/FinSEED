import { describe, expect, it, vi } from "vitest";
import { FindOperator } from "typeorm";
import { InsufficientFundsError } from "@finseed/financial-calc";
import { OrderStatus, OrderType, WalletContext } from "@finseed/shared-types";
import { TradingSimulatorService } from "./trading-simulator.service.js";

/**
 * A tiny generic in-memory stand-in for TypeORM's EntityManager, keyed by entity class — enough
 * CRUD surface for TradingSimulatorService's logic, no real database. Rows get an auto id on
 * save/create unless one is already set.
 */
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
    // Real TypeORM auto-populates @CreateDateColumn on insert; this stand-in does the same so
    // callers that read `order.createdAt` right after creating it don't see undefined.
    create: vi.fn((entity: unknown, data: Record<string, unknown>) => ({
      __entity: entity,
      createdAt: new Date(),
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
      const row = { ...plain, id: plain.id ?? `row-${nextId++}` };
      rows.push(row);
      return row;
    }),
    findOneBy: vi.fn(async (entity: unknown, where: Record<string, unknown>) => {
      return rowsFor(entity).find((row) => matches(row, where)) ?? null;
    }),
    findOne: vi.fn(async (entity: unknown, options: { where: Record<string, unknown> }) => {
      return rowsFor(entity).find((row) => matches(row, options.where)) ?? null;
    }),
    find: vi.fn(async (entity: unknown, options?: { where?: Record<string, unknown> }) => {
      const rows = rowsFor(entity);
      if (!options?.where) return [...rows];
      return rows.filter((row) => matches(row, options.where!));
    }),
    update: vi.fn(async (entity: unknown, where: Record<string, unknown> | string, partial: Record<string, unknown>) => {
      const criteria = typeof where === "string" ? { id: where } : where;
      for (const row of rowsFor(entity)) {
        if (matches(row, criteria)) Object.assign(row, partial);
      }
    }),
    delete: vi.fn(async (entity: unknown, where: Record<string, unknown>) => {
      const rows = rowsFor(entity);
      const remaining = rows.filter((row) => !matches(row, where));
      tables.set(entity, remaining);
    }),
    upsert: vi.fn(async (entity: unknown, data: Record<string, unknown>, conflictPaths: string[]) => {
      const rows = rowsFor(entity);
      const existing = rows.find((row) => conflictPaths.every((key) => row[key] === data[key]));
      if (existing) Object.assign(existing, data);
      else rows.push({ ...data, id: data.id ?? `row-${nextId++}` });
    }),
  };

  return { manager, tables };
}

function buildService(manager: ReturnType<typeof createFakeManager>["manager"]) {
  const dataSource = {
    manager,
    transaction: vi.fn(async (callback: (manager: unknown) => Promise<unknown>) => callback(manager)),
  };

  const referencePrices = new Map<string, { instrumentId: string; symbol: string; name: string; price: string; provenance: "HISTORICAL" | "SIMULATED" }>();
  const marketData = {
    getReferencePrice: vi.fn(async (symbol: string) => {
      const reference = referencePrices.get(symbol.toUpperCase());
      if (!reference) throw new Error(`no reference price configured for ${symbol}`);
      return reference;
    }),
    getInstrumentId: vi.fn(async (symbol: string) => referencePrices.get(symbol.toUpperCase())!.instrumentId),
    getDetail: vi.fn(async (symbol: string) => {
      const reference = referencePrices.get(symbol.toUpperCase())!;
      return { symbol: reference.symbol, name: reference.name, sector: "Test Sector" };
    }),
    getSimulatedPrice: vi.fn(async () => null),
  };

  const walletBalances = new Map<string, number>();
  const wallet = {
    ensureWalletWithManager: vi.fn(async (_manager: unknown, userId: string) => {
      if (!walletBalances.has(userId)) walletBalances.set(userId, 100_000);
      return { walletId: `wallet-${userId}`, context: WalletContext.TRADING_SIM, balance: String(walletBalances.get(userId)) };
    }),
    debitWithManager: vi.fn(async (_manager: unknown, userId: string, _context: unknown, amount: string) => {
      const balance = walletBalances.get(userId) ?? 100_000;
      const next = balance - Number(amount);
      if (next < 0) throw new InsufficientFundsError(String(balance), amount);
      walletBalances.set(userId, next);
      return { walletId: `wallet-${userId}`, context: WalletContext.TRADING_SIM, balance: String(next) };
    }),
    creditWithManager: vi.fn(async (_manager: unknown, userId: string, _context: unknown, amount: string) => {
      const balance = walletBalances.get(userId) ?? 100_000;
      const next = balance + Number(amount);
      walletBalances.set(userId, next);
      return { walletId: `wallet-${userId}`, context: WalletContext.TRADING_SIM, balance: String(next) };
    }),
  };

  const events = { emit: vi.fn() };

  const service = new TradingSimulatorService(dataSource as never, marketData as never, wallet as never, events as never);
  return { service, referencePrices, walletBalances, events };
}

const USER_ID = "user-1";

/**
 * `instrumentId` is set to the symbol itself: the fake manager holds no `InstrumentEntity` rows,
 * so the service's display-name lookup (`symbolForInstrument`) falls back to returning the raw
 * instrument id verbatim when it finds nothing — using the symbol as the id makes that fallback
 * resolve to the right value without needing to seed a whole instrument catalog for these tests.
 */
function setReliance(referencePrices: Map<string, unknown>, price: string, provenance: "HISTORICAL" | "SIMULATED" = "HISTORICAL") {
  referencePrices.set("RELIANCE", { instrumentId: "RELIANCE", symbol: "RELIANCE", name: "Reliance Industries Ltd", price, provenance });
}

describe("TradingSimulatorService", () => {
  it("fills a market buy order immediately, debits the wallet, and creates a holding", async () => {
    const { service, referencePrices, walletBalances, events } = buildService(createFakeManager().manager);
    setReliance(referencePrices, "2450.00");

    const order = await service.placeOrder(USER_ID, {
      symbol: "RELIANCE",
      side: "buy",
      orderType: OrderType.MARKET,
      quantity: 10,
    });

    expect(order.status).toBe(OrderStatus.FILLED);
    expect(walletBalances.get(USER_ID)).toBe(100_000 - 2450 * 10);
    expect(events.emit).toHaveBeenCalledWith("order.filled", expect.objectContaining({ symbol: "RELIANCE", side: "buy" }));

    const holdings = await service.listHoldings(USER_ID);
    expect(holdings).toEqual([
      expect.objectContaining({ symbol: "RELIANCE", quantity: 10, avgPrice: "2450.00" }),
    ]);
  });

  it("rejects a market buy order the wallet can't afford", async () => {
    const { service, referencePrices } = buildService(createFakeManager().manager);
    setReliance(referencePrices, "2450.00");

    await expect(
      service.placeOrder(USER_ID, { symbol: "RELIANCE", side: "buy", orderType: OrderType.MARKET, quantity: 1000 }),
    ).rejects.toThrow(/insufficient funds/i);
  });

  it("rejects a market sell order with no holding", async () => {
    const { service, referencePrices } = buildService(createFakeManager().manager);
    setReliance(referencePrices, "2450.00");

    await expect(
      service.placeOrder(USER_ID, { symbol: "RELIANCE", side: "sell", orderType: OrderType.MARKET, quantity: 1 }),
    ).rejects.toThrow(/only 0 held/i);
  });

  it("leaves a non-marketable limit order open, with no wallet movement", async () => {
    const { service, referencePrices, walletBalances } = buildService(createFakeManager().manager);
    setReliance(referencePrices, "2450.00");

    const order = await service.placeOrder(USER_ID, {
      symbol: "RELIANCE",
      side: "buy",
      orderType: OrderType.LIMIT,
      quantity: 5,
      limitPrice: "2000.00", // below the reference price: not marketable for a buy
    });

    expect(order.status).toBe(OrderStatus.OPEN);
    // The wallet is still lazily created (ensureWallet), but nothing has been debited from it.
    expect(walletBalances.get(USER_ID)).toBe(100_000);
  });

  it("fills an already-marketable limit order immediately", async () => {
    const { service, referencePrices } = buildService(createFakeManager().manager);
    setReliance(referencePrices, "2450.00");

    const order = await service.placeOrder(USER_ID, {
      symbol: "RELIANCE",
      side: "buy",
      orderType: OrderType.LIMIT,
      quantity: 5,
      limitPrice: "2500.00", // at/above the reference price: marketable for a buy
    });

    expect(order.status).toBe(OrderStatus.FILLED);
  });

  it("matchOpenLimitOrders fills an open order once the price crosses its limit", async () => {
    const { manager } = createFakeManager();
    const { service, referencePrices } = buildService(manager);
    setReliance(referencePrices, "2450.00");

    const order = await service.placeOrder(USER_ID, {
      symbol: "RELIANCE",
      side: "buy",
      orderType: OrderType.LIMIT,
      quantity: 5,
      limitPrice: "2000.00",
    });
    expect(order.status).toBe(OrderStatus.OPEN);

    setReliance(referencePrices, "1999.00");
    await service.matchOpenLimitOrders("RELIANCE");

    const [updated] = await service.listOrders(USER_ID);
    expect(updated.status).toBe(OrderStatus.FILLED);
  });

  it("computes realized P/L on a sell and removes a fully-closed holding", async () => {
    const { service, referencePrices } = buildService(createFakeManager().manager);
    setReliance(referencePrices, "2450.00");
    await service.placeOrder(USER_ID, { symbol: "RELIANCE", side: "buy", orderType: OrderType.MARKET, quantity: 10 });

    setReliance(referencePrices, "2500.00");
    await service.placeOrder(USER_ID, { symbol: "RELIANCE", side: "sell", orderType: OrderType.MARKET, quantity: 10 });

    const trades = await service.listTrades(USER_ID);
    const sell = trades.find((t) => t.side === "sell")!;
    expect(sell.realizedPnl).toBe("500.00"); // (2500 - 2450) * 10

    const holdings = await service.listHoldings(USER_ID);
    expect(holdings).toEqual([]);
  });

  it("cancelOrder refuses to cancel an order that already filled", async () => {
    const { service, referencePrices } = buildService(createFakeManager().manager);
    setReliance(referencePrices, "2450.00");
    const order = await service.placeOrder(USER_ID, {
      symbol: "RELIANCE",
      side: "buy",
      orderType: OrderType.MARKET,
      quantity: 1,
    });

    await expect(service.cancelOrder(USER_ID, order.id)).rejects.toThrow(/already filled/i);
  });
});
