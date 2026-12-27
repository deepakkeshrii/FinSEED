import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { TradingSimulatorModule } from "../trading-simulator/trading-simulator.module.js";
import { InvestmentSimulatorModule } from "../investment-simulator/investment-simulator.module.js";
import { ChallengeCompletionEntity } from "./entities/challenge-completion.entity.js";
import { ChallengesService } from "./challenges.service.js";
import { ChallengesController } from "./challenges.controller.js";

@Module({
  imports: [TypeOrmModule.forFeature([ChallengeCompletionEntity]), TradingSimulatorModule, InvestmentSimulatorModule],
  controllers: [ChallengesController],
  providers: [ChallengesService],
})
export class ChallengesModule {}
