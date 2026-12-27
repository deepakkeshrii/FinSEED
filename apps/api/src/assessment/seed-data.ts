import type { QuizDifficulty } from "@finseed/shared-types";

export interface SeedQuizOption {
  text: string;
  isCorrect: boolean;
}

export interface SeedQuizQuestion {
  question: string;
  explanation: string;
  remediationLessonSlug: string | null;
  options: SeedQuizOption[];
}

export interface SeedQuiz {
  title: string;
  description: string;
  scopeId: string;
  difficulty: QuizDifficulty;
  questions: SeedQuizQuestion[];
}

/**
 * Authored content for the standalone Knowledge Assessments. Unlike `packages/content`'s
 * lesson-embedded quizzes, these become real `quizzes`/`quiz_questions`/`quiz_options` rows
 * (ARCHITECTURE.md §6) — this file is only the seed source, loaded once by
 * `npm run seed:assessments --workspace apps/api`, not imported at runtime by either app.
 * `scopeId` matches a `packages/content` course slug so remediation links are meaningful.
 */
export const seedQuizzes: SeedQuiz[] = [
  {
    title: "Stock Market Basics",
    description: "Checks the Level 1 fundamentals: what investing is, what a share is, and how Indian exchanges and accounts fit together.",
    scopeId: "level-1-complete-beginner",
    difficulty: "beginner",
    questions: [
      {
        question: "You buy one share of a company. What have you actually bought?",
        explanation: "A share is a small unit of ownership in a company — you own a tiny slice of its assets, profits and voting rights, not a loan to the company.",
        remediationLessonSlug: "what-is-a-share",
        options: [
          { text: "A tiny ownership stake in the company", isCorrect: true },
          { text: "A loan you've given the company that it must repay with interest", isCorrect: false },
          { text: "A guaranteed fixed monthly payout from the company", isCorrect: false },
          { text: "A coupon for the company's products", isCorrect: false },
        ],
      },
      {
        question: "Why does a company issue shares to the public in the first place?",
        explanation: "Companies sell ownership stakes to raise capital — money to grow the business — without taking on debt that has to be repaid on a fixed schedule.",
        remediationLessonSlug: "why-do-companies-issue-shares",
        options: [
          { text: "To raise money for the business without borrowing it as debt", isCorrect: true },
          { text: "Because the government requires every company to sell shares", isCorrect: false },
          { text: "To avoid ever having to pay any taxes", isCorrect: false },
          { text: "To guarantee the founders a fixed salary", isCorrect: false },
        ],
      },
      {
        question: "What are NSE and BSE?",
        explanation: "NSE (National Stock Exchange) and BSE (Bombay Stock Exchange) are India's two main stock exchanges — regulated marketplaces where shares are bought and sold.",
        remediationLessonSlug: "what-are-nse-and-bse",
        options: [
          { text: "India's two major stock exchanges", isCorrect: true },
          { text: "Two mutual fund companies", isCorrect: false },
          { text: "Government tax departments", isCorrect: false },
          { text: "Types of bank accounts", isCorrect: false },
        ],
      },
      {
        question: "What does a demat account do?",
        explanation: "A demat (dematerialized) account holds your shares electronically, the same way a bank account holds your money, instead of as physical paper share certificates.",
        remediationLessonSlug: "what-is-a-demat-account",
        options: [
          { text: "Holds the shares you own in electronic form", isCorrect: true },
          { text: "Pays you a fixed rate of interest every month", isCorrect: false },
          { text: "Is required only for buying mutual funds, never shares", isCorrect: false },
          { text: "Is the same thing as a savings bank account", isCorrect: false },
        ],
      },
      {
        question: "What is a trading account used for?",
        explanation: "A trading account is what you use to place buy/sell orders on the stock exchange; it works together with a demat account, which actually holds the shares.",
        remediationLessonSlug: "what-is-a-trading-account",
        options: [
          { text: "Placing buy and sell orders on the stock exchange", isCorrect: true },
          { text: "Storing physical share certificates", isCorrect: false },
          { text: "Filing your annual income tax return", isCorrect: false },
          { text: "Guaranteeing a fixed return on your investment", isCorrect: false },
        ],
      },
      {
        question: "NIFTY and SENSEX are examples of what?",
        explanation: "NIFTY and SENSEX are market indices — they track the combined performance of a basket of major listed companies, giving a quick snapshot of overall market direction.",
        remediationLessonSlug: "what-is-nifty-and-sensex",
        options: [
          { text: "Indices that track a basket of major company stocks", isCorrect: true },
          { text: "Individual companies you can buy shares in directly", isCorrect: false },
          { text: "Government savings schemes", isCorrect: false },
          { text: "Types of bank fixed deposits", isCorrect: false },
        ],
      },
    ],
  },
  {
    title: "Market Fundamentals",
    description: "Checks the Level 2 concepts: IPOs, market capitalization, market cycles, participants, indices, sessions and liquidity.",
    scopeId: "level-2-market-fundamentals",
    difficulty: "intermediate",
    questions: [
      {
        question: "What happens in an IPO (Initial Public Offering)?",
        explanation: "An IPO is the first time a company sells its shares to the general public, moving from privately held to publicly listed on an exchange.",
        remediationLessonSlug: "ipo",
        options: [
          { text: "A company sells shares to the public for the first time", isCorrect: true },
          { text: "A company buys back all its shares and goes private", isCorrect: false },
          { text: "A company declares bankruptcy", isCorrect: false },
          { text: "The government nationalizes a private company", isCorrect: false },
        ],
      },
      {
        question: "What does a company's market capitalization measure?",
        explanation: "Market capitalization is the current share price multiplied by the total number of outstanding shares — the market's estimate of the company's total value, which can change every trading day.",
        remediationLessonSlug: "market-capitalization",
        options: [
          { text: "Share price multiplied by the number of outstanding shares", isCorrect: true },
          { text: "The company's total annual profit", isCorrect: false },
          { text: "The amount of cash the company holds in the bank", isCorrect: false },
          { text: "The number of employees the company has", isCorrect: false },
        ],
      },
      {
        question: "What is a \"bear market\"?",
        explanation: "A bear market describes a sustained period of falling prices and pessimistic sentiment — the opposite of a \"bull market,\" where prices are rising.",
        remediationLessonSlug: "bull-and-bear-markets",
        options: [
          { text: "A sustained period of falling prices", isCorrect: true },
          { text: "A single very bad trading day", isCorrect: false },
          { text: "A market that only trades agricultural stocks", isCorrect: false },
          { text: "A sustained period of rising prices", isCorrect: false },
        ],
      },
      {
        question: "Which of these is a market participant you'd expect to find placing orders on an exchange?",
        explanation: "Institutional investors (like mutual funds and insurance companies) are one of several participant types the lesson covers, alongside retail investors, brokers and market makers.",
        remediationLessonSlug: "market-participants",
        options: [
          { text: "An institutional investor such as a mutual fund", isCorrect: true },
          { text: "The company's auditor, acting in that role", isCorrect: false },
          { text: "A traffic police department", isCorrect: false },
          { text: "A municipal corporation's water board", isCorrect: false },
        ],
      },
      {
        question: "What do the bid price and ask price represent in a stock's order book?",
        explanation: "The bid is the highest price a buyer is currently willing to pay; the ask is the lowest price a seller is currently willing to accept. The gap between them is the \"spread.\"",
        remediationLessonSlug: "bid-and-ask-prices",
        options: [
          { text: "The highest buyer offer and the lowest seller offer", isCorrect: true },
          { text: "The stock's opening and closing prices for the day", isCorrect: false },
          { text: "The stock's 52-week high and low", isCorrect: false },
          { text: "Two different names for the same \"last traded price\"", isCorrect: false },
        ],
      },
      {
        question: "What does \"liquidity\" mean for a stock?",
        explanation: "A liquid stock can be bought or sold quickly, in reasonable quantity, without materially moving its price — usually reflected in high trading volume.",
        remediationLessonSlug: "volume-and-liquidity",
        options: [
          { text: "How easily it can be bought or sold without moving its price much", isCorrect: true },
          { text: "How much cash dividend the company pays", isCorrect: false },
          { text: "Whether the company sells liquid products", isCorrect: false },
          { text: "The company's debt-to-equity ratio", isCorrect: false },
        ],
      },
    ],
  },
];
