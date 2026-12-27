import { Injectable } from "@nestjs/common";
import { AuthenticationRegistry, JwtBearerProvider } from "@nestjs/authentication";
import type { JwtClaims } from "@nestjs/authentication";
import type { AuthenticatedUser } from "@finseed/shared-types";
import { IdentityService } from "./identity.service.js";

@Injectable()
export class JwtAuth extends JwtBearerProvider<AuthenticatedUser> {
  constructor(
    private readonly identity: IdentityService,
    registry: AuthenticationRegistry,
  ) {
    super(); // verifies tokens signed with the module's own `accessToken` options
    registry.registerProvider(this);
  }

  async validate({ sub }: JwtClaims): Promise<AuthenticatedUser | null> {
    if (!sub) return null;
    const user = await this.identity.findById(sub);
    return user ? IdentityService.toAuthenticatedUser(user) : null;
  }
}
