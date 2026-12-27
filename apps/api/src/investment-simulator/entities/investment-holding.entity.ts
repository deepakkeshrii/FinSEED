import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

/** Fractional-unit holding built up by contributions — see `@finseed/financial-calc`'s
 * `investment-holdings.ts` for the weighted-average-cost math (Decimal-precision units, not the
 * whole-share `number` quantity TradingSimulatorModule's `holdings` table uses). */
@Entity("investment_holdings")
@Index("investment_holdings_portfolio_instrument_idx", ["portfolioId", "instrumentId"], { unique: true })
export class InvestmentHoldingEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid", name: "portfolio_id" })
  portfolioId!: string;

  @Column({ type: "uuid", name: "instrument_id" })
  instrumentId!: string;

  @Column({ type: "numeric", precision: 20, scale: 8 })
  units!: string;

  @Column({ type: "numeric", precision: 12, scale: 2, name: "avg_cost" })
  avgCost!: string;
}
