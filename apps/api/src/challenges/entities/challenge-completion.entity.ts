import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

/** `challenge_slug` is a plain text key (no FK), same convention as `lesson_progress.lesson_slug`
 * — challenge definitions live in `packages/content`, not as rows in this database. */
@Entity("challenge_completions")
@Index("challenge_completions_user_id_slug_idx", ["userId", "challengeSlug"], { unique: true })
export class ChallengeCompletionEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid", name: "user_id" })
  userId!: string;

  @Column({ type: "text", name: "challenge_slug" })
  challengeSlug!: string;

  @CreateDateColumn({ type: "timestamptz", name: "completed_at" })
  completedAt!: Date;
}
