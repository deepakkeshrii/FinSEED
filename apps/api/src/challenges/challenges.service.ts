import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { challenges, getChallengeBySlug } from "@finseed/content";
import type { ChallengeSnapshot } from "@finseed/shared-types";
import { TradingSimulatorService } from "../trading-simulator/trading-simulator.service.js";
import { InvestmentSimulatorService } from "../investment-simulator/investment-simulator.service.js";
import { ChallengeCompletionEntity } from "./entities/challenge-completion.entity.js";

const DIVERSIFIED_PORTFOLIO_MIN_INSTRUMENTS = 4;

/**
 * Challenges are scored on real completion/correctness, never on simulated profit
 * (REQUIREMENTS.md §5.8): four of the nine challenges are verified automatically from another
 * module's actual activity (never from a self-report), so they can't be gamed by just clicking
 * "done." The rest have no automatically-checkable signal and rely on the user's own honesty —
 * appropriate for a learning tool, not a security boundary.
 */
@Injectable()
export class ChallengesService {
  private readonly verifiers: Record<string, (userId: string) => Promise<boolean>> = {
    "build-first-watchlist": async (userId) => {
      const watchlists = await this.trading.listWatchlists(userId);
      return watchlists.some((w) => w.items.length > 0);
    },
    "build-diversified-portfolio": (userId) =>
      this.investment.hasDiversifiedPortfolio(userId, DIVERSIFIED_PORTFOLIO_MIN_INSTRUMENTS),
    "place-simulated-market-order": async (userId) => {
      const orders = await this.trading.listOrders(userId);
      return orders.some((o) => o.orderType === "market");
    },
    "place-simulated-limit-order": async (userId) => {
      const orders = await this.trading.listOrders(userId);
      return orders.some((o) => o.orderType === "limit");
    },
  };

  constructor(
    @InjectRepository(ChallengeCompletionEntity) private readonly completions: Repository<ChallengeCompletionEntity>,
    private readonly trading: TradingSimulatorService,
    private readonly investment: InvestmentSimulatorService,
  ) {}

  async listChallenges(userId: string): Promise<ChallengeSnapshot[]> {
    const rows = await this.completions.findBy({ userId });
    const completedAtBySlug = new Map(rows.map((r) => [r.challengeSlug, r.completedAt]));

    return Promise.all(
      challenges.map(async (challenge) => {
        let completedAt = completedAtBySlug.get(challenge.slug) ?? null;
        const verifier = this.verifiers[challenge.slug];
        if (!completedAt && verifier) {
          const verified = await verifier(userId);
          if (verified) {
            completedAt = await this.recordCompletion(userId, challenge.slug);
          }
        }
        return {
          slug: challenge.slug,
          title: challenge.title,
          concept: challenge.concept,
          description: challenge.description,
          selfReported: challenge.selfReported,
          completed: completedAt !== null,
          completedAt: completedAt ? completedAt.toISOString() : null,
        };
      }),
    );
  }

  async completeChallenge(userId: string, slug: string): Promise<ChallengeSnapshot> {
    const challenge = getChallengeBySlug(slug);
    if (!challenge) {
      throw new NotFoundException(`Unknown challenge "${slug}"`);
    }
    if (!challenge.selfReported) {
      throw new BadRequestException(`"${challenge.title}" is verified automatically and can't be marked done manually`);
    }
    const existing = await this.completions.findOneBy({ userId, challengeSlug: slug });
    const completedAt = existing?.completedAt ?? (await this.recordCompletion(userId, slug));
    return {
      slug: challenge.slug,
      title: challenge.title,
      concept: challenge.concept,
      description: challenge.description,
      selfReported: challenge.selfReported,
      completed: true,
      completedAt: completedAt.toISOString(),
    };
  }

  /** Insert, tolerating the rare race of two concurrent requests both verifying true for the
   * same user+challenge at once — the unique index means only one insert wins; the loser just
   * reads back what the winner wrote. */
  private async recordCompletion(userId: string, slug: string): Promise<Date> {
    try {
      const row = this.completions.create({ userId, challengeSlug: slug });
      await this.completions.save(row);
      return row.completedAt;
    } catch (error) {
      const existing = await this.completions.findOneBy({ userId, challengeSlug: slug });
      if (existing) return existing.completedAt;
      throw error;
    }
  }
}
