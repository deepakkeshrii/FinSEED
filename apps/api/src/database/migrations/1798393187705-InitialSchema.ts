import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1798393187705 implements MigrationInterface {
    name = 'InitialSchema1798393187705'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TYPE "public"."users_role_enum" AS ENUM('user', 'admin', 'content_author')
        `);
        await queryRunner.query(`
            CREATE TABLE "users" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "email" text NOT NULL,
                "password_hash" text NOT NULL,
                "display_name" text NOT NULL,
                "role" "public"."users_role_enum" NOT NULL DEFAULT 'user',
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"),
                CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "refresh_tokens" (
                "id" text NOT NULL,
                "family_id" text NOT NULL,
                "user_id" uuid NOT NULL,
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL,
                "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL,
                "family_expires_at" TIMESTAMP WITH TIME ZONE NOT NULL,
                "used_at" TIMESTAMP WITH TIME ZONE,
                "claims" jsonb,
                CONSTRAINT "PK_7d8bee0204106019488c4c50ffa" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "refresh_tokens_user_id_idx" ON "refresh_tokens" ("user_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "refresh_tokens_family_id_idx" ON "refresh_tokens" ("family_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "refresh_token_family_revocations" (
                "family_id" text NOT NULL,
                "revoked_at" TIMESTAMP WITH TIME ZONE NOT NULL,
                CONSTRAINT "PK_6f5f19c83131d7208b9de7185e9" PRIMARY KEY ("family_id")
            )
        `);
        await queryRunner.query(`
            CREATE TYPE "public"."wallets_context_enum" AS ENUM('trading_sim', 'investment_sim')
        `);
        await queryRunner.query(`
            CREATE TABLE "wallets" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "user_id" uuid NOT NULL,
                "context" "public"."wallets_context_enum" NOT NULL,
                "balance" numeric(14, 2) NOT NULL DEFAULT '0.00',
                CONSTRAINT "PK_8402e5df5a30a229380e83e4f7e" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "wallets_user_id_context_idx" ON "wallets" ("user_id", "context")
        `);
        await queryRunner.query(`
            CREATE TYPE "public"."wallet_ledger_entries_type_enum" AS ENUM(
                'deposit_initial',
                'trade_debit',
                'trade_credit',
                'dividend_credit'
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "wallet_ledger_entries" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "wallet_id" uuid NOT NULL,
                "type" "public"."wallet_ledger_entries_type_enum" NOT NULL,
                "amount" numeric(14, 2) NOT NULL,
                "balance_after" numeric(14, 2) NOT NULL,
                "ref_type" text,
                "ref_id" text,
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_d18ec2600fc04a812dc53af2be1" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "wallet_ledger_entries_wallet_id_idx" ON "wallet_ledger_entries" ("wallet_id")
        `);
        await queryRunner.query(`
            CREATE TYPE "public"."lesson_progress_status_enum" AS ENUM('not_started', 'in_progress', 'completed')
        `);
        await queryRunner.query(`
            CREATE TABLE "lesson_progress" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "user_id" uuid NOT NULL,
                "lesson_slug" text NOT NULL,
                "status" "public"."lesson_progress_status_enum" NOT NULL DEFAULT 'not_started',
                "completed_at" TIMESTAMP WITH TIME ZONE,
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_e6223ebbc5f8f5fce40e0193de1" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "lesson_progress_user_id_lesson_slug_idx" ON "lesson_progress" ("user_id", "lesson_slug")
        `);
        await queryRunner.query(`
            CREATE TABLE "quiz_attempts" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "user_id" uuid NOT NULL,
                "lesson_slug" text NOT NULL,
                "score" integer NOT NULL,
                "total_questions" integer NOT NULL,
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_a84a93fb092359516dc5b325b90" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "quiz_attempts_user_id_lesson_slug_idx" ON "quiz_attempts" ("user_id", "lesson_slug")
        `);
        await queryRunner.query(`
            CREATE TYPE "public"."instruments_exchange_enum" AS ENUM('NSE', 'BSE')
        `);
        await queryRunner.query(`
            CREATE TYPE "public"."instruments_market_cap_bucket_enum" AS ENUM('large', 'mid', 'small', 'unclassified')
        `);
        await queryRunner.query(`
            CREATE TABLE "instruments" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "symbol" text NOT NULL,
                "exchange" "public"."instruments_exchange_enum" NOT NULL,
                "name" text NOT NULL,
                "sector" text NOT NULL DEFAULT 'Unclassified',
                "market_cap_bucket" "public"."instruments_market_cap_bucket_enum" NOT NULL DEFAULT 'unclassified',
                "isin" text,
                CONSTRAINT "PK_44d772c3199b38559c5fb666eb6" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "instruments_symbol_exchange_idx" ON "instruments" ("symbol", "exchange")
        `);
        await queryRunner.query(`
            CREATE TYPE "public"."instrument_price_history_source_enum" AS ENUM('historical_official')
        `);
        await queryRunner.query(`
            CREATE TABLE "instrument_price_history" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "instrument_id" uuid NOT NULL,
                "date" date NOT NULL,
                "open" numeric(12, 2) NOT NULL,
                "high" numeric(12, 2) NOT NULL,
                "low" numeric(12, 2) NOT NULL,
                "close" numeric(12, 2) NOT NULL,
                "volume" bigint NOT NULL,
                "source" "public"."instrument_price_history_source_enum" NOT NULL DEFAULT 'historical_official',
                CONSTRAINT "PK_8499f2d579129368ee9ee87e987" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "instrument_price_history_instrument_date_idx" ON "instrument_price_history" ("instrument_id", "date")
        `);
        await queryRunner.query(`
            CREATE TYPE "public"."instrument_fundamentals_snapshot_source_enum" AS ENUM('curated_illustrative')
        `);
        await queryRunner.query(`
            CREATE TABLE "instrument_fundamentals_snapshot" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "instrument_id" uuid NOT NULL,
                "as_of" date NOT NULL,
                "pe_ratio" numeric(10, 2),
                "eps" numeric(10, 2),
                "dividend_yield" numeric(6, 2),
                "source" "public"."instrument_fundamentals_snapshot_source_enum" NOT NULL DEFAULT 'curated_illustrative',
                "note" text NOT NULL,
                CONSTRAINT "PK_380156118a5cbcef277bbe65c02" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "instrument_fundamentals_snapshot_instrument_asof_idx" ON "instrument_fundamentals_snapshot" ("instrument_id", "as_of")
        `);
        await queryRunner.query(`
            CREATE TABLE "watchlists" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "user_id" uuid NOT NULL,
                "name" text NOT NULL,
                CONSTRAINT "PK_aa3c717b50a10f7a435c65eda5a" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "watchlist_items" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "watchlist_id" uuid NOT NULL,
                "instrument_id" uuid NOT NULL,
                CONSTRAINT "PK_0a02323c5cc02e094871f24062b" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "watchlist_items_watchlist_instrument_idx" ON "watchlist_items" ("watchlist_id", "instrument_id")
        `);
        await queryRunner.query(`
            CREATE TYPE "public"."orders_side_enum" AS ENUM('buy', 'sell')
        `);
        await queryRunner.query(`
            CREATE TYPE "public"."orders_order_type_enum" AS ENUM('market', 'limit')
        `);
        await queryRunner.query(`
            CREATE TYPE "public"."orders_status_enum" AS ENUM('open', 'filled', 'cancelled', 'rejected')
        `);
        await queryRunner.query(`
            CREATE TABLE "orders" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "user_id" uuid NOT NULL,
                "instrument_id" uuid NOT NULL,
                "side" "public"."orders_side_enum" NOT NULL,
                "order_type" "public"."orders_order_type_enum" NOT NULL,
                "quantity" integer NOT NULL,
                "limit_price" numeric(12, 2),
                "status" "public"."orders_status_enum" NOT NULL DEFAULT 'open',
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "filled_at" TIMESTAMP WITH TIME ZONE,
                CONSTRAINT "PK_710e2d4957aa5878dfe94e4ac2f" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "orders_instrument_id_status_idx" ON "orders" ("instrument_id", "status")
        `);
        await queryRunner.query(`
            CREATE INDEX "orders_user_id_status_idx" ON "orders" ("user_id", "status")
        `);
        await queryRunner.query(`
            CREATE TYPE "public"."trades_side_enum" AS ENUM('buy', 'sell')
        `);
        await queryRunner.query(`
            CREATE TYPE "public"."trades_provenance_enum" AS ENUM('HISTORICAL', 'SIMULATED')
        `);
        await queryRunner.query(`
            CREATE TABLE "trades" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "order_id" uuid NOT NULL,
                "instrument_id" uuid NOT NULL,
                "side" "public"."trades_side_enum" NOT NULL,
                "quantity" integer NOT NULL,
                "price" numeric(12, 2) NOT NULL,
                "provenance" "public"."trades_provenance_enum" NOT NULL,
                "realized_pnl" numeric(14, 2),
                "executed_at" TIMESTAMP WITH TIME ZONE NOT NULL,
                CONSTRAINT "PK_c6d7c36a837411ba5194dc58595" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "holdings" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "user_id" uuid NOT NULL,
                "instrument_id" uuid NOT NULL,
                "quantity" integer NOT NULL,
                "avg_price" numeric(12, 2) NOT NULL,
                CONSTRAINT "PK_df4e42f95014be15a4ccc8547c0" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "holdings_user_instrument_idx" ON "holdings" ("user_id", "instrument_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "journal_entries" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "user_id" uuid NOT NULL,
                "trade_id" uuid,
                "thesis" text NOT NULL,
                "expectation" text NOT NULL,
                "risk_plan" text NOT NULL,
                "exit_reasoning" text,
                "outcome" text,
                "lessons_learned" text,
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_a70368e64230434457c8d007ab3" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TYPE "public"."quizzes_scope_type_enum" AS ENUM('topic')
        `);
        await queryRunner.query(`
            CREATE TYPE "public"."quizzes_difficulty_enum" AS ENUM('beginner', 'intermediate', 'advanced')
        `);
        await queryRunner.query(`
            CREATE TABLE "quizzes" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "title" text NOT NULL,
                "description" text NOT NULL,
                "scope_type" "public"."quizzes_scope_type_enum" NOT NULL,
                "scope_id" text NOT NULL,
                "difficulty" "public"."quizzes_difficulty_enum" NOT NULL,
                CONSTRAINT "PK_b24f0f7662cf6b3a0e7dba0a1b4" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "quizzes_scope_difficulty_idx" ON "quizzes" ("scope_type", "scope_id", "difficulty")
        `);
        await queryRunner.query(`
            CREATE TABLE "quiz_questions" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "quiz_id" uuid NOT NULL,
                "question" text NOT NULL,
                "explanation" text NOT NULL,
                "order_index" integer NOT NULL DEFAULT '0',
                "remediation_lesson_slug" text,
                CONSTRAINT "PK_ec0447fd30d9f5c182e7653bfd3" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "quiz_questions_quiz_id_idx" ON "quiz_questions" ("quiz_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "quiz_options" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "question_id" uuid NOT NULL,
                "text" text NOT NULL,
                "is_correct" boolean NOT NULL DEFAULT false,
                "order_index" integer NOT NULL DEFAULT '0',
                CONSTRAINT "PK_9c59607f100085ab17f0f138926" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "quiz_options_question_id_idx" ON "quiz_options" ("question_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "assessment_attempts" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "user_id" uuid NOT NULL,
                "quiz_id" uuid NOT NULL,
                "score" integer NOT NULL,
                "total_questions" integer NOT NULL,
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_3761b6653b00f7df0ca4c1049ce" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "assessment_attempts_user_id_quiz_id_idx" ON "assessment_attempts" ("user_id", "quiz_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "quiz_answers" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "attempt_id" uuid NOT NULL,
                "question_id" uuid NOT NULL,
                "option_id" uuid NOT NULL,
                "is_correct" boolean NOT NULL,
                CONSTRAINT "PK_3fefbc8a840a41b6a15a4f9ca5e" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "quiz_answers_attempt_id_idx" ON "quiz_answers" ("attempt_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "investment_portfolios" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "user_id" uuid NOT NULL,
                "name" text NOT NULL,
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_1cb5ee8eb3cd0b51248abab9396" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "investment_portfolios_user_id_idx" ON "investment_portfolios" ("user_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "investment_allocations" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "portfolio_id" uuid NOT NULL,
                "instrument_id" uuid NOT NULL,
                "target_weight_percent" numeric(5, 2) NOT NULL,
                CONSTRAINT "PK_a8ee1e00562bf4e7e1c85b6e61e" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "investment_allocations_portfolio_instrument_idx" ON "investment_allocations" ("portfolio_id", "instrument_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "investment_holdings" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "portfolio_id" uuid NOT NULL,
                "instrument_id" uuid NOT NULL,
                "units" numeric(20, 8) NOT NULL,
                "avg_cost" numeric(12, 2) NOT NULL,
                CONSTRAINT "PK_2091fdb00bc8fd75df48865d0db" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "investment_holdings_portfolio_instrument_idx" ON "investment_holdings" ("portfolio_id", "instrument_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "investment_contributions" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "portfolio_id" uuid NOT NULL,
                "amount" numeric(12, 2) NOT NULL,
                "contributed_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_a44d55399f0240cd49d1a0a6e46" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "investment_contributions_portfolio_id_idx" ON "investment_contributions" ("portfolio_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "challenge_completions" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "user_id" uuid NOT NULL,
                "challenge_slug" text NOT NULL,
                "completed_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_02cdc0f2c385611ee53c90a38f8" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "challenge_completions_user_id_slug_idx" ON "challenge_completions" ("user_id", "challenge_slug")
        `);
        await queryRunner.query(`
            ALTER TABLE "wallet_ledger_entries"
            ADD CONSTRAINT "FK_4a3a591ddde4fb1dd7c7522c0e3" FOREIGN KEY ("wallet_id") REFERENCES "wallets"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "wallet_ledger_entries" DROP CONSTRAINT "FK_4a3a591ddde4fb1dd7c7522c0e3"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."challenge_completions_user_id_slug_idx"
        `);
        await queryRunner.query(`
            DROP TABLE "challenge_completions"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."investment_contributions_portfolio_id_idx"
        `);
        await queryRunner.query(`
            DROP TABLE "investment_contributions"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."investment_holdings_portfolio_instrument_idx"
        `);
        await queryRunner.query(`
            DROP TABLE "investment_holdings"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."investment_allocations_portfolio_instrument_idx"
        `);
        await queryRunner.query(`
            DROP TABLE "investment_allocations"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."investment_portfolios_user_id_idx"
        `);
        await queryRunner.query(`
            DROP TABLE "investment_portfolios"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."quiz_answers_attempt_id_idx"
        `);
        await queryRunner.query(`
            DROP TABLE "quiz_answers"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."assessment_attempts_user_id_quiz_id_idx"
        `);
        await queryRunner.query(`
            DROP TABLE "assessment_attempts"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."quiz_options_question_id_idx"
        `);
        await queryRunner.query(`
            DROP TABLE "quiz_options"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."quiz_questions_quiz_id_idx"
        `);
        await queryRunner.query(`
            DROP TABLE "quiz_questions"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."quizzes_scope_difficulty_idx"
        `);
        await queryRunner.query(`
            DROP TABLE "quizzes"
        `);
        await queryRunner.query(`
            DROP TYPE "public"."quizzes_difficulty_enum"
        `);
        await queryRunner.query(`
            DROP TYPE "public"."quizzes_scope_type_enum"
        `);
        await queryRunner.query(`
            DROP TABLE "journal_entries"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."holdings_user_instrument_idx"
        `);
        await queryRunner.query(`
            DROP TABLE "holdings"
        `);
        await queryRunner.query(`
            DROP TABLE "trades"
        `);
        await queryRunner.query(`
            DROP TYPE "public"."trades_provenance_enum"
        `);
        await queryRunner.query(`
            DROP TYPE "public"."trades_side_enum"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."orders_user_id_status_idx"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."orders_instrument_id_status_idx"
        `);
        await queryRunner.query(`
            DROP TABLE "orders"
        `);
        await queryRunner.query(`
            DROP TYPE "public"."orders_status_enum"
        `);
        await queryRunner.query(`
            DROP TYPE "public"."orders_order_type_enum"
        `);
        await queryRunner.query(`
            DROP TYPE "public"."orders_side_enum"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."watchlist_items_watchlist_instrument_idx"
        `);
        await queryRunner.query(`
            DROP TABLE "watchlist_items"
        `);
        await queryRunner.query(`
            DROP TABLE "watchlists"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."instrument_fundamentals_snapshot_instrument_asof_idx"
        `);
        await queryRunner.query(`
            DROP TABLE "instrument_fundamentals_snapshot"
        `);
        await queryRunner.query(`
            DROP TYPE "public"."instrument_fundamentals_snapshot_source_enum"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."instrument_price_history_instrument_date_idx"
        `);
        await queryRunner.query(`
            DROP TABLE "instrument_price_history"
        `);
        await queryRunner.query(`
            DROP TYPE "public"."instrument_price_history_source_enum"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."instruments_symbol_exchange_idx"
        `);
        await queryRunner.query(`
            DROP TABLE "instruments"
        `);
        await queryRunner.query(`
            DROP TYPE "public"."instruments_market_cap_bucket_enum"
        `);
        await queryRunner.query(`
            DROP TYPE "public"."instruments_exchange_enum"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."quiz_attempts_user_id_lesson_slug_idx"
        `);
        await queryRunner.query(`
            DROP TABLE "quiz_attempts"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."lesson_progress_user_id_lesson_slug_idx"
        `);
        await queryRunner.query(`
            DROP TABLE "lesson_progress"
        `);
        await queryRunner.query(`
            DROP TYPE "public"."lesson_progress_status_enum"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."wallet_ledger_entries_wallet_id_idx"
        `);
        await queryRunner.query(`
            DROP TABLE "wallet_ledger_entries"
        `);
        await queryRunner.query(`
            DROP TYPE "public"."wallet_ledger_entries_type_enum"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."wallets_user_id_context_idx"
        `);
        await queryRunner.query(`
            DROP TABLE "wallets"
        `);
        await queryRunner.query(`
            DROP TYPE "public"."wallets_context_enum"
        `);
        await queryRunner.query(`
            DROP TABLE "refresh_token_family_revocations"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."refresh_tokens_family_id_idx"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."refresh_tokens_user_id_idx"
        `);
        await queryRunner.query(`
            DROP TABLE "refresh_tokens"
        `);
        await queryRunner.query(`
            DROP TABLE "users"
        `);
        await queryRunner.query(`
            DROP TYPE "public"."users_role_enum"
        `);
    }

}
