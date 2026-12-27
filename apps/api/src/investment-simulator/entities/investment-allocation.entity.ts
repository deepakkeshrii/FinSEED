import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

/** The user's intended split of future contributions across instruments. Setting allocations
 * replaces the whole set for a portfolio — see InvestmentSimulatorService.setAllocations. */
@Entity("investment_allocations")
@Index("investment_allocations_portfolio_instrument_idx", ["portfolioId", "instrumentId"], { unique: true })
export class InvestmentAllocationEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid", name: "portfolio_id" })
  portfolioId!: string;

  @Column({ type: "uuid", name: "instrument_id" })
  instrumentId!: string;

  @Column({ type: "numeric", precision: 5, scale: 2, name: "target_weight_percent" })
  targetWeightPercent!: string;
}
