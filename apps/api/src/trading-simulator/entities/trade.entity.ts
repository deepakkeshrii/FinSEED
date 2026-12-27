import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";
import type { DataProvenance, OrderSide } from "@finseed/shared-types";

/**
 * One row per fill. `provenance` records whether the fill price came from the simulated ticker
 * or a historical close (ARCHITECTURE.md §7) — never LIVE; the DB-level enum only allows those
 * two values, narrower than the full `DataProvenance` union this column is typed with.
 */
@Entity("trades")
export class TradeEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid", name: "order_id" })
  orderId!: string;

  @Column({ type: "uuid", name: "instrument_id" })
  instrumentId!: string;

  @Column({ type: "enum", enum: ["buy", "sell"] })
  side!: OrderSide;

  @Column({ type: "int" })
  quantity!: number;

  @Column({ type: "numeric", precision: 12, scale: 2 })
  price!: string;

  @Column({ type: "enum", enum: ["HISTORICAL", "SIMULATED"] })
  provenance!: DataProvenance;

  /** Only set for a sell: the gain/loss against the holding's average cost at the moment of sale (packages/financial-calc's applySellToHolding). Null for a buy — there's nothing realized yet. */
  @Column({ type: "numeric", precision: 14, scale: 2, name: "realized_pnl", nullable: true })
  realizedPnl!: string | null;

  @Column({ type: "timestamptz", name: "executed_at" })
  executedAt!: Date;
}
