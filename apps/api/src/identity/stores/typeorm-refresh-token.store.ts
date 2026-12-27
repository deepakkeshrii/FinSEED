import { Injectable } from "@nestjs/common";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import { AuthenticationStorage } from "@nestjs/authentication";
import type { RefreshTokenRecord, RefreshTokenStore } from "@nestjs/authentication";
import { DataSource, IsNull, LessThan, Repository } from "typeorm";
import type { QueryDeepPartialEntity } from "typeorm/query-builder/QueryPartialEntity.js";
import { RefreshTokenEntity, RefreshTokenFamilyRevocationEntity } from "../entities/refresh-token.entity.js";

/**
 * Persists @nestjs/authentication's refresh-token family for JwtAuth. Only `refreshTokens`
 * is registered with AuthenticationStorage — FinSEED uses no sessions, MFA, magic
 * links, OIDC or email-token flows, so those contracts stay on the (unused) in-memory
 * default rather than needing eight tables for features we don't ship.
 */
@Injectable()
export class TypeOrmRefreshTokenStore implements RefreshTokenStore {
  constructor(
    @InjectRepository(RefreshTokenEntity)
    private readonly tokens: Repository<RefreshTokenEntity>,
    @InjectRepository(RefreshTokenFamilyRevocationEntity)
    private readonly revocations: Repository<RefreshTokenFamilyRevocationEntity>,
    @InjectDataSource()
    private readonly dataSource: DataSource,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ refreshTokens: this });
  }

  async getRefreshToken(id: string): Promise<RefreshTokenRecord | undefined> {
    const row = await this.tokens.findOneBy({ id });
    if (!row) return undefined;
    return {
      id: row.id,
      familyId: row.familyId,
      userId: row.userId,
      createdAt: row.createdAt,
      expiresAt: row.expiresAt,
      familyExpiresAt: row.familyExpiresAt,
      usedAt: row.usedAt ?? undefined,
      claims: row.claims ?? undefined,
    };
  }

  async saveRefreshToken(record: RefreshTokenRecord): Promise<void> {
    // Housekeeping: a family whose absolute lifetime passed has nothing left to revoke.
    await this.tokens.delete({ familyExpiresAt: LessThan(new Date()) });
    const row: QueryDeepPartialEntity<RefreshTokenEntity> = {
      id: record.id,
      familyId: record.familyId,
      userId: record.userId,
      createdAt: record.createdAt,
      expiresAt: record.expiresAt,
      familyExpiresAt: record.familyExpiresAt,
      usedAt: record.usedAt ?? null,
      // TypeORM's QueryDeepPartialEntity can't express a jsonb column typed as a bare
      // Record<string, unknown> index signature; the runtime value is already correct.
      claims: (record.claims ?? null) as unknown as QueryDeepPartialEntity<RefreshTokenEntity>["claims"],
    };
    await this.tokens.insert(row);
  }

  async markRefreshTokenUsed(id: string, at: Date): Promise<boolean> {
    // One conditional UPDATE: of several concurrent callers, exactly one sees affected > 0.
    const result = await this.tokens.update({ id, usedAt: IsNull() }, { usedAt: at });
    return (result.affected ?? 0) > 0;
  }

  async revokeRefreshTokenFamily(familyId: string): Promise<void> {
    await this.revocations.upsert({ familyId, revokedAt: new Date() }, ["familyId"]);
  }

  async isRefreshTokenFamilyRevoked(familyId: string): Promise<boolean> {
    return this.revocations.existsBy({ familyId });
  }

  async revokeUserRefreshTokens(userId: string): Promise<void> {
    // Every family the user has a token in right now — one insert-select, not N round trips.
    await this.dataSource.query(
      `INSERT INTO refresh_token_family_revocations (family_id, revoked_at)
       SELECT DISTINCT family_id, now() FROM refresh_tokens WHERE user_id = $1
       ON CONFLICT (family_id) DO NOTHING`,
      [userId],
    );
  }
}
