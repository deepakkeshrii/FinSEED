import type { CourseContent, LessonContent } from "../types.js";

export const level2Course: CourseContent = {
  slug: "level-2-market-fundamentals",
  level: 2,
  title: "Level 2: Stock Market Fundamentals",
  summary:
    "Go deeper than Level 1's introductions: how shares, IPOs, market cap, indices and trading sessions actually work mechanically — and who else is trading alongside you.",
};

export const level2Lessons: LessonContent[] = [
  {
    slug: "equity-shares",
    courseSlug: level2Course.slug,
    level: 2,
    orderIndex: 1,
    title: "Equity shares",
    simpleExplanation:
      "An equity share is ownership capital: it gives you a proportional claim on a company's assets and profits, one vote per share at shareholder meetings, and no fixed return — unlike lending money, where you're promised a specific interest rate back.",
    realWorldAnalogy:
      "Lending a friend money for their shop is like a loan: you expect a fixed amount back, regardless of how the shop does. Becoming a partner in the shop is like an equity share: your return depends entirely on how well the shop actually performs — better if it thrives, worse (even zero) if it doesn't.",
    indianMarketExample:
      "When you buy equity shares of an Indian company on the NSE or BSE, you're buying this kind of ownership stake — not a loan to the company and not a fixed deposit.",
    demonstration:
      "You buy 100 equity shares at ₹150 each (₹15,000 total). If the company grows and the price rises to ₹180, your stake is now worth ₹18,000 — a gain, with no company promise required. If the company does badly and the price falls to ₹100, your stake is worth ₹10,000 — a loss, and there's no guarantee that it recovers.",
    knowledgeCheck: [
      {
        question: "What is the key difference between an equity share and lending money (like a fixed deposit)?",
        options: [
          "Equity shares pay a fixed, guaranteed interest rate",
          "Equity shares have no fixed return — your outcome depends on the company's actual performance",
          "There is no real difference",
          "Lending money gives you voting rights at meetings",
        ],
        correctOptionIndex: 1,
        explanation:
          "A fixed deposit promises a set interest rate regardless of how the bank's business does. An equity share promises nothing fixed — your return rises and falls with the company's fortunes.",
      },
    ],
    practiceExercise:
      "Compare, on paper: ₹15,000 in a fixed deposit at a stated interest rate versus ₹15,000 in equity shares. Write one sentence on what you'd be trading away and gaining in each case.",
    commonMistakes: [
      "Expecting a share to behave like a fixed deposit, with predictable, guaranteed returns.",
      "Forgetting that equity shareholders are paid last if a company goes bankrupt — after lenders and other creditors.",
    ],
    riskExplanation:
      "Equity shareholders bear the most risk of any capital provider in a company: in the worst case, if a company fails, shares can become worthless after creditors are paid first.",
    glossaryTermSlugs: ["equity-share", "share", "face-value"],
  },
  {
    slug: "ipo",
    courseSlug: level2Course.slug,
    level: 2,
    orderIndex: 2,
    title: "IPO — Initial Public Offering",
    simpleExplanation:
      "An IPO is the structured, regulated process by which a private company sells shares to the public for the first time and becomes listed on a stock exchange.",
    realWorldAnalogy:
      "Think of a popular local restaurant finally opening franchises nationwide and inviting outside investors to buy in for the first time, with a formal prospectus explaining the business, the risks, and the price being asked.",
    indianMarketExample:
      "In India, a company files a draft prospectus (DRHP) with SEBI, which reviews it for required disclosures. The company then announces a price band (e.g. ₹95–₹100 per share), investors apply during a fixed window, and shares are allotted before listing on the NSE and/or BSE.",
    demonstration:
      "A company sets an IPO price band of ₹95–₹100. You apply for 100 shares at the cut-off price. If the issue is oversubscribed (more demand than shares available), you may be allotted fewer shares than you applied for, or none at all, decided by a lottery-like process for retail investors.",
    knowledgeCheck: [
      {
        question: "What happens to retail investors if an IPO is heavily oversubscribed?",
        options: [
          "They are guaranteed full allotment regardless of demand",
          "They may receive a partial allotment or none at all, typically decided through a lottery-like process",
          "The company is barred from listing",
          "SEBI cancels the IPO",
        ],
        correctOptionIndex: 1,
        explanation:
          "When far more shares are applied for than are available, retail allotment is typically done by a computerized, lottery-like process, so applying doesn't guarantee you'll receive shares.",
      },
    ],
    practiceExercise:
      "Find a recent Indian IPO (once the Explorer is available) and note its price band and listing-day price. Calculate the percentage change from the top of the price band to the listing price.",
    commonMistakes: [
      "Assuming an IPO is always a 'safe' or 'guaranteed profit' way to invest — listing-day prices can fall below the issue price.",
      "Applying for an IPO without reading what the company actually does or why it's raising money.",
    ],
    riskExplanation:
      "An IPO is not low-risk by default. New companies often have shorter track records to evaluate, and listing-day prices can be volatile in either direction.",
    glossaryTermSlugs: ["ipo", "listing", "sebi"],
  },
  {
    slug: "market-capitalization",
    courseSlug: level2Course.slug,
    level: 2,
    orderIndex: 3,
    title: "Market capitalization",
    simpleExplanation:
      "Market capitalization (market cap) is a company's total value as priced by the stock market: current share price × total shares outstanding. It's used to compare company 'size' and to bucket companies into large-cap, mid-cap and small-cap groups.",
    realWorldAnalogy:
      "Two houses can look similar from outside, but their total value depends on size and location. Two stocks can have similar share prices but very different market caps, depending on how many shares exist in total.",
    indianMarketExample:
      "SEBI's classification (periodically updated) generally treats the top ~100 companies by market cap as large-cap, the next ~150 as mid-cap, and the rest as small-cap — a framework often used when categorizing Indian mutual funds too.",
    demonstration:
      "Company A: share price ₹500, 2 crore shares outstanding → market cap = ₹500 × 2,00,00,000 = ₹1,000 crore. Company B: share price ₹50, 50 crore shares outstanding → market cap = ₹50 × 50,00,00,000 = ₹2,500 crore. Despite its lower share price, Company B is actually the larger company.",
    knowledgeCheck: [
      {
        question: "A stock trading at ₹50 and a stock trading at ₹500 — which one represents the bigger company?",
        options: [
          "Always the ₹500 one — higher price means bigger company",
          "Always the ₹50 one",
          "It depends on market cap (price × total shares), not price alone",
          "They must be the same size if both are listed",
        ],
        correctOptionIndex: 2,
        explanation:
          "Share price alone says nothing about company size — a low share price can still mean a huge market cap if there are enough shares outstanding, and vice versa.",
      },
    ],
    practiceExercise:
      "Pick two Indian companies with very different share prices. Once the Explorer is available, look up their market caps and see which is actually larger.",
    commonMistakes: [
      "Judging a company's size purely from its share price — always check market cap instead.",
      "Assuming large-cap always means 'safer' — large companies can still fall significantly in price.",
    ],
    riskExplanation:
      "Smaller market-cap companies are often more volatile and less liquid than large-caps, which can mean bigger price swings and more difficulty exiting a position quickly.",
    glossaryTermSlugs: ["market-capitalization", "share"],
  },
  {
    slug: "bull-and-bear-markets",
    courseSlug: level2Course.slug,
    level: 2,
    orderIndex: 4,
    title: "Bull and bear markets",
    simpleExplanation:
      "A bull market is a sustained period of generally rising prices and investor optimism. A bear market is a sustained period of generally falling prices and pessimism, usually defined as a fall of 20% or more from a recent peak.",
    realWorldAnalogy:
      "A bull attacks by thrusting its horns upward; a bear attacks by swiping its paws downward — the animal imagery maps directly onto the direction prices are moving.",
    indianMarketExample:
      "Indian markets have gone through multiple bull and bear phases — strong multi-year rallies in the Nifty 50 and Sensex, interrupted by sharp corrections such as the global sell-off in early 2020.",
    demonstration:
      "The Nifty 50 hits a high of 22,000. It later falls to 17,600. That's a drop of (22,000 − 17,600) ÷ 22,000 = 20% — the commonly used threshold for calling it a bear market, as opposed to a smaller 'correction.'",
    knowledgeCheck: [
      {
        question: "What fall from a recent high is commonly used as the threshold to call a period a 'bear market'?",
        options: ["5%", "10%", "20%", "50%"],
        correctOptionIndex: 2,
        explanation:
          "A fall of roughly 20% or more from a recent peak is the commonly used convention for a bear market; smaller drops (around 10%) are usually just called a 'correction.'",
      },
    ],
    practiceExercise:
      "Look up the Nifty 50's all-time high as of today, and its current level. Calculate the percentage difference and note whether the market is currently in a correction, a bear market, or near its highs.",
    commonMistakes: [
      "Trying to precisely call the 'top' of a bull market or the 'bottom' of a bear market — consistently timing this is extremely difficult, even for professionals.",
      "Panic-selling everything the moment a bear market begins, locking in losses that a long-term holder might have recovered from.",
    ],
    riskExplanation:
      "Bear markets are a normal, recurring part of investing, not a rare malfunction. There is no reliable way to predict when one will start or end.",
    glossaryTermSlugs: ["bull-market", "bear-market", "nifty"],
  },
  {
    slug: "market-participants",
    courseSlug: level2Course.slug,
    level: 2,
    orderIndex: 5,
    title: "Market participants",
    simpleExplanation:
      "The stock market has several kinds of participants: retail investors (individuals like you), institutional investors (large pooled funds), brokers (who provide exchange access), market makers (who keep buy/sell quotes available), and the regulator (SEBI), who sets and enforces the rules for everyone.",
    realWorldAnalogy:
      "A large farmers' market has individual shoppers, big restaurant buyers purchasing in bulk, stallholders providing the goods, and a market inspector enforcing fair weighing and pricing — each with a different role, size and influence.",
    indianMarketExample:
      "Indian market data regularly separates trading activity into FII (Foreign Institutional Investor), DII (Domestic Institutional Investor, like mutual funds and insurers) and retail flows — large FII/DII moves can meaningfully influence index levels.",
    demonstration:
      "On a given day, if DIIs buy ₹2,000 crore more than they sell, and FIIs sell ₹1,500 crore more than they buy, the net institutional flow is +₹500 crore — one factor (among many) that can push the broader market up that day.",
    knowledgeCheck: [
      {
        question: "What does 'DII' stand for in Indian market commentary?",
        options: [
          "Direct Index Investment",
          "Domestic Institutional Investor",
          "Daily Index Indicator",
          "Delayed Information Index",
        ],
        correctOptionIndex: 1,
        explanation:
          "DII stands for Domestic Institutional Investor — Indian entities like mutual funds, insurance companies and pension funds trading pooled money, as distinct from FIIs (foreign institutions) and individual retail investors.",
      },
    ],
    practiceExercise:
      "Find a day's FII/DII net-flow figures for the Indian market (once available in the Explorer or from public sources) and note which group was net buying versus selling.",
    commonMistakes: [
      "Assuming retail investors move the market as much as large institutions typically do.",
      "Treating one day's FII/DII flow as a reliable signal for what will happen next — flows can reverse quickly.",
    ],
    riskExplanation:
      "Large institutional flows can move prices suddenly, including in stocks a retail investor holds, for reasons that have nothing to do with that specific company's fundamentals.",
    glossaryTermSlugs: ["retail-investor", "institutional-investor", "broker", "market-maker", "sebi"],
  },
  {
    slug: "market-indices",
    courseSlug: level2Course.slug,
    level: 2,
    orderIndex: 6,
    title: "Market indices",
    simpleExplanation:
      "A market index is a calculated, weighted average of a chosen basket of stocks, used to track and summarize overall market or sector performance. Most major indices, including Nifty 50 and Sensex, are 'free-float market-cap weighted' — bigger, more publicly-tradable companies move the index more than smaller ones.",
    realWorldAnalogy:
      "A class average weighted by how many hours each student studied would let the hardest-working students influence the average more. A free-float-weighted index lets the largest, most publicly-traded companies influence the index more than small ones.",
    indianMarketExample:
      "Besides the Nifty 50 and Sensex, India has many other indices — like the Nifty Bank (banking stocks) or Nifty IT (technology stocks) — that track specific sectors rather than the whole market.",
    demonstration:
      "In a simplified 2-stock index: Stock A has a free-float market cap of ₹8,000 crore, Stock B has ₹2,000 crore. The index is 80% influenced by Stock A's price moves and only 20% by Stock B's, because of their relative weights, not because of any inherent importance ranking.",
    knowledgeCheck: [
      {
        question: "In a free-float market-cap weighted index, what determines how much a stock influences the index?",
        options: [
          "Its share price alone",
          "Its alphabetical position",
          "Its free-float market cap relative to the other stocks in the index",
          "A fixed equal weight for every stock",
        ],
        correctOptionIndex: 2,
        explanation:
          "Free-float market-cap weighting means larger, more publicly-tradable companies get proportionally bigger influence over the index's movement than smaller ones.",
      },
    ],
    practiceExercise:
      "Look up one sector-specific Indian index (e.g. Nifty Bank or Nifty IT) and identify its 3 largest constituent companies by weight.",
    commonMistakes: [
      "Assuming every stock in an index moves the index equally.",
      "Confusing a broad index (Nifty 50) with a narrow sector index (Nifty IT) — they can move quite differently from each other.",
    ],
    riskExplanation:
      "A sector index can be far more volatile than a broad index, since it isn't diversified across different industries — a downturn specific to that sector hits it much harder.",
    glossaryTermSlugs: ["market-index", "nifty", "sensex", "market-capitalization"],
  },
  {
    slug: "trading-sessions",
    courseSlug: level2Course.slug,
    level: 2,
    orderIndex: 7,
    title: "Trading sessions",
    simpleExplanation:
      "A trading session is the structured window of time an exchange is open for orders. Indian equity markets have a pre-open session, the main continuous trading session, and a closing session — each serving a different purpose.",
    realWorldAnalogy:
      "Think of a shop that has a short 'getting ready' period before opening its doors, a long main business day, and a brief wind-down period before locking up — each phase runs a bit differently.",
    indianMarketExample:
      "On the NSE and BSE: the pre-open session runs 9:00–9:15 AM IST (orders are collected and matched to set a fair opening price), the normal session runs 9:15 AM–3:30 PM IST, and a closing session follows briefly after 3:30 PM.",
    demonstration:
      "During the 9:00–9:15 AM pre-open window, all buy and sell orders placed so far are collected (not executed instantly) and then matched together at 9:15 AM to calculate a single, fair opening price — smoothing out what could otherwise be a chaotic first few seconds of trading.",
    knowledgeCheck: [
      {
        question: "What is the purpose of the pre-open session (9:00–9:15 AM) on Indian exchanges?",
        options: [
          "To let only institutional investors trade",
          "To collect and match orders in order to set a fair, less volatile opening price",
          "To close out all positions from the previous day",
          "It has no real purpose and could be skipped",
        ],
        correctOptionIndex: 1,
        explanation:
          "The pre-open session batches orders together to calculate a single fair opening price, reducing the extreme volatility that could otherwise occur if trading opened cold with a flood of overnight orders.",
      },
    ],
    practiceExercise:
      "Write down the exact IST start and end times of the pre-open session and the normal trading session for NSE/BSE, from memory, then check if you got them right.",
    commonMistakes: [
      "Placing a market order right at market open expecting the 'pre-open' price, without understanding how the two sessions differ.",
      "Forgetting that orders placed outside trading hours queue up rather than execute immediately.",
    ],
    riskExplanation:
      "Prices can be unusually volatile right at the open and close of a session — orders placed carelessly during these windows can execute at prices quite different from what you expected.",
    glossaryTermSlugs: ["trading-session", "pre-open-session", "nse", "bse"],
  },
  {
    slug: "bid-and-ask-prices",
    courseSlug: level2Course.slug,
    level: 2,
    orderIndex: 8,
    title: "Bid and ask prices",
    simpleExplanation:
      "The bid price is the highest price a buyer currently wants to pay for a share. The ask (or offer) price is the lowest price a seller currently wants to accept. The gap between them is the bid-ask spread.",
    realWorldAnalogy:
      "At a street market, a buyer might say 'I'll pay ₹90 for this,' while the seller says 'I won't go below ₹95.' Until one side moves, no sale happens — that ₹5 gap is exactly like a bid-ask spread.",
    indianMarketExample:
      "A broker's trading app shows a stock's 'order book' with several bid and ask prices stacked at different levels and quantities — called market depth — letting you see roughly how much buying or selling interest exists near the current price.",
    demonstration:
      "A stock's best bid is ₹199.50 and best ask is ₹200.00 — a spread of ₹0.50. If you place a market buy order, you'll typically pay close to ₹200.00 (the ask); if you place a market sell order, you'll typically receive close to ₹199.50 (the bid).",
    knowledgeCheck: [
      {
        question: "If a stock's best bid is ₹100 and best ask is ₹100.10, what is the bid-ask spread?",
        options: ["₹100", "₹100.10", "₹0.10", "₹200.10"],
        correctOptionIndex: 2,
        explanation: "The spread is simply the ask minus the bid: ₹100.10 − ₹100 = ₹0.10.",
      },
    ],
    practiceExercise:
      "Once the Explorer is available, look at a liquid large-cap stock's order book and note its bid-ask spread, then compare it to a smaller, less-traded stock's spread.",
    commonMistakes: [
      "Expecting a market order to always execute at exactly the last traded price — it executes at the best available bid or ask, which can differ, especially in fast-moving or illiquid stocks.",
      "Ignoring the spread when trading frequently — it's a real, if small, cost on every round trip.",
    ],
    riskExplanation:
      "In illiquid stocks, the bid-ask spread can be wide, meaning you might buy noticeably higher and sell noticeably lower than the 'last traded price' suggests — an easy-to-miss hidden cost.",
    glossaryTermSlugs: ["bid-price", "ask-price", "bid-ask-spread"],
  },
  {
    slug: "volume-and-liquidity",
    courseSlug: level2Course.slug,
    level: 2,
    orderIndex: 9,
    title: "Volume and liquidity",
    simpleExplanation:
      "Trading volume is how many shares changed hands in a period (like a day). Liquidity is how easily you can buy or sell a stock without noticeably moving its price — and high volume is usually a sign of high liquidity.",
    realWorldAnalogy:
      "A popular, well-stocked grocery store (high volume, high liquidity) lets you buy or sell goods instantly at the posted price. A rare antique shop (low volume, low liquidity) might take a long time to find a buyer or seller, and the 'right' price is much less certain.",
    indianMarketExample:
      "Large, well-known Indian companies in the Nifty 50 typically trade millions of shares a day and have tight bid-ask spreads. Many small-cap stocks trade only a few thousand shares a day, with wider spreads and more erratic price moves.",
    demonstration:
      "Stock A trades 50,00,000 shares a day with a ₹0.05 spread. Stock B trades 5,000 shares a day with a ₹2.00 spread. Trying to sell a large position in Stock B quickly could push its price down noticeably, while the same trade in Stock A likely wouldn't.",
    knowledgeCheck: [
      {
        question: "What does high trading volume in a stock usually suggest?",
        options: [
          "The company is definitely a good investment",
          "The stock is probably more liquid, meaning easier to buy/sell without moving its price much",
          "The stock's price can never fall",
          "The company has no competitors",
        ],
        correctOptionIndex: 1,
        explanation:
          "High volume generally signals more buyers and sellers actively trading, which usually means better liquidity — it says nothing directly about whether the company itself is a good investment.",
      },
    ],
    practiceExercise:
      "Once the Explorer is available, compare the average daily volume of a large-cap stock and a small-cap stock, and note the difference in their bid-ask spreads.",
    commonMistakes: [
      "Assuming a stock with a rapidly rising price but very low volume is a reliable opportunity — thin volume can mean the price moved on very few trades and could reverse just as fast.",
      "Ignoring liquidity when deciding position size — a large order in an illiquid stock can be hard to exit without a loss from 'moving the market' against yourself.",
    ],
    riskExplanation:
      "Low-liquidity stocks carry a real, often underestimated risk: you may not be able to sell when you want to, at the price you expect.",
    glossaryTermSlugs: ["volume", "liquidity", "bid-ask-spread"],
  },
];
