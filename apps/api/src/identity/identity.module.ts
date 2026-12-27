import "./identity.types.js";
import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthController } from "./auth.controller.js";
import { CredentialsService } from "./credentials.service.js";
import { IdentityService } from "./identity.service.js";
import { JwtAuth } from "./jwt-auth.provider.js";
import { TypeOrmRefreshTokenStore } from "./stores/typeorm-refresh-token.store.js";
import { RefreshTokenEntity, RefreshTokenFamilyRevocationEntity } from "./entities/refresh-token.entity.js";
import { UserEntity } from "./entities/user.entity.js";

@Module({
  imports: [TypeOrmModule.forFeature([UserEntity, RefreshTokenEntity, RefreshTokenFamilyRevocationEntity])],
  controllers: [AuthController],
  providers: [IdentityService, CredentialsService, JwtAuth, TypeOrmRefreshTokenStore],
  exports: [IdentityService],
})
export class IdentityModule {}
