import { describe, expect, it, vi } from "vitest";
import { ChallengesService } from "./challenges.service.js";

function createFakeRepository() {
  const rows: { id: string; userId: string; challengeSlug: string; completedAt: Date }[] = [];
  let nextId = 1;
  return {
    rows,
    repository: {
      findBy: vi.fn(async (where: { userId: string }) => rows.filter((r) => r.userId === where.userId)),
      findOneBy: vi.fn(async (where: { userId: string; challengeSlug: string }) =>
        rows.find((r) => r.userId === where.userId && r.challengeSlug === where.challengeSlug) ?? null,
      ),
      create: vi.fn((data: { userId: string; challengeSlug: string }) => ({
        id: `row-${nextId++}`,
        completedAt: new Date(),
        ...data,
      })),
      save: vi.fn(async (row: { id: string; userId: string; challengeSlug: string; completedAt: Date }) => {
        rows.push(row);
        return row;
      }),
    },
  };
}

describe("ChallengesService", () => {
  it("lists every authored challenge as not completed when the user has no activity", async () => {
    const { repository } = createFakeRepository();
    const trading = { listWatchlists: vi.fn(async () => []), listOrders: vi.fn(async () => []) };
    const investment = { hasDiversifiedPortfolio: vi.fn(async () => false) };
    const service = new ChallengesService(repository as never, trading as never, investment as never);

    const result = await service.listChallenges("user-1");
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((c) => !c.completed)).toBe(true);
  });

  it("auto-verifies and persists completion once a watchlist with an item exists", async () => {
    const { repository, rows } = createFakeRepository();
    const trading = {
      listWatchlists: vi.fn(async () => [{ id: "w1", name: "My list", items: [{ symbol: "AAA" }] }]),
      listOrders: vi.fn(async () => []),
    };
    const investment = { hasDiversifiedPortfolio: vi.fn(async () => false) };
    const service = new ChallengesService(repository as never, trading as never, investment as never);

    const result = await service.listChallenges("user-1");
    const watchlistChallenge = result.find((c) => c.slug === "build-first-watchlist")!;
    expect(watchlistChallenge.completed).toBe(true);
    expect(watchlistChallenge.completedAt).not.toBeNull();
    expect(rows).toHaveLength(1);

    // Calling again shouldn't re-verify/re-insert — the persisted row is now authoritative.
    await service.listChallenges("user-1");
    expect(rows).toHaveLength(1);
  });

  it("detects both market and limit order challenges independently from the same order list", async () => {
    const { repository } = createFakeRepository();
    const trading = {
      listWatchlists: vi.fn(async () => []),
      listOrders: vi.fn(async () => [{ orderType: "market" }, { orderType: "limit" }]),
    };
    const investment = { hasDiversifiedPortfolio: vi.fn(async () => false) };
    const service = new ChallengesService(repository as never, trading as never, investment as never);

    const result = await service.listChallenges("user-1");
    expect(result.find((c) => c.slug === "place-simulated-market-order")!.completed).toBe(true);
    expect(result.find((c) => c.slug === "place-simulated-limit-order")!.completed).toBe(true);
  });

  it("rejects self-reporting a challenge that is verified automatically", async () => {
    const { repository } = createFakeRepository();
    const trading = { listWatchlists: vi.fn(async () => []), listOrders: vi.fn(async () => []) };
    const investment = { hasDiversifiedPortfolio: vi.fn(async () => false) };
    const service = new ChallengesService(repository as never, trading as never, investment as never);

    await expect(service.completeChallenge("user-1", "build-first-watchlist")).rejects.toThrow(/verified automatically/i);
  });

  it("lets a user self-report a challenge with no automatic signal, idempotently", async () => {
    const { repository, rows } = createFakeRepository();
    const trading = { listWatchlists: vi.fn(async () => []), listOrders: vi.fn(async () => []) };
    const investment = { hasDiversifiedPortfolio: vi.fn(async () => false) };
    const service = new ChallengesService(repository as never, trading as never, investment as never);

    const first = await service.completeChallenge("user-1", "read-a-candlestick");
    expect(first.completed).toBe(true);
    const second = await service.completeChallenge("user-1", "read-a-candlestick");
    expect(second.completedAt).toBe(first.completedAt);
    expect(rows).toHaveLength(1);
  });

  it("rejects completing an unknown challenge slug", async () => {
    const { repository } = createFakeRepository();
    const trading = { listWatchlists: vi.fn(async () => []), listOrders: vi.fn(async () => []) };
    const investment = { hasDiversifiedPortfolio: vi.fn(async () => false) };
    const service = new ChallengesService(repository as never, trading as never, investment as never);

    await expect(service.completeChallenge("user-1", "not-a-real-challenge")).rejects.toThrow(/unknown challenge/i);
  });
});
