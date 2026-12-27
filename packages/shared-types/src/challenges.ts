/**
 * Scored on task completion, never on simulated profit (REQUIREMENTS.md §5.8) — a challenge must
 * not reward "trade more" behavior. `selfReported: false` challenges are verified automatically
 * from another module's real activity (ChallengesService); `true` ones are marked done by the
 * user, since the task (e.g. "read a candlestick") has no automatically-checkable signal.
 */
export interface ChallengeSnapshot {
  slug: string;
  title: string;
  concept: string;
  description: string;
  selfReported: boolean;
  completed: boolean;
  completedAt: string | null;
}
