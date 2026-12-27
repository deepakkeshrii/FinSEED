import { Injectable } from "@nestjs/common";
import { PasswordHasher } from "@nestjs/authentication";
import { IdentityService } from "./identity.service.js";
import { UserEntity } from "./entities/user.entity.js";

@Injectable()
export class CredentialsService {
  constructor(
    private readonly identity: IdentityService,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  /** The user, or `null` for a wrong email or password. */
  async verify(email: string, password: string): Promise<UserEntity | null> {
    const found = await this.identity.findCredentialsByEmail(email);
    // verify() runs even without a match, so an unknown email takes as long as a wrong password.
    const valid = await this.passwordHasher.verify(password, found?.passwordHash);
    return valid && found ? found.user : null;
  }
}
