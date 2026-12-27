import { ConflictException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { PasswordHasher } from "@nestjs/authentication";
import { Repository } from "typeorm";
import type { AuthenticatedUser, SignupInput } from "@finseed/shared-types";
import { UserEntity } from "./entities/user.entity.js";

export interface UserCredentials {
  user: UserEntity;
  passwordHash: string;
}

@Injectable()
export class IdentityService {
  constructor(
    @InjectRepository(UserEntity) private readonly users: Repository<UserEntity>,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async createUser(input: SignupInput): Promise<UserEntity> {
    const existing = await this.users.findOneBy({ email: input.email });
    if (existing) {
      throw new ConflictException("An account with this email already exists");
    }
    const user = this.users.create({
      email: input.email,
      displayName: input.displayName,
      passwordHash: await this.passwordHasher.hash(input.password),
      role: "user",
    });
    return this.users.save(user);
  }

  findById(id: string): Promise<UserEntity | null> {
    return this.users.findOneBy({ id });
  }

  async findCredentialsByEmail(email: string): Promise<UserCredentials | null> {
    const user = await this.users.findOneBy({ email });
    return user ? { user, passwordHash: user.passwordHash } : null;
  }

  static toAuthenticatedUser(user: UserEntity): AuthenticatedUser {
    return {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
    };
  }
}
