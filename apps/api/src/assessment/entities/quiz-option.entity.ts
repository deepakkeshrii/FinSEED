import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Entity("quiz_options")
@Index("quiz_options_question_id_idx", ["questionId"])
export class QuizOptionEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid", name: "question_id" })
  questionId!: string;

  @Column({ type: "text" })
  text!: string;

  @Column({ type: "boolean", name: "is_correct", default: false })
  isCorrect!: boolean;

  @Column({ type: "int", name: "order_index", default: 0 })
  orderIndex!: number;
}
