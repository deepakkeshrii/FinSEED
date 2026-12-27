import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

/**
 * One row per quiz submission. Lesson-embedded knowledge checks are small and authored
 * alongside their lesson in @finseed/content, so — unlike Phase 5's standalone
 * Knowledge Assessment question bank — individual question/option rows aren't persisted
 * here, only the graded outcome.
 */
@Entity("quiz_attempts")
@Index("quiz_attempts_user_id_lesson_slug_idx", ["userId", "lessonSlug"])
export class QuizAttemptEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid", name: "user_id" })
  userId!: string;

  @Column({ type: "text", name: "lesson_slug" })
  lessonSlug!: string;

  @Column({ type: "int" })
  score!: number;

  @Column({ type: "int", name: "total_questions" })
  totalQuestions!: number;

  @CreateDateColumn({ type: "timestamptz", name: "created_at" })
  createdAt!: Date;
}
