import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

/** Audit trail of money contributed into a portfolio — alongside WalletModule's own ledger entry
 * for the same debit, this is the portfolio-scoped view a user sees in the Investment Simulator UI. */
@Entity("investment_contributions")
@Index("investment_contributions_portfolio_id_idx", ["portfolioId"])
export class InvestmentContributionEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid", name: "portfolio_id" })
  portfolioId!: string;

  @Column({ type: "numeric", precision: 12, scale: 2 })
  amount!: string;

  @CreateDateColumn({ type: "timestamptz", name: "contributed_at" })
  contributedAt!: Date;
}
