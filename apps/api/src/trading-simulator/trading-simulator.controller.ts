import { Body, Controller, Delete, Get, Param, Post } from "@nestjs/common";
import { CurrentUser } from "@nestjs/authentication";
import {
  addWatchlistItemSchema,
  createWatchlistSchema,
  placeOrderSchema,
  type AddWatchlistItemInput,
  type CreateWatchlistInput,
  type PlaceOrderInput,
} from "@finseed/shared-types";
import { TradingSimulatorService } from "./trading-simulator.service.js";

@Controller("trading-simulator")
export class TradingSimulatorController {
  constructor(private readonly trading: TradingSimulatorService) {}

  @Get("watchlists")
  listWatchlists(@CurrentUser("id") userId: string) {
    return this.trading.listWatchlists(userId);
  }

  @Post("watchlists")
  createWatchlist(@CurrentUser("id") userId: string, @Body({ schema: createWatchlistSchema }) body: CreateWatchlistInput) {
    return this.trading.createWatchlist(userId, body.name);
  }

  @Post("watchlists/:watchlistId/items")
  addWatchlistItem(
    @CurrentUser("id") userId: string,
    @Param("watchlistId") watchlistId: string,
    @Body({ schema: addWatchlistItemSchema }) body: AddWatchlistItemInput,
  ) {
    return this.trading.addWatchlistItem(userId, watchlistId, body.symbol);
  }

  @Delete("watchlists/:watchlistId/items/:symbol")
  removeWatchlistItem(
    @CurrentUser("id") userId: string,
    @Param("watchlistId") watchlistId: string,
    @Param("symbol") symbol: string,
  ) {
    return this.trading.removeWatchlistItem(userId, watchlistId, symbol);
  }

  @Post("orders")
  placeOrder(@CurrentUser("id") userId: string, @Body({ schema: placeOrderSchema }) body: PlaceOrderInput) {
    return this.trading.placeOrder(userId, body);
  }

  @Post("orders/:orderId/cancel")
  cancelOrder(@CurrentUser("id") userId: string, @Param("orderId") orderId: string) {
    return this.trading.cancelOrder(userId, orderId);
  }

  @Get("orders")
  listOrders(@CurrentUser("id") userId: string) {
    return this.trading.listOrders(userId);
  }

  @Get("trades")
  listTrades(@CurrentUser("id") userId: string) {
    return this.trading.listTrades(userId);
  }

  @Get("holdings")
  listHoldings(@CurrentUser("id") userId: string) {
    return this.trading.listHoldings(userId);
  }
}
