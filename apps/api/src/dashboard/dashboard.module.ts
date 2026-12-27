import { Module } from "@nestjs/common";
import { ContentModule } from "../content/content.module.js";
import { AssessmentModule } from "../assessment/assessment.module.js";
import { TradingSimulatorModule } from "../trading-simulator/trading-simulator.module.js";
import { JournalModule } from "../journal/journal.module.js";
import { DashboardService } from "./dashboard.service.js";
import { DashboardController } from "./dashboard.controller.js";

@Module({
  imports: [ContentModule, AssessmentModule, TradingSimulatorModule, JournalModule],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
