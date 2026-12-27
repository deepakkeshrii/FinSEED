import type { GuidanceArticleContent } from "./types.js";

/**
 * REQUIREMENTS.md §5.9's eight topics. Named platforms (Zerodha, Groww, Upstox) appear only in
 * "evaluating a regulated platform," as factual/comparative examples of SEBI-registered brokers —
 * never a referral or affiliate flow, and FinSEED never transfers data, portfolios or orders
 * to any of them automatically.
 */
export const guidanceArticles: GuidanceArticleContent[] = [
  {
    slug: "what-a-broker-does",
    title: "What a broker actually does",
    summary: "The regulated middleman between you and the stock exchange — what it handles, and what it doesn't.",
    sections: [
      {
        heading: "The basic role",
        body: "A stockbroker is a SEBI-registered firm that gives you access to place orders on the NSE/BSE, routes those orders to the exchange, and settles the resulting trades into your demat and trading accounts. You can't place a real order directly on an exchange as an individual — you place it through a broker, which is why choosing one is the first real-world step after everything you've practiced in FinSEED's simulator.",
      },
      {
        heading: "What a broker is not",
        body: "A broker doesn't decide what to buy for you (unless you've explicitly signed up for a separate advisory or portfolio-management service, which is a different, additionally regulated activity) and doesn't guarantee any return. It's infrastructure and execution, not investment advice by default.",
      },
      {
        heading: "Why FinSEED is not one",
        body: "FinSEED never places a real order, never holds real money, and never transfers your activity here to any broker. Everything in this app's simulators stays inside this app.",
      },
    ],
    keyTakeaways: [
      "A broker executes and settles real trades for you; it doesn't make investment decisions for you by default.",
      "You need a broker to place any real order — FinSEED is practice, not a broker.",
    ],
  },
  {
    slug: "demat-account-real-world",
    title: "Demat accounts in the real world",
    summary: "What opening a real demat account actually involves, beyond the Level 1 definition.",
    sections: [
      {
        heading: "Recap",
        body: "As covered in Level 1, a demat account holds your shares electronically. In the real world, it's opened through a Depository Participant (DP) — typically your broker — which is itself registered with one of India's two depositories, NSDL or CDSL.",
      },
      {
        heading: "What you need to open one",
        body: "Standard requirements are: PAN card, proof of address, a bank account in your name, a photograph, and a signature — submitted through the broker's app or website, almost always done online now (paperless onboarding via Aadhaar-based e-KYC is common).",
      },
      {
        heading: "Ongoing costs",
        body: "Demat accounts typically carry an Annual Maintenance Charge (AMC), charged by the DP regardless of how much you trade — this is separate from any brokerage charged per trade (next article).",
      },
    ],
    keyTakeaways: [
      "A demat account is opened through a broker acting as a Depository Participant, registered with NSDL or CDSL.",
      "It usually carries its own annual maintenance charge, separate from trading charges.",
    ],
  },
  {
    slug: "how-kyc-works",
    title: "How KYC works",
    summary: "Why every broker asks for the same identity documents, and what the process looks like.",
    sections: [
      {
        heading: "What KYC is",
        body: "KYC (Know Your Customer) is a SEBI-mandated identity-verification process every broker must complete before letting you trade — it exists to prevent fraud, money laundering and impersonation in the financial system, not as broker-specific red tape.",
      },
      {
        heading: "What it involves",
        body: "Typically: PAN verification, address proof, a bank account check (often via a small refundable deposit or penny-drop verification), an in-person or video verification step, and a signature. Once you've completed KYC with one SEBI-registered intermediary, it's usually reusable across others via KRA (KYC Registration Agency) records, so you don't repeat the whole process from scratch every time.",
      },
      {
        heading: "Red flag",
        body: "No legitimate broker will ever ask you to skip KYC, or to transfer money to a personal account instead of your own bank-linked trading account, as part of 'onboarding.'",
      },
    ],
    keyTakeaways: [
      "KYC is a regulatory requirement, not an optional broker formality.",
      "A completed KYC record is reusable across registered intermediaries via KRA records.",
    ],
  },
  {
    slug: "how-real-orders-work",
    title: "How real orders work, versus the simulator",
    summary: "What changes when a market or limit order is real money, not virtual money.",
    sections: [
      {
        heading: "Same mechanics, real consequences",
        body: "A real market or limit order works exactly like the Trading Practice Simulator's version, mechanically — the difference is that a real fill moves real money out of (or into) your actual bank-linked account, instantly and irreversibly once executed.",
      },
      {
        heading: "Settlement",
        body: "In India, equity trades settle on a T+1 basis (the trade settles the next trading day) — shares and funds move between accounts on that schedule, not instantly at the moment of the trade.",
      },
      {
        heading: "What can go wrong that the simulator doesn't model",
        body: "Real trading adds: exchange and regulatory fees on every trade, slippage in fast-moving or illiquid stocks, margin/leverage rules if you trade on borrowed money (which can force a loss larger than your original investment), and circuit limits that can halt trading in a stock entirely during extreme moves.",
      },
    ],
    keyTakeaways: [
      "Real trades settle T+1 and move real money irreversibly once filled.",
      "Real trading carries costs and risks (fees, slippage, margin, circuit limits) the simulator doesn't model.",
    ],
  },
  {
    slug: "brokerage-and-charges",
    title: "Brokerage and other charges",
    summary: "The real costs of trading that a virtual wallet never has to account for.",
    sections: [
      {
        heading: "Brokerage",
        body: "The fee a broker charges per trade — either a flat fee per order or a percentage of trade value, depending on the broker and plan. Many discount brokers advertise ₹0 or low flat brokerage on delivery trades specifically.",
      },
      {
        heading: "Statutory and exchange charges",
        body: "On top of brokerage: Securities Transaction Tax (STT), exchange transaction charges, SEBI turnover fees, GST on brokerage and transaction charges, and stamp duty — these apply regardless of which broker you use, since they're regulatory, not broker-set.",
      },
      {
        heading: "Why this matters for a beginner",
        body: "Frequent, small trades can rack up charges that eat into or exceed any gain — a very real-world consequence the virtual wallet in FinSEED's simulators never enforces, which is exactly why Level 4 and 5's lessons on risk/reward ratio and position sizing matter before trading with real money.",
      },
    ],
    keyTakeaways: [
      "Brokerage is only one of several charges on a real trade — statutory charges apply no matter which broker you use.",
      "High-frequency trading with small position sizes can be eaten alive by cumulative charges.",
    ],
  },
  {
    slug: "market-risks",
    title: "Market risks, honestly stated",
    summary: "The risks every investor takes on, regardless of how much they've practiced.",
    sections: [
      {
        heading: "Capital risk",
        body: "You can lose part, or all, of the money you invest. No amount of education, including everything in this app, removes this risk — it only helps you understand and manage it.",
      },
      {
        heading: "Volatility and liquidity risk",
        body: "Prices can move sharply in short periods, and some stocks can be hard to sell quickly at a fair price when you need to (illiquidity), especially smaller companies.",
      },
      {
        heading: "Leverage/margin risk",
        body: "Trading with borrowed money can multiply losses beyond your original investment, not just gains — this is one of the fastest ways beginners lose more than they intended to risk.",
      },
      {
        heading: "Behavioral risk",
        body: "Level 5's lesson on trading psychology covers this in depth: fear, greed and overconfidence cause real investors to deviate from sound plans, often at the worst possible moments.",
      },
    ],
    keyTakeaways: [
      "Every form of investing carries capital risk — practice reduces mistakes, not the underlying risk itself.",
      "Leverage/margin can turn a loss larger than your original investment.",
    ],
  },
  {
    slug: "evaluating-a-regulated-platform",
    title: "How to evaluate a regulated platform",
    summary: "A checklist for judging any broker you're considering — FinSEED included in the comparison, as what it isn't.",
    sections: [
      {
        heading: "First check: is it actually regulated?",
        body: "Confirm SEBI registration independently (see the next article for how), and confirm it's a member of NSE and/or BSE. This is the single most important check — everything else is secondary to it.",
      },
      {
        heading: "What to compare",
        body: "Brokerage and other charges, the quality and reliability of its trading app/platform, customer support responsiveness, how transparent it is about risks (a platform that only talks about potential gains is a warning sign), and whether its KYC/account-opening process matches the standard process described earlier in this section.",
      },
      {
        heading: "Factual note on named examples",
        body: "Zerodha, Groww and Upstox are examples of SEBI-registered discount brokers operating in India today, mentioned here only for factual, comparative context — FinSEED has no partnership, referral or affiliate relationship with any of them, does not recommend one over another, and never transfers any of your FinSEED activity to any of them automatically.",
      },
    ],
    keyTakeaways: [
      "SEBI registration and exchange membership are the non-negotiable first checks.",
      "Any platform mentioned by name here is factual context only — never an endorsement or referral.",
    ],
  },
  {
    slug: "finding-official-resources",
    title: "Finding official SEBI/exchange resources yourself",
    summary: "How to verify everything in this section independently, rather than taking FinSEED's word for it.",
    sections: [
      {
        heading: "Why do this yourself",
        body: "Rules, charges and registration statuses change, and FinSEED is an education tool, not a live regulatory feed. Before acting on anything real-money related, verify current details directly from official sources.",
      },
      {
        heading: "Where to look",
        body: "SEBI (Securities and Exchange Board of India) is India's market regulator and publishes registered-intermediary lookups and investor-education material on its own official website. NSE and BSE each publish official circulars, listed-company information and investor-education material on their own official websites. For KYC records specifically, the KRA (KYC Registration Agency) system is where registered intermediaries check your existing KYC status.",
      },
      {
        heading: "A simple habit",
        body: "Before trusting any claim about a broker, a fee, or a regulation, search for it on the regulator's or exchange's own official site rather than a broker's marketing page or a social media post — a habit worth building now, before you're evaluating this with real money on the line.",
      },
    ],
    keyTakeaways: [
      "SEBI and the exchanges (NSE/BSE) publish their own official, independently verifiable information.",
      "Always verify a broker's registration and current charges from an official source before acting on real money.",
    ],
  },
];

export function getGuidanceArticleBySlug(slug: string): GuidanceArticleContent | undefined {
  return guidanceArticles.find((a) => a.slug === slug);
}
