import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

/**
 * Illustrative-only fundamentals, sourced from the curated overlay in `packages/content`
 * (`marketFundamentals`), never from a live or paid data feed (ARCHITECTURE.md §5).
 * `note` is the exact disclaimer string to render beside any figure drawn from this table.
 */
@Entity("instrument_fundamentals_snapshot")
@Index("instrument_fundamentals_snapshot_instrument_asof_idx", ["instrumentId", "asOf"], { unique: true })
export class InstrumentFundamentalsSnapshotEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid", name: "instrument_id" })
  instrumentId!: string;

  @Column({ type: "date", name: "as_of" })
  asOf!: string;

  @Column({ type: "numeric", precision: 10, scale: 2, name: "pe_ratio", nullable: true })
  peRatio!: string | null;

  @Column({ type: "numeric", precision: 10, scale: 2, nullable: true })
  eps!: string | null;

  @Column({ type: "numeric", precision: 6, scale: 2, name: "dividend_yield", nullable: true })
  dividendYield!: string | null;

  @Column({ type: "enum", enum: ["curated_illustrative"], default: "curated_illustrative" })
  source!: "curated_illustrative";

  @Column({ type: "text" })
  note!: string;
}
