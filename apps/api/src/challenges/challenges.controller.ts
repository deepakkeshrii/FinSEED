import { Controller, Get, Param, Post } from "@nestjs/common";
import { CurrentUser } from "@nestjs/authentication";
import { ChallengesService } from "./challenges.service.js";

@Controller("challenges")
export class ChallengesController {
  constructor(private readonly challenges: ChallengesService) {}

  @Get()
  listChallenges(@CurrentUser("id") userId: string) {
    return this.challenges.listChallenges(userId);
  }

  @Post(":slug/complete")
  completeChallenge(@CurrentUser("id") userId: string, @Param("slug") slug: string) {
    return this.challenges.completeChallenge(userId, slug);
  }
}
