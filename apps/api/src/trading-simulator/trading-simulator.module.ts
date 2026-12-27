import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { MarketDataModule } from "../market-data/market-data.module.js";
import { WalletModule } from "../wallet/wallet.module.js";
import { WatchlistEntity } from "./entities/watchlist.entity.js";
import { WatchlistItemEntity } from "./entities/watchlist-item.entity.js";
import { OrderEntity } from "./entities/order.entity.js";
import { TradeEntity } from "./entities/trade.entity.js";
import { HoldingEntity } from "./entities/holding.entity.js";
import { TradingSimulatorService } from "./trading-simulator.service.js";
import { TradingSimulatorController } from "./trading-simulator.controller.js";

@Module({
  imports: [
    TypeOrmModule.forFeature([WatchlistEntity, WatchlistItemEntity, OrderEntity, TradeEntity, HoldingEntity]),
    MarketDataModule,
    WalletModule,
  ],
  controllers: [TradingSimulatorController],
  providers: [TradingSimulatorService],
  exports: [TradingSimulatorService],
})
export class TradingSimulatorModule {}
