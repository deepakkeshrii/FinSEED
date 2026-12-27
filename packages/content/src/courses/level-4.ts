import type { CourseContent, LessonContent } from "../types.js";

export const level4Course: CourseContent = {
  slug: "level-4-trading-education",
  level: 4,
  title: "Level 4: Trading Education",
  summary:
    "Shorter-horizon trading concepts: intraday vs. delivery, order types, reading candlestick charts, support/resistance, volume, stop-losses and risk/reward — the vocabulary the Trading Practice Simulator uses.",
};

export const level4Lessons: LessonContent[] = [
  {
    slug: "intraday-vs-delivery",
    courseSlug: level4Course.slug,
    level: 4,
    orderIndex: 1,
    title: "Intraday trading vs. delivery (long-term holding)",
    simpleExplanation:
      "Intraday trading means buying and selling the same share on the same day, before the market closes. Delivery means buying shares and actually holding them in your demat account beyond that day — for days, months or years.",
    realWorldAnalogy:
      "Intraday trading is like buying vegetables at the morning market and reselling them by evening at the same market, hoping the price moved in your favour. Delivery is like buying land and holding it, expecting it to be worth more years later.",
    indianMarketExample:
      "An Indian intraday trader might open and close a position in a bank stock within the same trading session (9:15–15:30 IST); a delivery investor in the same stock might hold it for five years through many such sessions.",
    demonstration:
      "A ₹500 share bought intraday and sold the same day at ₹505 nets roughly ₹5 per share before costs — a small, fast move. The same share held for delivery over 5 years, if the business grows, might move from ₹500 to ₹900 — a much larger move, but over a much longer, less certain period.",
    knowledgeCheck: [
      {
        question: "What is the key difference between intraday and delivery trading?",
        options: [
          "Intraday positions are closed the same day; delivery positions are held beyond that day",
          "Delivery is only for government employees",
          "Intraday trading is risk-free",
          "There is no real difference",
        ],
        correctOptionIndex: 0,
        explanation:
          "The defining difference is simply the holding period: intraday never carries a position past the day's close, while delivery does.",
      },
    ],
    practiceExercise:
      "In the Trading Practice Simulator, place one order and decide in advance whether you intend it as a same-day (intraday-style) or longer-term (delivery-style) practice position, and note why.",
    commonMistakes: [
      "Treating intraday trading as 'safer' because positions don't last long — frequent trading carries its own risks and costs.",
      "Switching strategy mid-trade — deciding to 'hold longer' only after an intraday trade has gone wrong.",
    ],
    riskExplanation:
      "Intraday trading requires fast decisions under pressure and can amplify losses through frequent trading costs. Delivery investing reduces timing pressure but still carries full market risk over the holding period.",
    glossaryTermSlugs: ["intraday-trading", "delivery-trading"],
  },
  {
    slug: "swing-trading",
    courseSlug: level4Course.slug,
    level: 4,
    orderIndex: 2,
    title: "Swing trading",
    simpleExplanation:
      "Swing trading means holding a position for several days to a few weeks, aiming to capture a price 'swing' — a short-to-medium-term move — without the all-day monitoring intraday trading demands or the multi-year horizon of long-term investing.",
    realWorldAnalogy:
      "It's like buying seasonal produce, not to eat the same day (intraday) nor to replant for years (long-term), but to resell once the market price for that season peaks, a few weeks out.",
    indianMarketExample:
      "A swing trader might buy an Indian stock anticipating a short-term bounce around quarterly results, planning to exit within two to three weeks regardless of the longer-term outlook.",
    demonstration:
      "A swing trader buys at ₹300, sets a target of ₹330 (10% gain) and a stop-loss at ₹285 (5% loss), expecting the position to resolve one way or another within a few weeks rather than the same day or over years.",
    knowledgeCheck: [
      {
        question: "Swing trading typically holds a position for:",
        options: [
          "Only a few minutes",
          "Several days to a few weeks",
          "Multiple decades",
          "Exactly one year, by law",
        ],
        correctOptionIndex: 1,
        explanation:
          "Swing trading sits between intraday (same day) and long-term investing (years), typically spanning days to weeks.",
      },
    ],
    practiceExercise:
      "In the Trading Practice Simulator, place a limit order with a target price and a stop-loss price written down before you place it, as a swing trader would plan in advance.",
    commonMistakes: [
      "Not defining an exit plan (target and stop-loss) before entering, and then deciding emotionally later.",
      "Holding a 'failed' swing trade indefinitely instead of exiting at the planned stop-loss.",
    ],
    riskExplanation:
      "Swing trading is still short-horizon speculation on price movement and carries meaningful risk of loss — it is not a guaranteed middle ground between 'safe' and 'risky.'",
    glossaryTermSlugs: ["swing-trading"],
  },
  {
    slug: "market-and-limit-orders",
    courseSlug: level4Course.slug,
    level: 4,
    orderIndex: 3,
    title: "Market orders vs. limit orders",
    simpleExplanation:
      "A market order buys or sells immediately at the best currently available price. A limit order only executes at a price you specify (or better), and may not execute at all if the market never reaches it.",
    realWorldAnalogy:
      "A market order is like telling a vegetable vendor 'give me one kilo right now, whatever today's price is.' A limit order is like saying 'I'll buy a kilo, but only if the price drops to ₹40 or below' — you might get it later, or never, depending on what happens.",
    indianMarketExample:
      "The Trading Practice Simulator fills a market order immediately against the current simulated/reference price; a limit order you place stays 'open' until the price actually reaches your specified level, or you cancel it.",
    demonstration:
      "A stock trades at ₹250. A market buy order fills right away near ₹250. A limit buy order set at ₹240 stays open and unfilled unless the price actually falls to ₹240 or lower.",
    knowledgeCheck: [
      {
        question: "What is the main trade-off of a limit order compared to a market order?",
        options: [
          "A limit order guarantees a better price with no downside",
          "A limit order may never execute if the price doesn't reach your specified level",
          "A limit order always executes faster than a market order",
          "There is no difference between the two",
        ],
        correctOptionIndex: 1,
        explanation:
          "A limit order gives price control but no guarantee of execution; a market order guarantees execution (at the best available price) but gives up price control.",
      },
    ],
    practiceExercise:
      "In the Trading Practice Simulator, place one market order and one limit order on the same instrument, and compare how (and when) each fills.",
    commonMistakes: [
      "Setting a limit price so far from the current price that the order effectively never fills.",
      "Using a market order in a fast-moving, illiquid stock and being surprised by the exact fill price.",
    ],
    riskExplanation:
      "Market orders give up price control; limit orders give up certainty of execution. Neither order type removes the underlying risk that the stock's price can move against you after the trade.",
    glossaryTermSlugs: ["market-order", "limit-order"],
  },
  {
    slug: "reading-candlesticks",
    courseSlug: level4Course.slug,
    level: 4,
    orderIndex: 4,
    title: "Reading candlestick charts",
    simpleExplanation:
      "A candlestick is a single chart symbol showing a price's open, high, low and close for one time period (e.g. one day). Its 'body' shows the open-to-close range, and its thin 'wicks' show the full high-to-low range.",
    realWorldAnalogy:
      "Think of a candlestick as a one-sentence summary of a whole day's haggling at a market: where trading started, the highest and lowest price reached, and where it finally settled.",
    indianMarketExample:
      "On the Stock Market Explorer's chart (TradingView Lightweight Charts), each candle for an Indian stock represents one trading day's open, high, low and close, color-coded for whether the close was above or below the open.",
    demonstration:
      "A stock opens at ₹100, rises to ₹108 intraday, dips to ₹97, and closes at ₹105. Its candlestick for that day shows a body from ₹100 to ₹105 (colored to show the close was above the open), with wicks reaching up to ₹108 and down to ₹97.",
    knowledgeCheck: [
      {
        question: "What four prices does a single candlestick represent?",
        options: [
          "Open, high, low and close for that period",
          "The company's four largest shareholders",
          "Four different companies' prices",
          "The price on four different exchanges",
        ],
        correctOptionIndex: 0,
        explanation:
          "A candlestick condenses one period's open, high, low and close into a single visual symbol — the basic unit of a candlestick chart.",
      },
    ],
    practiceExercise:
      "Open any instrument's chart in the Stock Market Explorer and identify one day with a long wick. Write down what that might suggest about that day's trading.",
    commonMistakes: [
      "Treating a single candlestick's shape as a reliable prediction of what happens next.",
      "Ignoring the overall trend and focusing only on one candle in isolation.",
    ],
    riskExplanation:
      "Candlestick patterns describe what already happened — they do not reliably predict future price movement, despite how often they are presented that way.",
    glossaryTermSlugs: ["candlestick"],
  },
  {
    slug: "support-and-resistance",
    courseSlug: level4Course.slug,
    level: 4,
    orderIndex: 5,
    title: "Support and resistance",
    simpleExplanation:
      "Support is a price level where a falling stock has repeatedly stopped falling and bounced back up; resistance is a price level where a rising stock has repeatedly stopped rising and pulled back. Both reflect past trading behaviour, observed on a chart.",
    realWorldAnalogy:
      "Imagine a ball bouncing between a floor (support) and a low ceiling (resistance) in a room — it tends to bounce off both, until it hits one hard enough to break through.",
    indianMarketExample:
      "A trader studying an Indian stock's chart might notice it has bounced off ₹200 three times in six months (support) and struggled to rise past ₹240 (resistance), and plan trades around those observed levels.",
    demonstration:
      "A stock falls to ₹200, bounces to ₹230, falls back to ₹200, bounces again — a trader marks ₹200 as a support level worth watching, while being aware it could still break below it at any time.",
    knowledgeCheck: [
      {
        question: "Support and resistance levels are based on:",
        options: [
          "Government-set price floors and ceilings",
          "Observed past price behaviour where a stock has repeatedly reversed direction",
          "A company's quarterly profit figures",
          "Random chance with no pattern",
        ],
        correctOptionIndex: 1,
        explanation:
          "Support and resistance are chart-based observations of where a price has repeatedly turned around in the past — not official levels set by any authority.",
      },
    ],
    practiceExercise:
      "On any instrument's chart in the Stock Market Explorer, try to identify one price level the chart has touched more than once and bounced off.",
    commonMistakes: [
      "Treating support/resistance levels as guaranteed walls that price can never break through.",
      "Drawing a 'level' from just one past touch instead of a clearly repeated pattern.",
    ],
    riskExplanation:
      "Support and resistance are observations, not rules — a price can break through either level at any time, especially on significant news.",
    glossaryTermSlugs: ["support-and-resistance"],
  },
  {
    slug: "volume-analysis",
    courseSlug: level4Course.slug,
    level: 4,
    orderIndex: 6,
    title: "Volume analysis",
    simpleExplanation:
      "Volume is the number of shares traded in a period. Traders look at volume alongside price moves because a price move on unusually high volume generally reflects stronger conviction than the same move on very low volume.",
    realWorldAnalogy:
      "A price move on high volume is like a crowded market suddenly agreeing on a new price — many people acted on it. The same move on low volume is like just two people quietly agreeing, in an otherwise empty market — less convincing.",
    indianMarketExample:
      "An Indian stock jumping 5% on volume three times its daily average is viewed very differently from the same 5% jump on unusually thin trading — the first suggests broader participation.",
    demonstration:
      "Stock rises 3% on a day with 2x average volume (notable, broad participation) versus the same 3% rise on a day with 0.3x average volume (thin, less convincing) — same price move, different context.",
    knowledgeCheck: [
      {
        question: "Why do traders pay attention to volume alongside price?",
        options: [
          "Volume determines a company's legal status",
          "A price move backed by high volume generally reflects broader market conviction than the same move on low volume",
          "Volume and price are always identical numbers",
          "Volume has no relevance to trading decisions",
        ],
        correctOptionIndex: 1,
        explanation:
          "Volume adds context to a price move — the same percentage move can mean very different things depending on how many shares actually changed hands.",
      },
    ],
    practiceExercise:
      "On the Stock Market Explorer's chart, find one day with a large price move and check (if shown) whether volume that day was unusually high or low relative to nearby days.",
    commonMistakes: [
      "Looking at price moves completely in isolation, without ever checking volume.",
      "Assuming high volume alone means a move will continue in the same direction.",
    ],
    riskExplanation:
      "Volume analysis adds context but is not predictive on its own — high-volume moves can still reverse, and low-volume moves can still persist.",
    glossaryTermSlugs: ["volume"],
  },
  {
    slug: "using-a-stop-loss",
    courseSlug: level4Course.slug,
    level: 4,
    orderIndex: 7,
    title: "Using a stop-loss",
    simpleExplanation:
      "A stop-loss is a predetermined price at which a trader plans to exit a losing position, to cap how much they're willing to lose on that trade before entering it.",
    realWorldAnalogy:
      "It's like setting a spending limit before you go shopping, and sticking to it, instead of deciding in the moment, surrounded by tempting offers, how much to spend.",
    indianMarketExample:
      "A trader buying an Indian stock at ₹400 might set a mental or actual stop-loss at ₹380 (a 5% loss limit), planning to exit if the price falls that far, rather than waiting and hoping it recovers.",
    demonstration:
      "Position size ₹20,000 at ₹400/share (50 shares). Stop-loss at ₹380 caps the loss on this trade at roughly ₹1,000 (5%) if triggered, versus an unknown, potentially much larger loss with no stop-loss at all.",
    knowledgeCheck: [
      {
        question: "What is the main purpose of setting a stop-loss before entering a trade?",
        options: [
          "To guarantee a profit on every trade",
          "To cap the maximum loss you're willing to accept on that trade, decided in advance",
          "To avoid ever paying brokerage",
          "To make the trade tax-free",
        ],
        correctOptionIndex: 1,
        explanation:
          "A stop-loss is a risk-management tool: it caps potential loss at a level decided calmly in advance, rather than left to an emotional decision while already losing money.",
      },
    ],
    practiceExercise:
      "Before placing your next order in the Trading Practice Simulator, write down a stop-loss price you'd be willing to accept, and record it in your Trading Journal's risk plan.",
    commonMistakes: [
      "Deciding on a stop-loss only after a position is already losing money, rather than in advance.",
      "Moving a stop-loss further away mid-trade just to avoid taking a loss.",
    ],
    riskExplanation:
      "A stop-loss limits risk but does not eliminate it — in fast-moving markets, an exit may still happen at a worse price than planned ('slippage').",
    glossaryTermSlugs: ["stop-loss"],
  },
  {
    slug: "risk-reward-ratio",
    courseSlug: level4Course.slug,
    level: 4,
    orderIndex: 8,
    title: "Risk/reward ratio",
    simpleExplanation:
      "The risk/reward ratio compares how much you stand to lose if a trade goes wrong (risk) to how much you stand to gain if it goes right (reward), both decided before entering the trade.",
    realWorldAnalogy:
      "It's like deciding, before placing a bet, exactly how much you could lose versus how much you could win — and only taking bets where the potential win is meaningfully larger than the potential loss.",
    indianMarketExample:
      "A trader planning an entry at ₹300, a stop-loss at ₹285 (risking ₹15) and a target at ₹345 (potential gain of ₹45) has a risk/reward ratio of 1:3 — risking ₹1 to potentially make ₹3.",
    demonstration:
      "A 1:3 risk/reward ratio means that even if only one in three such trades actually hits its target (with the other two hitting the stop-loss), the trader can still come out roughly even or ahead, illustrating why ratio matters as much as win rate.",
    knowledgeCheck: [
      {
        question: "A trade has a risk/reward ratio of 1:3. What does this mean?",
        options: [
          "The trader risks losing 3 times what they could gain",
          "The trader stands to potentially gain about 3 times what they risk losing",
          "The trade is guaranteed to be profitable",
          "The ratio has no practical meaning",
        ],
        correctOptionIndex: 1,
        explanation:
          "A 1:3 risk/reward ratio means the potential reward is about three times the amount being risked — a favourable ratio, though it says nothing about the probability of actually winning.",
      },
    ],
    practiceExercise:
      "For your next Trading Practice Simulator order, write down your planned entry, stop-loss and target prices, and calculate the risk/reward ratio before placing the order.",
    commonMistakes: [
      "Taking trades with a poor risk/reward ratio (risking more than the potential gain) even occasionally.",
      "Ignoring risk/reward ratio entirely and focusing only on whether a trade 'feels' likely to work.",
    ],
    riskExplanation:
      "A favourable risk/reward ratio does not guarantee profitability — it must be combined with a realistic sense of how often such trades actually succeed, and losses can still exceed plans in volatile markets.",
    glossaryTermSlugs: ["risk-reward-ratio"],
  },
];
