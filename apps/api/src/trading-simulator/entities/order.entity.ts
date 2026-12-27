import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from "typeorm";
import type { OrderSide, OrderStatus, OrderType } from "@finseed/shared-types";

/**
 * A market order is filled immediately at the current reference price (TradingSimulatorService)
 * and never sits `open`. A limit order starts `open` and is matched either immediately (if
 * already marketable) or later by RealtimeGateway's tick loop, which re-checks every open order
 * against the latest simulated price (ARCHITECTURE.md §3, §5).
 */
@Entity("orders")
@Index("orders_user_id_status_idx", ["userId", "status"])
@Index("orders_instrument_id_status_idx", ["instrumentId", "status"])
export class OrderEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid", name: "user_id" })
  userId!: string;

  @Column({ type: "uuid", name: "instrument_id" })
  instrumentId!: string;

  @Column({ type: "enum", enum: ["buy", "sell"] })
  side!: OrderSide;

  @Column({ type: "enum", enum: ["market", "limit"], name: "order_type" })
  orderType!: OrderType;

  @Column({ type: "int" })
  quantity!: number;

  @Column({ type: "numeric", precision: 12, scale: 2, name: "limit_price", nullable: true })
  limitPrice!: string | null;

  @Column({ type: "enum", enum: ["open", "filled", "cancelled", "rejected"], default: "open" })
  status!: OrderStatus;

  @CreateDateColumn({ type: "timestamptz", name: "created_at" })
  createdAt!: Date;

  @Column({ type: "timestamptz", name: "filled_at", nullable: true })
  filledAt!: Date | null;
}
