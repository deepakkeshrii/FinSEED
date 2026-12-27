import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource, EntityManager, In } from "typeorm";
import { EventEmitter2 } from "@nestjs/event-emitter";
import {
  InsufficientFundsError,
  applyBuyToHolding,
  applySellToHolding,
  isOrderMarketable,
  unrealizedPnl,
} from "@finseed/financial-calc";
import {
  LedgerEntryType,
  OrderStatus,
  OrderType,
  WalletContext,
  type DataProvenance,
  type HoldingSnapshot,
  type OrderSnapshot,
  type PlaceOrderInput,
  type TradeSnapshot,
  type WatchlistSnapshot,
} from "@finseed/shared-types";
import { MarketDataService } from "../market-data/market-data.service.js";
import { InstrumentEntity } from "../market-data/entities/instrument.entity.js";
import { WalletService } from "../wallet/wallet.service.js";
import { WatchlistEntity } from "./entities/watchlist.entity.js";
import { WatchlistItemEntity } from "./entities/watchlist-item.entity.js";
import { OrderEntity } from "./entities/order.entity.js";
import { TradeEntity } from "./entities/trade.entity.js";
import { HoldingEntity } from "./entities/holding.entity.js";

export interface OrderFilledEventPayload {
  userId: string;
  orderId: string;
  symbol: string;
  side: "buy" | "sell";
  quantity: number;
  price: string;
  provenance: DataProvenance;
  executedAt: string;
}

/**
 * The simulated order matching/execution engine (REQUIREMENTS.md §5.3). A market order fills on
 * the spot against `MarketDataService.getReferencePrice`; a limit order fills on the spot only if
 * already marketable, otherwise it stays `open` until RealtimeGateway's tick loop calls
 * `matchOpenLimitOrders` again. Every fill moves real ledger money (WalletModule) and updates
 * holdings in the *same* database transaction — see `WalletService.creditWithManager` /
 * `debitWithManager` for why that matters.
 */
@Injectable()
export class TradingSimulatorService {
  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly marketData: MarketDataService,
    private readonly wallet: WalletService,
    private readonly events: EventEmitter2,
  ) {}

  // ---- Watchlists ----------------------------------------------------------------------------

  async listWatchlists(userId: string): Promise<WatchlistSnapshot[]> {
    const watchlists = await this.dataSource.manager.find(WatchlistEntity, { where: { userId } });
    return Promise.all(watchlists.map((w) => this.toWatchlistSnapshot(w)));
  }

  async createWatchlist(userId: string, name: string): Promise<WatchlistSnapshot> {
    const watchlist = await this.dataSource.manager.save(
      this.dataSource.manager.create(WatchlistEntity, { userId, name }),
    );
    return this.toWatchlistSnapshot(watchlist);
  }

  async addWatchlistItem(userId: string, watchlistId: string, symbol: string): Promise<WatchlistSnapshot> {
    const watchlist = await this.requireOwnedWatchlist(userId, watchlistId);
    const instrumentId = await this.marketData.getInstrumentId(symbol);
    await this.dataSource.manager.upsert(WatchlistItemEntity, { watchlistId: watchlist.id, instrumentId }, [
      "watchlistId",
      "instrumentId",
    ]);
    return this.toWatchlistSnapshot(watchlist);
  }

  async removeWatchlistItem(userId: string, watchlistId: string, symbol: string): Promise<WatchlistSnapshot> {
    const watchlist = await this.requireOwnedWatchlist(userId, watchlistId);
    const instrumentId = await this.marketData.getInstrumentId(symbol);
    await this.dataSource.manager.delete(WatchlistItemEntity, { watchlistId: watchlist.id, instrumentId });
    return this.toWatchlistSnapshot(watchlist);
  }

  // ---- Orders ----------------------------------------------------------------------------------

  async placeOrder(userId: string, input: PlaceOrderInput): Promise<OrderSnapshot> {
    const reference = await this.marketData.getReferencePrice(input.symbol);

    return this.dataSource.transaction(async (manager) => {
      await this.wallet.ensureWalletWithManager(manager, userId, WalletContext.TRADING_SIM);

      const order = await manager.save(
        manager.create(OrderEntity, {
          userId,
          instrumentId: reference.instrumentId,
          side: input.side,
          orderType: input.orderType,
          quantity: input.quantity,
          limitPrice: input.limitPrice ?? null,
          status: OrderStatus.OPEN,
        }),
      );

      const marketable =
        input.orderType === OrderType.MARKET || isOrderMarketable(input.side, input.limitPrice!, reference.price);

      if (marketable) {
        try {
          await this.fillOrder(manager, order, reference.price, reference.provenance);
        } catch (error) {
          if (error instanceof InsufficientFundsError) throw new BadRequestException(error.message);
          throw error;
        }
      }

      return this.toOrderSnapshot(order, reference.symbol);
    });
  }

  async cancelOrder(userId: string, orderId: string): Promise<OrderSnapshot> {
    return this.dataSource.transaction(async (manager) => {
      const order = await manager.findOne(OrderEntity, { where: { id: orderId, userId } });
      if (!order) throw new NotFoundException(`No order "${orderId}"`);
      if (order.status !== OrderStatus.OPEN) {
        throw new BadRequestException(`Order is already ${order.status}, it can't be cancelled`);
      }
      order.status = OrderStatus.CANCELLED;
      await manager.save(order);
      const symbol = await this.symbolForInstrument(manager, order.instrumentId);
      return this.toOrderSnapshot(order, symbol);
    });
  }

  async listOrders(userId: string): Promise<OrderSnapshot[]> {
    const orders = await this.dataSource.manager.find(OrderEntity, {
      where: { userId },
      order: { createdAt: "DESC" },
    });
    const symbolCache = new Map<string, string>();
    return Promise.all(
      orders.map(async (order) => this.toOrderSnapshot(order, await this.cachedSymbol(symbolCache, order.instrumentId))),
    );
  }

  async listTrades(userId: string): Promise<TradeSnapshot[]> {
    const orders = await this.dataSource.manager.find(OrderEntity, { where: { userId }, select: ["id", "instrumentId"] });
    if (orders.length === 0) return [];
    const instrumentByOrder = new Map(orders.map((o) => [o.id, o.instrumentId]));

    const trades = await this.dataSource.manager.find(TradeEntity, {
      where: { orderId: In(orders.map((o) => o.id)) },
      order: { executedAt: "DESC" },
    });
    const symbolCache = new Map<string, string>();
    return Promise.all(
      trades.map(async (trade) => ({
        id: trade.id,
        orderId: trade.orderId,
        symbol: await this.cachedSymbol(symbolCache, instrumentByOrder.get(trade.orderId)!),
        side: trade.side,
        quantity: trade.quantity,
        price: trade.price,
        provenance: trade.provenance,
        realizedPnl: trade.realizedPnl,
        executedAt: trade.executedAt.toISOString(),
      })),
    );
  }

  async listHoldings(userId: string): Promise<HoldingSnapshot[]> {
    const holdings = await this.dataSource.manager.find(HoldingEntity, { where: { userId } });
    return Promise.all(
      holdings.map(async (holding) => {
        const symbol = await this.symbolForInstrument(this.dataSource.manager, holding.instrumentId);
        const current = await this.marketData.getReferencePrice(symbol).catch(() => null);
        return {
          symbol,
          name: current?.name ?? symbol,
          quantity: holding.quantity,
          avgPrice: holding.avgPrice,
          currentPrice: current?.price ?? null,
          currentProvenance: current?.provenance ?? null,
          unrealizedPnl: current ? unrealizedPnl(holding, current.price) : null,
        };
      }),
    );
  }

  // ---- Called by RealtimeGateway's tick loop --------------------------------------------------

  async listSymbolsWithOpenOrders(): Promise<string[]> {
    const openOrders = await this.dataSource.manager.find(OrderEntity, {
      where: { status: OrderStatus.OPEN },
      select: ["instrumentId"],
    });
    const instrumentIds = [...new Set(openOrders.map((o) => o.instrumentId))];
    return Promise.all(instrumentIds.map((id) => this.symbolForInstrument(this.dataSource.manager, id)));
  }

  /** Re-checks every open order against `symbol`'s current reference price, filling the ones that now qualify. */
  async matchOpenLimitOrders(symbol: string): Promise<void> {
    const reference = await this.marketData.getReferencePrice(symbol);
    const openOrders = await this.dataSource.manager.find(OrderEntity, {
      where: { instrumentId: reference.instrumentId, status: OrderStatus.OPEN },
    });

    for (const order of openOrders) {
      if (!isOrderMarketable(order.side, order.limitPrice!, reference.price)) continue;
      try {
        await this.dataSource.transaction(async (manager) => {
          const locked = await manager.findOne(OrderEntity, {
            where: { id: order.id, status: OrderStatus.OPEN },
            lock: { mode: "pessimistic_write" },
          });
          if (!locked) return; // already handled concurrently
          await this.wallet.ensureWalletWithManager(manager, locked.userId, WalletContext.TRADING_SIM);
          await this.fillOrder(manager, locked, reference.price, reference.provenance);
        });
      } catch (error) {
        if (!(error instanceof InsufficientFundsError)) throw error;
        // The reference price moved against the user between order placement and this fill
        // check and they can no longer afford it — leave the order open rather than silently
        // losing it; they can cancel it themselves.
      }
    }
  }

  // ---- Internals -------------------------------------------------------------------------------

  private async fillOrder(
    manager: EntityManager,
    order: OrderEntity,
    price: string,
    provenance: DataProvenance,
  ): Promise<void> {
    const existingHolding = await manager.findOneBy(HoldingEntity, {
      userId: order.userId,
      instrumentId: order.instrumentId,
    });
    let realizedPnl: string | null = null;

    if (order.side === "buy") {
      const cost = (Number(price) * order.quantity).toFixed(2);
      await this.wallet.debitWithManager(manager, order.userId, WalletContext.TRADING_SIM, cost, {
        refType: "order",
        refId: order.id,
      });
      const next = applyBuyToHolding(existingHolding, order.quantity, price);
      await manager.upsert(
        HoldingEntity,
        { userId: order.userId, instrumentId: order.instrumentId, quantity: next.quantity, avgPrice: next.avgPrice },
        ["userId", "instrumentId"],
      );
    } else {
      if (!existingHolding || existingHolding.quantity < order.quantity) {
        throw new BadRequestException(
          `Cannot sell ${order.quantity} shares: only ${existingHolding?.quantity ?? 0} held`,
        );
      }
      const sellResult = applySellToHolding(existingHolding, order.quantity, price);
      realizedPnl = sellResult.realizedPnl;
      const proceeds = (Number(price) * order.quantity).toFixed(2);
      await this.wallet.creditWithManager(
        manager,
        order.userId,
        WalletContext.TRADING_SIM,
        proceeds,
        LedgerEntryType.TRADE_CREDIT,
        { refType: "order", refId: order.id },
      );
      if (sellResult.remaining) {
        await manager.update(HoldingEntity, { id: existingHolding.id }, { quantity: sellResult.remaining.quantity });
      } else {
        await manager.delete(HoldingEntity, { id: existingHolding.id });
      }
    }

    const executedAt = new Date();
    order.status = OrderStatus.FILLED;
    order.filledAt = executedAt;
    await manager.save(order);

    const trade = await manager.save(
      manager.create(TradeEntity, {
        orderId: order.id,
        instrumentId: order.instrumentId,
        side: order.side,
        quantity: order.quantity,
        price,
        provenance,
        realizedPnl,
        executedAt,
      }),
    );

    const symbol = await this.symbolForInstrument(manager, order.instrumentId);
    const payload: OrderFilledEventPayload = {
      userId: order.userId,
      orderId: order.id,
      symbol,
      side: order.side,
      quantity: order.quantity,
      price,
      provenance,
      executedAt: trade.executedAt.toISOString(),
    };
    this.events.emit("order.filled", payload);
  }

  private async requireOwnedWatchlist(userId: string, watchlistId: string): Promise<WatchlistEntity> {
    const watchlist = await this.dataSource.manager.findOneBy(WatchlistEntity, { id: watchlistId, userId });
    if (!watchlist) throw new NotFoundException(`No watchlist "${watchlistId}"`);
    return watchlist;
  }

  private async toWatchlistSnapshot(watchlist: WatchlistEntity): Promise<WatchlistSnapshot> {
    const items = await this.dataSource.manager.find(WatchlistItemEntity, { where: { watchlistId: watchlist.id } });
    const details = await Promise.all(
      items.map(async (item) => {
        const symbol = await this.symbolForInstrument(this.dataSource.manager, item.instrumentId);
        const detail = await this.marketData.getDetail(symbol);
        return { symbol: detail.symbol, name: detail.name, sector: detail.sector };
      }),
    );
    return { id: watchlist.id, name: watchlist.name, items: details };
  }

  private async cachedSymbol(cache: Map<string, string>, instrumentId: string): Promise<string> {
    if (!cache.has(instrumentId)) {
      cache.set(instrumentId, await this.symbolForInstrument(this.dataSource.manager, instrumentId));
    }
    return cache.get(instrumentId)!;
  }

  private async symbolForInstrument(manager: EntityManager, instrumentId: string): Promise<string> {
    const instrument = await manager.findOneBy(InstrumentEntity, { id: instrumentId });
    return instrument?.symbol ?? instrumentId;
  }

  private toOrderSnapshot(order: OrderEntity, symbol: string): OrderSnapshot {
    return {
      id: order.id,
      symbol,
      side: order.side,
      orderType: order.orderType,
      quantity: order.quantity,
      limitPrice: order.limitPrice,
      status: order.status,
      createdAt: order.createdAt.toISOString(),
      filledAt: order.filledAt ? order.filledAt.toISOString() : null,
    };
  }
}
