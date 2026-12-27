import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";
import type { WalletContext } from "@finseed/shared-types";

/**
 * One wallet per (user, context): trading-sim and investment-sim virtual rupees never
 * mix, so practising a strategy in one can't affect the balance of the other
 * (ARCHITECTURE.md §6).
 */
@Entity("wallets")
@Index("wallets_user_id_context_idx", ["userId", "context"], { unique: true })
export class WalletEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid", name: "user_id" })
  userId!: string;

  @Column({ type: "enum", enum: ["trading_sim", "investment_sim"] })
  context!: WalletContext;

  @Column({ type: "numeric", precision: 14, scale: 2, default: "0.00" })
  balance!: string;
}
