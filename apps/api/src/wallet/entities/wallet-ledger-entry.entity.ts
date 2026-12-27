import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import type { LedgerEntryType } from "@finseed/shared-types";
import { WalletEntity } from "./wallet.entity.js";

/**
 * Append-only. Every balance change is a row here, written in the same Postgres
 * transaction as the `wallets.balance` update, so a crash mid-trade can't corrupt a
 * balance or lose its audit trail (REQUIREMENTS.md §6).
 */
@Entity("wallet_ledger_entries")
@Index("wallet_ledger_entries_wallet_id_idx", ["walletId"])
export class WalletLedgerEntryEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid", name: "wallet_id" })
  walletId!: string;

  @ManyToOne(() => WalletEntity, { onDelete: "CASCADE" })
  @JoinColumn({ name: "wallet_id" })
  wallet?: WalletEntity;

  @Column({
    type: "enum",
    enum: ["deposit_initial", "trade_debit", "trade_credit", "dividend_credit"],
  })
  type!: LedgerEntryType;

  @Column({ type: "numeric", precision: 14, scale: 2 })
  amount!: string;

  @Column({ type: "numeric", precision: 14, scale: 2, name: "balance_after" })
  balanceAfter!: string;

  @Column({ type: "text", name: "ref_type", nullable: true })
  refType!: string | null;

  @Column({ type: "text", name: "ref_id", nullable: true })
  refId!: string | null;

  @CreateDateColumn({ type: "timestamptz", name: "created_at" })
  createdAt!: Date;
}
