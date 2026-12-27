import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";
import type { Exchange, MarketCapBucket } from "@finseed/shared-types";

/**
 * The instrument catalog is populated by the bhavcopy ingestion job (BhavcopyIngestionService),
 * not hand-seeded — NSE's official daily bhavcopy already lists every traded equity symbol
 * (ARCHITECTURE.md §5). `sector` and `marketCapBucket` aren't in that feed, so they're enriched
 * from the curated, illustrative overlay in `packages/content` when a symbol matches; unmatched
 * symbols get `"unclassified"` rather than a guess.
 */
@Entity("instruments")
@Index("instruments_symbol_exchange_idx", ["symbol", "exchange"], { unique: true })
export class InstrumentEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "text" })
  symbol!: string;

  @Column({ type: "enum", enum: ["NSE", "BSE"] })
  exchange!: Exchange;

  @Column({ type: "text" })
  name!: string;

  @Column({ type: "text", default: "Unclassified" })
  sector!: string;

  @Column({ name: "market_cap_bucket", type: "enum", enum: ["large", "mid", "small", "unclassified"], default: "unclassified" })
  marketCapBucket!: MarketCapBucket;

  @Column({ type: "text", nullable: true })
  isin!: string | null;
}
