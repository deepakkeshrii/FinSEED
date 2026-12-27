import type { CourseContent, LessonContent } from "../types.js";

export const level5Course: CourseContent = {
  slug: "level-5-advanced-practice",
  level: 5,
  title: "Level 5: Advanced Practice",
  summary:
    "Tying it together: reading charts technically, allocating a portfolio deliberately, managing risk and emotion, and honestly evaluating how your own simulated decisions actually performed.",
};

export const level5Lessons: LessonContent[] = [
  {
    slug: "technical-analysis-intro",
    courseSlug: level5Course.slug,
    level: 5,
    orderIndex: 1,
    title: "What is technical analysis?",
    simpleExplanation:
      "Technical analysis studies a stock's price and volume history on a chart — trends, support/resistance, candlestick patterns — to inform trading decisions, as opposed to fundamental analysis, which studies the underlying business.",
    realWorldAnalogy:
      "If fundamental analysis is checking a car's engine and papers, technical analysis is more like watching the flow of traffic around it to guess which direction it's about to move next.",
    indianMarketExample:
      "A trader on an Indian stock might combine a moving-average trend reading with a recent support level to time an entry, without necessarily forming any view on the company's actual business quality.",
    demonstration:
      "Combining Level 4's tools — a candlestick pattern near a known support level, on above-average volume — is a typical technical setup a trader might use to plan an entry, stop-loss and target together.",
    knowledgeCheck: [
      {
        question: "Technical analysis primarily studies:",
        options: [
          "A company's balance sheet and profit statements",
          "Price and volume patterns on a chart",
          "A company's management team biographies",
          "Government economic policy",
        ],
        correctOptionIndex: 1,
        explanation:
          "Technical analysis is chart-and-volume-based, distinct from fundamental analysis, which studies a company's actual financial statements and business.",
      },
    ],
    practiceExercise:
      "Pick one instrument and identify, on its chart, one trend, one support/resistance level and one notable volume spike — all three concepts from earlier lessons, combined.",
    commonMistakes: [
      "Treating technical analysis as scientifically certain rather than probabilistic and interpretation-dependent.",
      "Ignoring fundamentals entirely when holding a position for a long period.",
    ],
    riskExplanation:
      "Technical analysis, like fundamental analysis, is not predictive with certainty — patterns can and do fail, and different traders can read the same chart differently.",
    glossaryTermSlugs: ["technical-analysis"],
  },
  {
    slug: "portfolio-allocation",
    courseSlug: level5Course.slug,
    level: 5,
    orderIndex: 2,
    title: "Portfolio allocation",
    simpleExplanation:
      "Portfolio allocation is deciding, deliberately, what percentage of your total virtual money goes into each holding or asset type, based on your goals, horizon and risk tolerance — rather than investing random amounts in whatever catches your attention.",
    realWorldAnalogy:
      "It's like planning a plate of food in advance by food group (a portion of grains, a portion of vegetables, a portion of protein) instead of piling on whatever looks tastiest in the moment.",
    indianMarketExample:
      "An investor using the Investment Simulator might deliberately allocate 40% to large, established companies, 30% to mid-sized ones, and 30% spread across several smaller ones, rather than putting everything into a single recent favourite.",
    demonstration:
      "₹1,00,000 allocated as 50% Company A, 30% Company B, 20% Company C means ₹50,000, ₹30,000 and ₹20,000 respectively are invested — a deliberate split that can be reasoned about and adjusted, unlike an unplanned mix of purchases.",
    knowledgeCheck: [
      {
        question: "Portfolio allocation refers to:",
        options: [
          "Deliberately deciding what proportion of your money goes into each holding",
          "A government-mandated investment ratio",
          "The total number of shares a company has issued",
          "A type of trading order",
        ],
        correctOptionIndex: 0,
        explanation:
          "Allocation is specifically about the deliberate proportions across your holdings — a planning decision, not a market mechanic.",
      },
    ],
    practiceExercise:
      "In the Investment Simulator, build a portfolio with an explicit target allocation percentage for each instrument before contributing any virtual money.",
    commonMistakes: [
      "Letting a portfolio's allocation drift heavily over time (one winner growing to dominate it) without ever reviewing it.",
      "Allocating based only on which company's story is most exciting right now.",
    ],
    riskExplanation:
      "An allocation plan is a starting framework, not a guarantee — every asset in a portfolio, however allocated, can still lose value.",
    glossaryTermSlugs: ["portfolio-allocation"],
  },
  {
    slug: "risk-management-practice",
    courseSlug: level5Course.slug,
    level: 5,
    orderIndex: 3,
    title: "Risk management in practice",
    simpleExplanation:
      "Risk management means consistently applying rules — position sizing, stop-losses, diversification — across every trade and investment, not just occasionally when you happen to remember.",
    realWorldAnalogy:
      "It's the difference between wearing a seatbelt only on long drives versus every single time you get in a car — consistency is what actually provides protection.",
    indianMarketExample:
      "A disciplined simulated trader might cap every single position at no more than 10% of their virtual portfolio, applying that rule uniformly rather than making an exception for a stock they feel confident about.",
    demonstration:
      "Position sizing rule: never risk more than 2% of total portfolio value on a single trade's stop-loss distance. On a ₹1,00,000 portfolio, that caps any one trade's planned loss at ₹2,000, regardless of how promising the trade looks.",
    knowledgeCheck: [
      {
        question: "What makes risk management effective?",
        options: [
          "Applying rules consistently across every trade, not just sometimes",
          "Only using stop-losses on trades that already look risky",
          "Avoiding all trades entirely",
          "Risk management only matters for professional fund managers",
        ],
        correctOptionIndex: 0,
        explanation:
          "Risk management tools (position sizing, stop-losses, diversification) only work as protection if applied consistently — selective use undermines the whole point.",
      },
    ],
    practiceExercise:
      "Review your last five Trading Practice Simulator orders (or place five new ones) and check whether you applied the same position-sizing rule to each.",
    commonMistakes: [
      "Applying strict risk rules most of the time, then abandoning them for one 'special' trade.",
      "Confusing risk management with avoiding all risk — the goal is managing it, not eliminating participation.",
    ],
    riskExplanation:
      "Even disciplined risk management cannot prevent losses — it limits how large any single loss can be, which is different from preventing loss altogether.",
    glossaryTermSlugs: ["position-sizing"],
  },
  {
    slug: "trading-psychology",
    courseSlug: level5Course.slug,
    level: 5,
    orderIndex: 4,
    title: "Trading psychology",
    simpleExplanation:
      "Trading psychology is how emotions — fear, greed, overconfidence, regret — affect trading decisions, often pushing people away from their own stated rules and plans.",
    realWorldAnalogy:
      "It's the same reason a calm, well-planned diet falls apart at a buffet — the plan was sound, but in-the-moment temptation and impulse took over.",
    indianMarketExample:
      "An investor who panic-sold during a sharp market fall, only to watch the market recover soon after, is a very common real-world pattern driven by fear rather than any new information about the business.",
    demonstration:
      "A trader's plan says 'exit at a 5% loss.' The stock falls 5%, but hope ('it'll bounce back') delays the exit to a 12% loss instead — the plan was sound; the emotional override caused the larger loss.",
    knowledgeCheck: [
      {
        question: "Trading psychology is primarily concerned with:",
        options: [
          "How company management makes decisions",
          "How emotions like fear and greed can cause traders to abandon their own plans",
          "The mathematics of compounding",
          "SEBI's regulatory procedures",
        ],
        correctOptionIndex: 1,
        explanation:
          "Trading psychology studies the emotional and behavioural side of trading — a real factor even when the underlying strategy or plan is sound.",
      },
    ],
    practiceExercise:
      "After your next Trading Practice Simulator trade, write in your Trading Journal whether you stuck to your original plan, and if not, what emotion drove the change.",
    commonMistakes: [
      "Believing psychology only matters for 'other' traders, not yourself.",
      "Making a new, bigger trade specifically to 'win back' a recent loss (revenge trading).",
    ],
    riskExplanation:
      "Awareness of trading psychology reduces, but doesn't eliminate, emotional decision-making — everyone, including experienced traders, remains susceptible to it.",
    glossaryTermSlugs: [],
  },
  {
    slug: "backtesting-basics",
    courseSlug: level5Course.slug,
    level: 5,
    orderIndex: 5,
    title: "Backtesting basics",
    simpleExplanation:
      "Backtesting means checking how a trading or investing rule would have performed on historical price data, before using it with real decisions, to get a rough sense of whether the idea has any merit.",
    realWorldAnalogy:
      "It's like rehearsing a recipe several times privately before cooking it for guests — testing it against the past before relying on it going forward.",
    indianMarketExample:
      "A trader might check how a rule like 'buy when the price crosses above its 50-day average' would have performed on an Indian stock's historical price data over the last two years, using the Stock Market Explorer's historical charts.",
    demonstration:
      "Backtesting a rule across 2 years of historical data on one stock might show it would have been profitable 6 out of 10 times it triggered — useful context, but far from proof it will keep working, especially on a sample this small.",
    knowledgeCheck: [
      {
        question: "What is the main purpose of backtesting a trading rule?",
        options: [
          "To guarantee the rule will work in the future",
          "To see roughly how the rule would have performed on historical data, as one input among others",
          "To legally register the rule with SEBI",
          "To automatically execute real trades",
        ],
        correctOptionIndex: 1,
        explanation:
          "Backtesting is a sanity check against history, not a guarantee — markets change, and a rule that worked on past data may not keep working.",
      },
    ],
    practiceExercise:
      "Pick one simple rule (e.g. 'buy after three consecutive down days') and manually check, using an instrument's historical chart, how it would have played out the last five times that pattern occurred.",
    commonMistakes: [
      "Backtesting on too little data and treating a small sample as strong proof.",
      "Adjusting a rule repeatedly until it fits the past perfectly (overfitting), which often fails going forward.",
    ],
    riskExplanation:
      "A rule's past performance, even carefully backtested, is not a reliable predictor of future performance — markets and conditions change.",
    glossaryTermSlugs: ["backtesting"],
  },
  {
    slug: "evaluating-an-investment",
    courseSlug: level5Course.slug,
    level: 5,
    orderIndex: 6,
    title: "Evaluating an investment decision",
    simpleExplanation:
      "Evaluating an investment means judging it on the quality of the decision-making process at the time it was made — not only on whether it happened to make money, since even a good decision can lose money, and a bad one can get lucky.",
    realWorldAnalogy:
      "A driver who ran a red light and arrived safely still made a bad decision, however it turned out. A driver who stopped at an amber light and was rear-ended still made the right call. Outcome and decision quality aren't the same thing.",
    indianMarketExample:
      "An investor who thoroughly researched a company's fundamentals before investing, and still lost money to an unforeseeable event, made a reasonable decision with a bad outcome — different from someone who guessed randomly and happened to profit.",
    demonstration:
      "Using the Trading Journal: comparing an entry's stated thesis and risk plan against the actual outcome lets you separate 'did I follow my process' from 'did this particular trade make money' — two genuinely different questions.",
    knowledgeCheck: [
      {
        question: "Why shouldn't an investment decision be judged only by its outcome?",
        options: [
          "Outcomes are the only thing that matters",
          "A sound decision process can still have a bad outcome, and a poor process can still get lucky",
          "Outcomes can never be measured",
          "Only professional investors need to evaluate decisions",
        ],
        correctOptionIndex: 1,
        explanation:
          "Judging only by outcome can reward lucky bad decisions and punish unlucky good ones — evaluating the decision process itself is a more reliable way to improve over time.",
      },
    ],
    practiceExercise:
      "Pick one past Trading Journal entry and separately rate (1) how sound your original thesis and risk plan were, and (2) what the actual outcome was — notice whether they match.",
    commonMistakes: [
      "Only reviewing trades that lost money, while ignoring the process quality of trades that happened to win.",
      "Changing your whole strategy after a single bad outcome, without checking whether the process was actually flawed.",
    ],
    riskExplanation:
      "Separating process from outcome is a judgment aid, not a guarantee — it does not make any future decision safe or risk-free.",
    glossaryTermSlugs: [],
  },
  {
    slug: "performance-analysis",
    courseSlug: level5Course.slug,
    level: 5,
    orderIndex: 7,
    title: "Analyzing your own simulated performance",
    simpleExplanation:
      "Performance analysis means regularly reviewing your own simulated trading and investing activity as a whole — win rate, average risk/reward actually achieved, how often you followed your own risk plan — not just your single most recent trade.",
    realWorldAnalogy:
      "It's the difference between judging a cricket season by one match versus reviewing the whole season's statistics — one result tells you little; the pattern across many tells you much more.",
    indianMarketExample:
      "Reviewing the Trading Practice Simulator's trade history and Trading Journal together over a month might reveal, for example, that most losses happened when a stop-loss plan was skipped — a pattern invisible from any single trade.",
    demonstration:
      "Across 20 simulated trades: 9 wins averaging +₹2,000, 11 losses averaging -₹900 — even with a win rate under 50%, the favourable average win/loss size can still mean the overall result was positive. Reviewing only win rate alone would miss this.",
    knowledgeCheck: [
      {
        question: "Why review trading performance across many trades rather than just the most recent one?",
        options: [
          "The most recent trade is always the most important one",
          "Patterns across many trades (like average win/loss size) reveal things a single trade can't",
          "Past trades have no relevance to future ones",
          "Reviewing performance is only necessary once a year",
        ],
        correctOptionIndex: 1,
        explanation:
          "Aggregated review reveals patterns — like whether wins are typically larger than losses, or whether certain mistakes repeat — that a single trade's outcome can't show on its own.",
      },
    ],
    practiceExercise:
      "Review your Learning Dashboard's practice activity and reflection habit numbers, and your Trading Journal entries together, and write down one pattern you notice about your own simulated decisions.",
    commonMistakes: [
      "Judging overall performance from only the most recent trade, good or bad.",
      "Tracking profit/loss alone without also tracking whether a risk plan was actually followed.",
    ],
    riskExplanation:
      "Reviewing simulated performance helps build self-awareness as a learner — it is not a measure of real-world investing skill, and virtual results do not predict real-market results.",
    glossaryTermSlugs: [],
  },
];
