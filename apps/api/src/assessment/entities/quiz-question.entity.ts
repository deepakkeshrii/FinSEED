import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Entity("quiz_questions")
@Index("quiz_questions_quiz_id_idx", ["quizId"])
export class QuizQuestionEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid", name: "quiz_id" })
  quizId!: string;

  @Column({ type: "text" })
  question!: string;

  /** Shown after grading, right or wrong — never sent to the client before a submission. */
  @Column({ type: "text" })
  explanation!: string;

  @Column({ type: "int", name: "order_index", default: 0 })
  orderIndex!: number;

  /** Plain-text lesson slug a wrong answer should link back to (no FK, same convention as
   * `lesson_progress.lesson_slug` — lessons aren't database rows). Null when a question isn't
   * tied to one specific lesson. */
  @Column({ type: "text", name: "remediation_lesson_slug", nullable: true })
  remediationLessonSlug!: string | null;
}
