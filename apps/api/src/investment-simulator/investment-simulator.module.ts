import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { MarketDataModule } from "../market-data/market-data.module.js";
import { WalletModule } from "../wallet/wallet.module.js";
import { InvestmentPortfolioEntity } from "./entities/investment-portfolio.entity.js";
import { InvestmentAllocationEntity } from "./entities/investment-allocation.entity.js";
import { InvestmentHoldingEntity } from "./entities/investment-holding.entity.js";
import { InvestmentContributionEntity } from "./entities/investment-contribution.entity.js";
import { InvestmentSimulatorService } from "./investment-simulator.service.js";
import { InvestmentSimulatorController } from "./investment-simulator.controller.js";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      InvestmentPortfolioEntity,
      InvestmentAllocationEntity,
      InvestmentHoldingEntity,
      InvestmentContributionEntity,
    ]),
    MarketDataModule,
    WalletModule,
  ],
  controllers: [InvestmentSimulatorController],
  providers: [InvestmentSimulatorService],
  exports: [InvestmentSimulatorService],
})
export class InvestmentSimulatorModule {}
