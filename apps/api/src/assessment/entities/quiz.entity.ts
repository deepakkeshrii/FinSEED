import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";
import type { QuizDifficulty, QuizScopeType } from "@finseed/shared-types";

/**
 * A standalone, topic-based assessment — distinct from a lesson's small embedded knowledge
 * check (ContentModule's `quiz_attempts`, scored against `packages/content` data). These are
 * real rows, seeded by `scripts/seed-assessments.ts`, so a future non-developer content editor
 * can add/update questions without a code change (ARCHITECTURE.md §6).
 */
@Entity("quizzes")
@Index("quizzes_scope_difficulty_idx", ["scopeType", "scopeId", "difficulty"], { unique: true })
export class QuizEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "text" })
  title!: string;

  @Column({ type: "text" })
  description!: string;

  @Column({ type: "enum", enum: ["topic"], name: "scope_type" })
  scopeType!: QuizScopeType;

  /** A `packages/content` course slug today (no FK — content isn't a database table, same
   * convention as `lesson_progress.lesson_slug`). */
  @Column({ type: "text", name: "scope_id" })
  scopeId!: string;

  @Column({ type: "enum", enum: ["beginner", "intermediate", "advanced"] })
  difficulty!: QuizDifficulty;
}
