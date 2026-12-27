import { Module } from "@nestjs/common";
import { MarketDataModule } from "../market-data/market-data.module.js";
import { TradingSimulatorModule } from "../trading-simulator/trading-simulator.module.js";
import { RealtimeGateway } from "./realtime.gateway.js";

@Module({
  imports: [MarketDataModule, TradingSimulatorModule],
  providers: [RealtimeGateway],
})
export class RealtimeModule {}
