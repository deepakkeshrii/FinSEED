import "dotenv/config";
import { DataSource, type DataSourceOptions } from "typeorm";
import { UserEntity } from "../identity/entities/user.entity.js";
import { RefreshTokenEntity, RefreshTokenFamilyRevocationEntity } from "../identity/entities/refresh-token.entity.js";
import { WalletEntity } from "../wallet/entities/wallet.entity.js";
import { WalletLedgerEntryEntity } from "../wallet/entities/wallet-ledger-entry.entity.js";
import { LessonProgressEntity } from "../content/entities/lesson-progress.entity.js";
import { QuizAttemptEntity } from "../content/entities/quiz-attempt.entity.js";
import { InstrumentEntity } from "../market-data/entities/instrument.entity.js";
import { InstrumentPriceHistoryEntity } from "../market-data/entities/instrument-price-history.entity.js";
import { InstrumentFundamentalsSnapshotEntity } from "../market-data/entities/instrument-fundamentals-snapshot.entity.js";
import { WatchlistEntity } from "../trading-simulator/entities/watchlist.entity.js";
import { WatchlistItemEntity } from "../trading-simulator/entities/watchlist-item.entity.js";
import { OrderEntity } from "../trading-simulator/entities/order.entity.js";
import { TradeEntity } from "../trading-simulator/entities/trade.entity.js";
import { HoldingEntity } from "../trading-simulator/entities/holding.entity.js";
import { JournalEntryEntity } from "../journal/entities/journal-entry.entity.js";
import { QuizEntity } from "../assessment/entities/quiz.entity.js";
import { QuizQuestionEntity } from "../assessment/entities/quiz-question.entity.js";
import { QuizOptionEntity } from "../assessment/entities/quiz-option.entity.js";
import { AssessmentAttemptEntity } from "../assessment/entities/assessment-attempt.entity.js";
import { QuizAnswerEntity } from "../assessment/entities/quiz-answer.entity.js";
import { InvestmentPortfolioEntity } from "../investment-simulator/entities/investment-portfolio.entity.js";
import { InvestmentAllocationEntity } from "../investment-simulator/entities/investment-allocation.entity.js";
import { InvestmentHoldingEntity } from "../investment-simulator/entities/investment-holding.entity.js";
import { InvestmentContributionEntity } from "../investment-simulator/entities/investment-contribution.entity.js";
import { ChallengeCompletionEntity } from "../challenges/entities/challenge-completion.entity.js";

/**
 * Used only by the TypeORM CLI (`npm run migration:generate|run|revert`, via `tsx`), never
 * by the running app — Nest's own TypeOrmModule.forRootAsync (app.module.ts) owns the
 * runtime connection. Kept separate because migrations can't use Nest's DI.
 */
export const dataSourceOptions = {
  type: "postgres",
  url: process.env.DATABASE_URL,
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
  migrations: ["src/database/migrations/*.ts"],
} satisfies DataSourceOptions;

export default new DataSource(dataSourceOptions);
