import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("watchlists")
export class WatchlistEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid", name: "user_id" })
  userId!: string;

  @Column({ type: "text" })
  name!: string;
}
