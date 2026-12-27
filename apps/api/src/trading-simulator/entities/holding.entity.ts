import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

/** One row per (user, instrument) currently held; deleted once quantity reaches zero so an empty holding never lingers. */
@Entity("holdings")
@Index("holdings_user_instrument_idx", ["userId", "instrumentId"], { unique: true })
export class HoldingEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid", name: "user_id" })
  userId!: string;

  @Column({ type: "uuid", name: "instrument_id" })
  instrumentId!: string;

  @Column({ type: "int" })
  quantity!: number;

  @Column({ type: "numeric", precision: 12, scale: 2, name: "avg_price" })
  avgPrice!: string;
}
