import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { InstrumentEntity } from "./entities/instrument.entity.js";
import { InstrumentPriceHistoryEntity } from "./entities/instrument-price-history.entity.js";
import { InstrumentFundamentalsSnapshotEntity } from "./entities/instrument-fundamentals-snapshot.entity.js";
import { MarketDataService } from "./market-data.service.js";
import { MarketDataController } from "./market-data.controller.js";
import { BhavcopyIngestionService } from "./bhavcopy-ingestion.service.js";

@Module({
  imports: [
    TypeOrmModule.forFeature([InstrumentEntity, InstrumentPriceHistoryEntity, InstrumentFundamentalsSnapshotEntity]),
  ],
  controllers: [MarketDataController],
  providers: [MarketDataService, BhavcopyIngestionService],
  exports: [MarketDataService],
})
export class MarketDataModule {}
