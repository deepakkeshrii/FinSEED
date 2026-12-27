import { Column, Entity, Index, PrimaryColumn } from "typeorm";

/**
 * One row per issued refresh token, keyed by the SHA-256 hash of the token (never the
 * token itself — see TypeOrmRefreshTokenStore). Shape mirrors @nestjs/authentication's
 * `RefreshTokenRecord`, so the store is a thin mapping layer, not a translation.
 *
 * `userId` has no FK to `users`: @nestjs/authentication's own store-contract test
 * (`authenticationStoreContract`, run in typeorm-refresh-token.store.integration.spec.ts)
 * fabricates its own user ids that never exist in a `users` table, and the package is
 * deliberately storage/user-schema agnostic. The app is the only writer, and it only ever
 * issues tokens for ids it just looked up via IdentityService, so this stays safe without
 * a database-level constraint.
 */
@Entity("refresh_tokens")
@Index("refresh_tokens_family_id_idx", ["familyId"])
@Index("refresh_tokens_user_id_idx", ["userId"])
export class RefreshTokenEntity {
  @PrimaryColumn({ type: "text" })
  id!: string;

  @Column({ type: "text", name: "family_id" })
  familyId!: string;

  @Column({ type: "uuid", name: "user_id" })
  userId!: string;

  @Column({ type: "timestamptz", name: "created_at" })
  createdAt!: Date;

  @Column({ type: "timestamptz", name: "expires_at" })
  expiresAt!: Date;

  @Column({ type: "timestamptz", name: "family_expires_at" })
  familyExpiresAt!: Date;

  @Column({ type: "timestamptz", name: "used_at", nullable: true })
  usedAt!: Date | null;

  @Column({ type: "jsonb", nullable: true })
  claims!: Record<string, unknown> | null;
}

/**
 * Revocation is keyed by family, not by token: a family must stay revoked even for a
 * token saved *after* the revocation (see RefreshTokenStore's interface contract), so
 * this can't be a column on refresh_tokens rows that may not exist yet.
 */
@Entity("refresh_token_family_revocations")
export class RefreshTokenFamilyRevocationEntity {
  @PrimaryColumn({ type: "text", name: "family_id" })
  familyId!: string;

  @Column({ type: "timestamptz", name: "revoked_at" })
  revokedAt!: Date;
}
