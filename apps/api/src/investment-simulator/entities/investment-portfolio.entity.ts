import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

/**
 * A user-named container for a long-horizon virtual portfolio — kept entirely separate from
 * TradingSimulatorModule's `orders`/`trades`/`holdings` (different wallet context, different
 * schema, different disclaimers), per ARCHITECTURE.md §6.
 */
@Entity("investment_portfolios")
@Index("investment_portfolios_user_id_idx", ["userId"])
export class InvestmentPortfolioEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid", name: "user_id" })
  userId!: string;

  @Column({ type: "text" })
  name!: string;

  @CreateDateColumn({ type: "timestamptz", name: "created_at" })
  createdAt!: Date;
}
