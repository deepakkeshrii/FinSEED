import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Entity("watchlist_items")
@Index("watchlist_items_watchlist_instrument_idx", ["watchlistId", "instrumentId"], { unique: true })
export class WatchlistItemEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid", name: "watchlist_id" })
  watchlistId!: string;

  @Column({ type: "uuid", name: "instrument_id" })
  instrumentId!: string;
}
