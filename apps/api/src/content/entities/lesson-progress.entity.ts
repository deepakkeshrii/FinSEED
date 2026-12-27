import { Column, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import type { LessonProgressStatus } from "@finseed/shared-types";

/**
 * `lessonSlug` has no FK: lessons live in the @finseed/content package, not a database
 * table (REQUIREMENTS.md §6 — content stays modular/editable data, not DB rows). The
 * service validates the slug against the content package before writing.
 */
@Entity("lesson_progress")
@Index("lesson_progress_user_id_lesson_slug_idx", ["userId", "lessonSlug"], { unique: true })
export class LessonProgressEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid", name: "user_id" })
  userId!: string;

  @Column({ type: "text", name: "lesson_slug" })
  lessonSlug!: string;

  @Column({ type: "enum", enum: ["not_started", "in_progress", "completed"], default: "not_started" })
  status!: LessonProgressStatus;

  @Column({ type: "timestamptz", name: "completed_at", nullable: true })
  completedAt!: Date | null;

  @UpdateDateColumn({ type: "timestamptz", name: "updated_at" })
  updatedAt!: Date;
}
