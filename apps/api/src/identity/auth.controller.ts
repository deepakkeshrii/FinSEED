import { Body, Controller, Get, HttpCode, Post, UnauthorizedException } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { CurrentUser, Public, RefreshTokenError, TokenService } from "@nestjs/authentication";
import {
  loginSchema,
  refreshTokenSchema,
  signupSchema,
  type AuthenticatedUser,
  type LoginInput,
  type RefreshTokenInput,
  type SignupInput,
} from "@finseed/shared-types";
import { CredentialsService } from "./credentials.service.js";
import { IdentityService } from "./identity.service.js";

@Controller("auth")
export class AuthController {
  constructor(
    private readonly identity: IdentityService,
    private readonly credentials: CredentialsService,
    private readonly tokens: TokenService,
  ) {}

  // Tighter than the app-wide default (ThrottlerModule.forRoot in app.module.ts) — these three
  // endpoints are the credential-stuffing/brute-force/account-enumeration targets.
  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post("signup")
  async signup(@Body({ schema: signupSchema }) body: SignupInput) {
    const user = await this.identity.createUser(body);
    return this.tokens.issue(user.id, { method: "password" });
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post("login")
  @HttpCode(200)
  async login(@Body({ schema: loginSchema }) body: LoginInput) {
    const user = await this.credentials.verify(body.email, body.password);
    if (!user) {
      throw new UnauthorizedException("Invalid email or password");
    }
    return this.tokens.issue(user.id, { method: "password" });
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post("refresh")
  @HttpCode(200)
  async refresh(@Body({ schema: refreshTokenSchema }) body: RefreshTokenInput) {
    try {
      return await this.tokens.refresh(body.refreshToken);
    } catch (error) {
      if (error instanceof RefreshTokenError) {
        throw new UnauthorizedException("Invalid or expired refresh token");
      }
      throw error;
    }
  }

  @Public()
  @Post("logout")
  @HttpCode(204)
  async logout(@Body({ schema: refreshTokenSchema }) body: RefreshTokenInput) {
    await this.tokens.revoke(body.refreshToken);
  }

  @Get("me")
  me(@CurrentUser() user: AuthenticatedUser) {
    return user;
  }
}
