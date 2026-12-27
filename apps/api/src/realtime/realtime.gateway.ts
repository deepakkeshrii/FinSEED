import "dotenv/config";
import { Logger } from "@nestjs/common";
import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  type OnGatewayConnection,
} from "@nestjs/websockets";
import { Public, WsAuthenticator } from "@nestjs/authentication";
import { OnEvent } from "@nestjs/event-emitter";
import { Interval } from "@nestjs/schedule";
import type { Server, Socket } from "socket.io";
import type { AuthenticatedUser, OrderFillEvent, PriceTickEvent } from "@finseed/shared-types";
import { MarketDataService } from "../market-data/market-data.service.js";
import { minutesIntoSimulatedSession } from "../market-data/market-hours.js";
import { TradingSimulatorService } from "../trading-simulator/trading-simulator.service.js";
import type { OrderFilledEventPayload } from "../trading-simulator/trading-simulator.service.js";

const INSTRUMENT_ROOM_PREFIX = "instrument:";
const USER_ROOM_PREFIX = "user:";

/**
 * `@WebSocketGateway`'s options are read once, synchronously, when this class is defined —
 * decorator evaluation, not DI, so `ConfigService` can't be injected here. The `import
 * "dotenv/config"` above guarantees `process.env.WEB_ORIGIN` is already populated by this point
 * (dotenv's `.config()` is idempotent — safe even if `@nestjs/config` also loads it later), which
 * is what Phase 4 flagged as the unverified assumption blocking this from being pinned sooner.
 */
const WEB_ORIGIN = process.env.WEB_ORIGIN ?? "http://localhost:3001";

/**
 * Pushes simulated price ticks and order-fill events (ARCHITECTURE.md §3). Never pushes
 * anything labeled LIVE — ticks only run during simulated market hours, and every payload
 * carries the provenance it was computed with. **Not yet backed by Redis pub/sub** — still a
 * single-instance, in-memory Socket.IO adapter; moving to `@socket.io/redis-adapter` for a
 * multi-instance deployment remains a later hardening item (ARCHITECTURE.md §9).
 */
@WebSocketGateway({ cors: { origin: WEB_ORIGIN, credentials: true } })
export class RealtimeGateway implements OnGatewayConnection {
  private readonly logger = new Logger(RealtimeGateway.name);

  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly wsAuth: WsAuthenticator,
    private readonly marketData: MarketDataService,
    private readonly trading: TradingSimulatorService,
  ) {}

  /** Anonymous clients may still watch price ticks; only an authenticated one joins its own fill-notification room. */
  async handleConnection(client: Socket): Promise<void> {
    const result = await this.wsAuth.authenticateConnection(client, undefined, { required: false });
    if (result?.user) {
      await client.join(`${USER_ROOM_PREFIX}${(result.user as AuthenticatedUser).id}`);
    }
  }

  @Public()
  @SubscribeMessage("subscribe")
  async handleSubscribe(@ConnectedSocket() client: Socket, @MessageBody() data: { symbol: string }): Promise<void> {
    await client.join(`${INSTRUMENT_ROOM_PREFIX}${data.symbol.toUpperCase()}`);
  }

  @Public()
  @SubscribeMessage("unsubscribe")
  async handleUnsubscribe(@ConnectedSocket() client: Socket, @MessageBody() data: { symbol: string }): Promise<void> {
    await client.leave(`${INSTRUMENT_ROOM_PREFIX}${data.symbol.toUpperCase()}`);
  }

  @OnEvent("order.filled")
  handleOrderFilled(payload: OrderFilledEventPayload): void {
    const event: OrderFillEvent = {
      orderId: payload.orderId,
      symbol: payload.symbol,
      side: payload.side,
      quantity: payload.quantity,
      price: payload.price,
      provenance: payload.provenance,
      executedAt: payload.executedAt,
    };
    this.server.to(`${USER_ROOM_PREFIX}${payload.userId}`).emit("order-fill", event);
  }

  /**
   * Every 15s during simulated market hours: broadcasts a price tick to every instrument room
   * with a subscriber, and re-checks every open limit order against its instrument's latest
   * price — a limit order can fill here even with nobody watching its chart.
   */
  @Interval(15_000)
  async tick(): Promise<void> {
    if (minutesIntoSimulatedSession(new Date()) === null) return;

    const symbols = new Set([...this.subscribedSymbols(), ...(await this.trading.listSymbolsWithOpenOrders())]);

    for (const symbol of symbols) {
      try {
        const point = await this.marketData.getSimulatedPrice(symbol);
        if (point) {
          const tick: PriceTickEvent = { symbol, price: point.price, provenance: point.provenance, asOf: point.asOf };
          this.server.to(`${INSTRUMENT_ROOM_PREFIX}${symbol}`).emit("price-tick", tick);
        }
        await this.trading.matchOpenLimitOrders(symbol);
      } catch (error) {
        this.logger.error(`Simulated tick failed for ${symbol}`, error instanceof Error ? error.stack : String(error));
      }
    }
  }

  private subscribedSymbols(): string[] {
    const rooms = this.server?.sockets?.adapter?.rooms;
    if (!rooms) return [];
    return [...rooms.keys()]
      .filter((room) => room.startsWith(INSTRUMENT_ROOM_PREFIX))
      .map((room) => room.slice(INSTRUMENT_ROOM_PREFIX.length));
  }
}
