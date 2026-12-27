import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthenticationModule } from "@nestjs/authentication";
import type { Duration } from "@nestjs/authentication";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { ScheduleModule } from "@nestjs/schedule";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";
import { envSchema } from "./config/env.schema.js";
import { IdentityModule } from "./identity/identity.module.js";
import { UserEntity } from "./identity/entities/user.entity.js";
import { RefreshTokenEntity, RefreshTokenFamilyRevocationEntity } from "./identity/entities/refresh-token.entity.js";
import { WalletModule } from "./wallet/wallet.module.js";
import { WalletEntity } from "./wallet/entities/wallet.entity.js";
import { WalletLedgerEntryEntity } from "./wallet/entities/wallet-ledger-entry.entity.js";
import { ContentModule } from "./content/content.module.js";
import { LessonProgressEntity } from "./content/entities/lesson-progress.entity.js";
import { QuizAttemptEntity } from "./content/entities/quiz-attempt.entity.js";
import { MarketDataModule } from "./market-data/market-data.module.js";
import { InstrumentEntity } from "./market-data/entities/instrument.entity.js";
import { InstrumentPriceHistoryEntity } from "./market-data/entities/instrument-price-history.entity.js";
import { InstrumentFundamentalsSnapshotEntity } from "./market-data/entities/instrument-fundamentals-snapshot.entity.js";
import { TradingSimulatorModule } from "./trading-simulator/trading-simulator.module.js";
import { WatchlistEntity } from "./trading-simulator/entities/watchlist.entity.js";
import { WatchlistItemEntity } from "./trading-simulator/entities/watchlist-item.entity.js";
import { OrderEntity } from "./trading-simulator/entities/order.entity.js";
import { TradeEntity } from "./trading-simulator/entities/trade.entity.js";
import { HoldingEntity } from "./trading-simulator/entities/holding.entity.js";
import { JournalModule } from "./journal/journal.module.js";
import { JournalEntryEntity } from "./journal/entities/journal-entry.entity.js";
import { RealtimeModule } from "./realtime/realtime.module.js";
import { AssessmentModule } from "./assessment/assessment.module.js";
import { QuizEntity } from "./assessment/entities/quiz.entity.js";
import { QuizQuestionEntity } from "./assessment/entities/quiz-question.entity.js";
import { QuizOptionEntity } from "./assessment/entities/quiz-option.entity.js";
import { AssessmentAttemptEntity } from "./assessment/entities/assessment-attempt.entity.js";
import { QuizAnswerEntity } from "./assessment/entities/quiz-answer.entity.js";
import { DashboardModule } from "./dashboard/dashboard.module.js";
import { InvestmentSimulatorModule } from "./investment-simulator/investment-simulator.module.js";
import { InvestmentPortfolioEntity } from "./investment-simulator/entities/investment-portfolio.entity.js";
import { InvestmentAllocationEntity } from "./investment-simulator/entities/investment-allocation.entity.js";
import { InvestmentHoldingEntity } from "./investment-simulator/entities/investment-holding.entity.js";
import { InvestmentContributionEntity } from "./investment-simulator/entities/investment-contribution.entity.js";
import { ChallengesModule } from "./challenges/challenges.module.js";
import { ChallengeCompletionEntity } from "./challenges/entities/challenge-completion.entity.js";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envSchema,
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: "postgres" as const,
        url: config.get<string>("DATABASE_URL"),
        entities: [
          UserEntity,
          RefreshTokenEntity,
          RefreshTokenFamilyRevocationEntity,
          WalletEntity,
          WalletLedgerEntryEntity,
          LessonProgressEntity,
          QuizAttemptEntity,
          InstrumentEntity,
          InstrumentPriceHistoryEntity,
          InstrumentFundamentalsSnapshotEntity,
          WatchlistEntity,
          WatchlistItemEntity,
          OrderEntity,
          TradeEntity,
          HoldingEntity,
          JournalEntryEntity,
          QuizEntity,
          QuizQuestionEntity,
          QuizOptionEntity,
          AssessmentAttemptEntity,
          QuizAnswerEntity,
          InvestmentPortfolioEntity,
          InvestmentAllocationEntity,
          InvestmentHoldingEntity,
          InvestmentContributionEntity,
          ChallengeCompletionEntity,
        ],
        // Migrations are the source of truth (see src/database/). Never auto-sync a
        // money ledger's schema — a dropped/altered column should be a reviewed diff.
        synchronize: false,
      }),
    }),
    AuthenticationModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        accessToken: {
          // Non-null: ConfigModule's validationSchema already rejected a missing/short value at boot.
          key: config.get<string>("JWT_SECRET")!,
          issuer: config.get<string>("JWT_ISSUER"),
          audience: config.get<string>("JWT_AUDIENCE"),
          ttl: config.get<string>("JWT_ACCESS_TTL") as Duration,
        },
      }),
    }),
    EventEmitterModule.forRoot(),
    ScheduleModule.forRoot(),
    // Generous global default (every route); auth.controller.ts tightens signup/login/refresh
    // specifically, since those are the brute-force/credential-stuffing targets (Phase 7 OWASP
    // hardening pass — REQUIREMENTS.md §6 "standard OWASP hygiene").
    ThrottlerModule.forRoot([{ name: "default", ttl: 60_000, limit: 100 }]),
    IdentityModule,
    WalletModule,
    ContentModule,
    MarketDataModule,
    TradingSimulatorModule,
    JournalModule,
    RealtimeModule,
    AssessmentModule,
    DashboardModule,
    InvestmentSimulatorModule,
    ChallengesModule,
  ],
  controllers: [AppController],
  providers: [AppService, { provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
