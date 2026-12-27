import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("journal_entries")
export class JournalEntryEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid", name: "user_id" })
  userId!: string;

  @Column({ type: "uuid", name: "trade_id", nullable: true })
  tradeId!: string | null;

  @Column({ type: "text" })
  thesis!: string;

  @Column({ type: "text" })
  expectation!: string;

  @Column({ type: "text", name: "risk_plan" })
  riskPlan!: string;

  @Column({ type: "text", name: "exit_reasoning", nullable: true })
  exitReasoning!: string | null;

  @Column({ type: "text", nullable: true })
  outcome!: string | null;

  @Column({ type: "text", name: "lessons_learned", nullable: true })
  lessonsLearned!: string | null;

  @CreateDateColumn({ type: "timestamptz", name: "created_at" })
  createdAt!: Date;
}
