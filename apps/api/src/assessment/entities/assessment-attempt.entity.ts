import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

/**
 * The graded outcome of a standalone assessment submission. Named `assessment_attempts` (not
 * `quiz_attempts`, which ContentModule already owns for lesson-embedded knowledge checks) to
 * keep the two kinds of quiz attempt in separate tables, per ARCHITECTURE.md §3's module
 * boundary (each module owns its own tables).
 */
@Entity("assessment_attempts")
@Index("assessment_attempts_user_id_quiz_id_idx", ["userId", "quizId"])
export class AssessmentAttemptEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid", name: "user_id" })
  userId!: string;

  @Column({ type: "uuid", name: "quiz_id" })
  quizId!: string;

  @Column({ type: "int" })
  score!: number;

  @Column({ type: "int", name: "total_questions" })
  totalQuestions!: number;

  @CreateDateColumn({ type: "timestamptz", name: "created_at" })
  createdAt!: Date;
}
