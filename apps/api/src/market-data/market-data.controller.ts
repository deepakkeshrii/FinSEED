import { Controller, Get, Param, Query } from "@nestjs/common";
import { Public } from "@nestjs/authentication";
import {
  instrumentSearchSchema,
  priceHistoryQuerySchema,
  type InstrumentSearchQuery,
  type PriceHistoryQuery,
} from "@finseed/shared-types";
import { MarketDataService } from "./market-data.service.js";

@Controller("market-data/instruments")
export class MarketDataController {
  constructor(private readonly marketData: MarketDataService) {}

  @Public()
  @Get()
  search(@Query({ schema: instrumentSearchSchema }) query: InstrumentSearchQuery) {
    return this.marketData.search(query);
  }

  @Public()
  @Get(":symbol")
  detail(@Param("symbol") symbol: string) {
    return this.marketData.getDetail(symbol);
  }

  @Public()
  @Get(":symbol/history")
  history(
    @Param("symbol") symbol: string,
    @Query({ schema: priceHistoryQuerySchema }) query: PriceHistoryQuery,
  ) {
    return this.marketData.getHistory(symbol, query.from, query.to);
  }

  @Public()
  @Get(":symbol/simulated-price")
  simulatedPrice(@Param("symbol") symbol: string) {
    return this.marketData.getSimulatedPrice(symbol);
  }
}
