import type { ChallengeContent } from "./types.js";

/** REQUIREMENTS.md §5.8's example list, each anchored to one concept. Four are verified
 * automatically from real activity in another module (`selfReported: false`); the other five have
 * no automatically-checkable signal, so the user marks them done themselves. */
export const challenges: ChallengeContent[] = [
  {
    slug: "build-first-watchlist",
    title: "Build your first watchlist",
    concept: "Organizing instruments you want to track",
    description: "Create a watchlist in the Trading Practice Simulator and add at least one instrument to it.",
    selfReported: false,
  },
  {
    slug: "identify-nifty-50-constituents",
    title: "Identify NIFTY 50 constituents",
    concept: "Market indices",
    description: "Use the Stock Market Explorer to find three companies that are part of the NIFTY 50 index.",
    selfReported: true,
  },
  {
    slug: "read-a-candlestick",
    title: "Read a candlestick",
    concept: "Candlestick charts",
    description: "Open any instrument's price chart and identify one day's open, high, low and close from its candlestick.",
    selfReported: true,
  },
  {
    slug: "compare-two-companies",
    title: "Compare two companies",
    concept: "Fundamental comparison",
    description: "Open two companies' profiles in the Stock Market Explorer and compare their sector, market cap and P/E ratio.",
    selfReported: true,
  },
  {
    slug: "build-diversified-portfolio",
    title: "Build a diversified virtual portfolio",
    concept: "Diversification",
    description: "In the Investment Simulator, set a target allocation across at least four different instruments.",
    selfReported: false,
  },
  {
    slug: "place-simulated-market-order",
    title: "Place a simulated market order",
    concept: "Market orders",
    description: "Place a market order in the Trading Practice Simulator.",
    selfReported: false,
  },
  {
    slug: "place-simulated-limit-order",
    title: "Place a simulated limit order",
    concept: "Limit orders",
    description: "Place a limit order in the Trading Practice Simulator.",
    selfReported: false,
  },
  {
    slug: "compute-risk-reward",
    title: "Compute a risk/reward ratio",
    concept: "Risk/reward ratio",
    description: "Before your next simulated trade, calculate its risk/reward ratio and record it in your Trading Journal's risk plan.",
    selfReported: true,
  },
  {
    slug: "analyze-a-simulated-downturn",
    title: "Analyze a simulated downturn",
    concept: "Market downturn stress testing",
    description: "Run a market-downturn stress scenario in the Investment Simulator and note the gain needed to recover.",
    selfReported: true,
  },
];

export function getChallengeBySlug(slug: string): ChallengeContent | undefined {
  return challenges.find((c) => c.slug === slug);
}
