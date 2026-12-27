import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

/** Per-question detail for one assessment attempt — the attempt row itself only needs a score
 * summary, but remediation and review screens need to know exactly what was answered. */
@Entity("quiz_answers")
@Index("quiz_answers_attempt_id_idx", ["attemptId"])
export class QuizAnswerEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid", name: "attempt_id" })
  attemptId!: string;

  @Column({ type: "uuid", name: "question_id" })
  questionId!: string;

  @Column({ type: "uuid", name: "option_id" })
  optionId!: string;

  @Column({ type: "boolean", name: "is_correct" })
  isCorrect!: boolean;
}
