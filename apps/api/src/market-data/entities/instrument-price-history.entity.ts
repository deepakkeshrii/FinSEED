import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

/**
 * One row per (instrument, trading date): the official end-of-day OHLCV from NSE/BSE bhavcopy.
 * `source` is always `historical_official` today — the "simulated live" price (ARCHITECTURE.md
 * §5) is computed on demand from the latest row here and is never persisted as history, so this
 * table can never be mistaken for anything other than real, published exchange data.
 */
@Entity("instrument_price_history")
@Index("instrument_price_history_instrument_date_idx", ["instrumentId", "date"], { unique: true })
export class InstrumentPriceHistoryEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid", name: "instrument_id" })
  instrumentId!: string;

  @Column({ type: "date" })
  date!: string;

  @Column({ type: "numeric", precision: 12, scale: 2 })
  open!: string;

  @Column({ type: "numeric", precision: 12, scale: 2 })
  high!: string;

  @Column({ type: "numeric", precision: 12, scale: 2 })
  low!: string;

  @Column({ type: "numeric", precision: 12, scale: 2 })
  close!: string;

  @Column({ type: "bigint" })
  volume!: string;

  @Column({ type: "enum", enum: ["historical_official"], default: "historical_official" })
  source!: "historical_official";
}
