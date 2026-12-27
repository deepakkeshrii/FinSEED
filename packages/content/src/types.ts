export type Level = 1 | 2 | 3 | 4 | 5;

/** A single-answer multiple-choice question: the lesson's "knowledge check" (REQUIREMENTS.md §3). */
export interface QuizQuestionContent {
  question: string;
  options: string[];
  correctOptionIndex: number;
  /** Why the correct option is correct — shown after the learner submits an answer, right or wrong. */
  explanation: string;
}

/**
 * Every field here is required: the type itself is the enforcement of the 8-part lesson
 * contract in REQUIREMENTS.md §3 (simple explanation → real-world analogy → Indian-market
 * example → demonstration → knowledge check → practice exercise → common mistakes → risk
 * explanation). A lesson missing a part fails to compile, not just a runtime content-schema
 * check.
 */
export interface LessonContent {
  slug: string;
  courseSlug: string;
  level: Level;
  orderIndex: number;
  title: string;
  simpleExplanation: string;
  realWorldAnalogy: string;
  indianMarketExample: string;
  demonstration: string;
  knowledgeCheck: QuizQuestionContent[];
  practiceExercise: string;
  commonMistakes: string[];
  riskExplanation: string;
  /** Glossary slugs this lesson introduces or leans on — validated to exist in content.spec.ts. */
  glossaryTermSlugs: string[];
}

export interface CourseContent {
  slug: string;
  level: Level;
  title: string;
  summary: string;
}

export interface GlossaryTermContent {
  slug: string;
  term: string;
  definition: string;
}

/**
 * Hand-curated, illustrative-only overlay for well-known NSE large/mid-cap names — never live
 * data (ARCHITECTURE.md §5). Used two ways: (1) enriches the instrument catalog with sector and
 * market-cap bucket, which the official bhavcopy feed does not carry; (2) seeds
 * `instrument_fundamentals_snapshot` rows the MarketDataModule ingestion job writes. `note` is
 * the disclaimer shown next to any fundamentals figure drawn from this data.
 */
export interface MarketFundamentalsContent {
  symbol: string;
  exchange: "NSE" | "BSE";
  name: string;
  sector: string;
  marketCapBucket: "large" | "mid" | "small";
  peRatio: number | null;
  eps: number | null;
  dividendYield: number | null;
  note: string;
}

/**
 * A discrete, concept-anchored task (REQUIREMENTS.md §5.8) — static authored content, like a
 * lesson, since the task itself never varies per user; only its completion is per-user state
 * (ChallengesModule's `challenge_completions` table).
 */
export interface ChallengeContent {
  slug: string;
  title: string;
  concept: string;
  description: string;
  /** false: ChallengesService verifies completion automatically from another module's real
   * activity. true: no automatic signal exists, so the user marks it done themselves. */
  selfReported: boolean;
}

/**
 * "Real-World Readiness Guidance" (REQUIREMENTS.md §5.9) — purely educational, no per-user state
 * at all (no progress tracking, no quiz), so unlike lessons there is no backend module: this
 * content is rendered directly by `apps/web`, the same "static data bundled at build time"
 * pattern ARCHITECTURE.md §2 describes for Learning Academy content. Hard constraints this
 * content must honor: never claim finishing FinSEED guarantees investment success, never
 * hand off user data to any broker, and any named platform is mentioned only as
 * factual/comparative framing, never a referral.
 */
export interface GuidanceSection {
  heading: string;
  body: string;
}

export interface GuidanceArticleContent {
  slug: string;
  title: string;
  summary: string;
  sections: GuidanceSection[];
  keyTakeaways: string[];
}
