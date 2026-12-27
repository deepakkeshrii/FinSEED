import "dotenv/config";
import { describe, it, beforeAll, afterAll } from "vitest";
import { DataSource } from "typeorm";
import { AuthenticationStorage } from "@nestjs/authentication";
import { authenticationStoreContract } from "@nestjs/authentication/testing";
import { UserEntity } from "../entities/user.entity.js";
import { RefreshTokenEntity, RefreshTokenFamilyRevocationEntity } from "../entities/refresh-token.entity.js";
import { TypeOrmRefreshTokenStore } from "./typeorm-refresh-token.store.js";

/**
 * Runs the package's own store-contract cases against a real Postgres (DATABASE_URL).
 * `npm run test:integration` — not part of the default `npm test` run.
 */
describe("TypeOrmRefreshTokenStore", () => {
  let dataSource: DataSource;

  beforeAll(async () => {
    dataSource = new DataSource({
      type: "postgres",
      url: process.env.DATABASE_URL,
      entities: [UserEntity, RefreshTokenEntity, RefreshTokenFamilyRevocationEntity],
      synchronize: true,
      dropSchema: true,
    });
    await dataSource.initialize();
  });

  afterAll(() => dataSource.destroy());

  const create = () => {
    const storage = new AuthenticationStorage();
    const store = new TypeOrmRefreshTokenStore(
      dataSource.getRepository(RefreshTokenEntity),
      dataSource.getRepository(RefreshTokenFamilyRevocationEntity),
      dataSource,
      storage,
    );
    return { refreshTokens: store };
  };

  for (const testCase of authenticationStoreContract(create, { contracts: ["refreshTokens"] })) {
    it(testCase.name, () => testCase.run());
  }
});
