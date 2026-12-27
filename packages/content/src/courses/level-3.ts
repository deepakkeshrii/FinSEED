import type { CourseContent, LessonContent } from "../types.js";

export const level3Course: CourseContent = {
  slug: "level-3-investment-education",
  level: 3,
  title: "Level 3: Investment Education",
  summary:
    "Move from 'what is a share' to 'how do I judge whether a company is worth owning.' Reading financial statements, long-term investing, diversification, compounding and risk/return.",
};

export const level3Lessons: LessonContent[] = [
  {
    slug: "long-term-investing",
    courseSlug: level3Course.slug,
    level: 3,
    orderIndex: 1,
    title: "Long-term investing",
    simpleExplanation:
      "Long-term investing means buying a share of a business and holding it for years, expecting its underlying profits to grow, rather than trying to profit from day-to-day price swings.",
    realWorldAnalogy:
      "It's the difference between buying a flat to live in and rent out for 15 years versus flipping it for a quick resale next month. The long-term owner cares about the building's upkeep and the neighbourhood's growth; the flipper only cares what someone will pay tomorrow.",
    indianMarketExample:
      "An investor who bought shares of a well-run Indian consumer-goods company in the early 2000s and held through multiple market crashes benefited from decades of business growth — but also sat through years where the share price went nowhere or fell.",
    demonstration:
      "₹1,00,000 invested in a company growing its profits at 12% a year, if the share price roughly tracks that growth, could be worth roughly ₹3,10,000 after 10 years. The same ₹1,00,000 traded in and out based on daily price guesses has no such structural tailwind — it depends entirely on timing, which is very hard to get right repeatedly.",
    knowledgeCheck: [
      {
        question: "What does a long-term investor primarily rely on for returns?",
        options: [
          "Correctly predicting tomorrow's price moves",
          "The underlying business growing its earnings over years",
          "Government guarantees",
          "Trading very frequently",
        ],
        correctOptionIndex: 1,
        explanation:
          "Long-term investing is a bet on business growth over years, not on predicting short-term price movements, which even professionals struggle to do consistently.",
      },
    ],
    practiceExercise:
      "Pick one company in the Stock Market Explorer. Look at its price chart over the longest period available and note how many multi-month periods of decline it went through on the way to any long-term gain.",
    commonMistakes: [
      "Panicking and selling during a downturn that the business itself is unaffected by.",
      "Confusing 'long-term' with 'buy and never check again' — periodic review still matters.",
    ],
    riskExplanation:
      "Holding for the long term does not guarantee a profit — a business can permanently decline or fail. Diversification (a later lesson) and research reduce, but never eliminate, this risk.",
    glossaryTermSlugs: [],
  },
  {
    slug: "fundamental-analysis",
    courseSlug: level3Course.slug,
    level: 3,
    orderIndex: 2,
    title: "What is fundamental analysis?",
    simpleExplanation:
      "Fundamental analysis means judging whether a company is a good investment by studying its actual business — its revenue, profit, debts and management — rather than its recent price chart.",
    realWorldAnalogy:
      "Before buying a used car, a careful buyer checks the engine, service history and ownership papers (fundamentals) instead of just liking its paint job (recent price moves).",
    indianMarketExample:
      "An analyst studying an Indian bank would look at how much it lends, how many loans go bad, and how much profit it keeps — not just whether the stock went up last week.",
    demonstration:
      "Two companies both show rising share prices. Fundamental analysis of their annual reports shows Company A's profit is genuinely growing, while Company B's profit is flat and its price rose only on market excitement. That difference matters for a long-term holder, even though both charts looked similar.",
    knowledgeCheck: [
      {
        question: "Fundamental analysis primarily studies:",
        options: [
          "A company's actual business performance and financial health",
          "Only the chart pattern of the stock price",
          "Rumours on social media",
          "The company's office address",
        ],
        correctOptionIndex: 0,
        explanation:
          "Fundamental analysis is about the business itself — revenue, profit, debt, management quality — as the basis for judging value, distinct from technical analysis (Level 5), which studies price charts.",
      },
    ],
    practiceExercise:
      "Open a company's profile in the Stock Market Explorer and note every fundamentals figure shown (P/E, EPS, sector). Write one sentence on what each tells you.",
    commonMistakes: [
      "Relying only on a stock's recent price trend as if it were the same thing as business quality.",
      "Ignoring debt levels because profit numbers alone looked attractive.",
    ],
    riskExplanation:
      "Even careful fundamental analysis can be wrong — numbers can be reported in misleading ways, and a sound business today can still deteriorate later.",
    glossaryTermSlugs: ["fundamental-analysis"],
  },
  {
    slug: "revenue-and-profit",
    courseSlug: level3Course.slug,
    level: 3,
    orderIndex: 3,
    title: "Revenue and profit",
    simpleExplanation:
      "Revenue is all the money a company brings in from selling its products or services. Profit is what's left after subtracting every cost of running the business from that revenue.",
    realWorldAnalogy:
      "If you run a food stall and collect ₹5,000 in a day (revenue), but spent ₹3,500 on ingredients, gas and rent for the day, your profit is ₹1,500 — the part you actually keep.",
    indianMarketExample:
      "An Indian company can report rising revenue (selling more) while its profit falls, if costs like raw materials or interest payments rose faster — this is a common, important distinction investors check for.",
    demonstration:
      "Company X: revenue ₹1,000 crore, costs ₹900 crore → profit ₹100 crore (10% profit margin). Company Y: revenue ₹2,000 crore, costs ₹1,950 crore → profit ₹50 crore (2.5% margin). Y sells more but keeps far less of it.",
    knowledgeCheck: [
      {
        question: "A company's revenue grew but its profit fell. What does that most likely mean?",
        options: [
          "The company's costs grew faster than its revenue",
          "The company stopped selling anything",
          "This situation is impossible",
          "The company's share price must fall immediately",
        ],
        correctOptionIndex: 0,
        explanation:
          "Profit is revenue minus costs — if costs rise faster than revenue, profit can fall even while revenue (sales) is growing.",
      },
    ],
    practiceExercise:
      "Find any public company's recent quarterly results summary (news coverage is fine) and identify its revenue figure and its profit figure separately.",
    commonMistakes: [
      "Treating 'high revenue' alone as proof a company is doing well, without checking profit.",
      "Assuming profit margins are similar across all industries — they vary enormously (e.g. software vs. retail).",
    ],
    riskExplanation:
      "A single quarter's revenue or profit can be unusually high or low for one-off reasons — judging a company on one period's numbers alone is risky.",
    glossaryTermSlugs: ["revenue", "net-profit"],
  },
  {
    slug: "balance-sheet-basics",
    courseSlug: level3Course.slug,
    level: 3,
    orderIndex: 4,
    title: "Reading a balance sheet",
    simpleExplanation:
      "A balance sheet is a snapshot, on one specific date, of what a company owns (assets), what it owes (liabilities), and the difference between the two (shareholders' equity — what's left for owners).",
    realWorldAnalogy:
      "It's like listing everything you own (house, savings, car) and everything you owe (home loan, credit card dues) on a single day. What's left over after subtracting debts is your personal net worth.",
    indianMarketExample:
      "An Indian company's balance sheet might show land and factories as assets, bank loans and supplier dues as liabilities, and the residual as equity — a quick way to see if a company is drowning in debt relative to what it owns.",
    demonstration:
      "Assets ₹500 crore, liabilities ₹350 crore → equity ₹150 crore. If liabilities instead were ₹480 crore, equity would shrink to just ₹20 crore — a much more fragile position even with the same assets.",
    knowledgeCheck: [
      {
        question: "On a balance sheet, shareholders' equity equals:",
        options: [
          "Assets plus liabilities",
          "Assets minus liabilities",
          "Revenue minus costs",
          "The company's share price",
        ],
        correctOptionIndex: 1,
        explanation:
          "Equity is the residual value for owners after subtracting everything the company owes (liabilities) from everything it owns (assets).",
      },
    ],
    practiceExercise:
      "Look up the basic definitions of 'current assets' and 'current liabilities' and write one sentence each in your own words.",
    commonMistakes: [
      "Confusing the balance sheet (a snapshot at one date) with the profit statement (performance over a period).",
      "Ignoring liabilities entirely and looking only at the size of assets.",
    ],
    riskExplanation:
      "A balance sheet reflects one moment in time and can be presented using accounting choices that are technically allowed but make a company look stronger than it is — context and comparison over time matter.",
    glossaryTermSlugs: ["balance-sheet"],
  },
  {
    slug: "cash-flow-basics",
    courseSlug: level3Course.slug,
    level: 3,
    orderIndex: 5,
    title: "Why cash flow matters",
    simpleExplanation:
      "Cash flow tracks the actual cash moving in and out of a business, which can differ from reported profit because profit can include money that hasn't been collected yet, or exclude real cash already spent.",
    realWorldAnalogy:
      "You might show a friend you 'earned' ₹10,000 this month doing freelance work, but if your clients haven't actually paid you yet, you don't have ₹10,000 in your pocket — your 'profit' and your real cash are different things.",
    indianMarketExample:
      "A company can report a healthy profit while customers are slow to pay their bills — if that continues, the company can run short of actual cash to pay its own staff and suppliers, even while looking profitable on paper.",
    demonstration:
      "Company reports ₹50 crore profit this year, but ₹40 crore of sales are still unpaid by customers (receivables). Its actual operating cash flow could be much lower than ₹50 crore — a gap worth investigating.",
    knowledgeCheck: [
      {
        question: "Why can a profitable company still run into cash trouble?",
        options: [
          "Profit and cash flow are always identical, so it can't happen",
          "Reported profit can include sales not yet collected in cash",
          "Profit is always higher than cash flow",
          "Cash flow only matters for banks",
        ],
        correctOptionIndex: 1,
        explanation:
          "Profit includes revenue recognized on paper that may not yet be collected as actual cash, so a company can be 'profitable' and still face a real cash shortage.",
      },
    ],
    practiceExercise:
      "Write, in your own words, one reason a company's profit figure and its cash-in-the-bank figure could differ in the same year.",
    commonMistakes: [
      "Assuming reported profit is the same as cash in the bank.",
      "Ignoring cash flow statements entirely because profit numbers looked fine.",
    ],
    riskExplanation:
      "Persistent gaps between profit and cash flow can be an early warning sign of financial trouble — but a single year's gap isn't automatically a red flag either; trends over multiple years matter more.",
    glossaryTermSlugs: ["cash-flow"],
  },
  {
    slug: "pe-ratio-and-eps",
    courseSlug: level3Course.slug,
    level: 3,
    orderIndex: 6,
    title: "P/E ratio and EPS",
    simpleExplanation:
      "EPS (Earnings Per Share) is a company's profit divided by its number of shares — profit per individual share. The P/E ratio (Price-to-Earnings) is the share price divided by the EPS — roughly, how many years of current profit you're paying for in the share price.",
    realWorldAnalogy:
      "If a small shop earns ₹1 lakh profit a year and is for sale at ₹10 lakh, you're paying 10 times its yearly profit (a P/E of 10) — the higher that multiple, the more growth the buyer is expecting, or the more they're overpaying.",
    indianMarketExample:
      "Two Indian companies in the same sector might have very different P/E ratios: the one investors expect to grow faster often trades at a higher P/E — but a high P/E is not automatically 'better,' it's a bet on future growth.",
    demonstration:
      "Company profit ₹100 crore, 10 crore shares outstanding → EPS = ₹10. If the share trades at ₹150, P/E = 150 ÷ 10 = 15. A P/E of 15 means the price equals about 15 years of today's profit.",
    knowledgeCheck: [
      {
        question: "A P/E ratio is calculated as:",
        options: [
          "Share price divided by earnings per share",
          "Earnings per share divided by share price",
          "Total revenue divided by total profit",
          "Market capitalization divided by number of employees",
        ],
        correctOptionIndex: 0,
        explanation:
          "P/E = Price ÷ EPS. It's a commonly used, quick way to compare how 'expensive' different companies' shares are relative to their current profit.",
      },
    ],
    practiceExercise:
      "Open two companies in the same sector in the Stock Market Explorer and compare their P/E ratios (illustrative figures). Write one guess for why they might differ.",
    commonMistakes: [
      "Assuming a low P/E always means a stock is 'cheap' and a good buy — it can also mean the market expects trouble ahead.",
      "Comparing P/E ratios across completely different industries, where typical multiples vary a lot.",
    ],
    riskExplanation:
      "P/E and EPS are backward-looking or based on estimates — they say nothing certain about future profits, and relying on a single ratio to decide an investment is risky.",
    glossaryTermSlugs: ["pe-ratio", "eps"],
  },
  {
    slug: "dividends-as-income",
    courseSlug: level3Course.slug,
    level: 3,
    orderIndex: 7,
    title: "Dividends as investment income",
    simpleExplanation:
      "A dividend is a portion of profit a company chooses to pay out directly to its shareholders, usually in cash, instead of keeping all the profit to reinvest in the business.",
    realWorldAnalogy:
      "It's like a business partner who, instead of ploughing every rupee of profit back into expanding the shop, periodically hands you your share of the earnings in cash.",
    indianMarketExample:
      "Some well-established Indian companies pay dividends regularly from stable profits; many fast-growing companies pay little or no dividend, preferring to reinvest in growth instead.",
    demonstration:
      "You own 100 shares of a company that declares a ₹5 per share dividend. You receive ₹500 in cash — on top of whatever the share price itself does, which is a separate, independent outcome.",
    knowledgeCheck: [
      {
        question: "A company paying no dividend at all means:",
        options: [
          "It is definitely in financial trouble",
          "It is illegal under Indian law",
          "It may simply be reinvesting all profit into growing the business instead",
          "Its shares cannot be bought",
        ],
        correctOptionIndex: 2,
        explanation:
          "Many healthy, fast-growing companies deliberately reinvest all profit rather than pay dividends — paying no dividend is a choice, not automatically a warning sign.",
      },
    ],
    practiceExercise:
      "Look up the 'dividend yield' figure (illustrative, in the Stock Market Explorer) for two different companies and compare them.",
    commonMistakes: [
      "Chasing only high dividend yields without checking whether the underlying business is healthy enough to sustain them.",
      "Assuming dividend income is risk-free — a company can cut or stop its dividend at any time.",
    ],
    riskExplanation:
      "Dividends are never guaranteed and can be reduced or stopped, especially if a company's profits fall. Past dividend payments are no promise of future ones.",
    glossaryTermSlugs: ["dividend"],
  },
  {
    slug: "diversification",
    courseSlug: level3Course.slug,
    level: 3,
    orderIndex: 8,
    title: "Diversification",
    simpleExplanation:
      "Diversification means spreading your money across several different investments (companies, sectors) instead of putting it all into one, so that one bad outcome doesn't wipe out your whole portfolio.",
    realWorldAnalogy:
      "It's the classic advice to not put all your eggs in one basket — if you drop one basket, you still have eggs left in the others.",
    indianMarketExample:
      "An investor who held only one Indian company's shares and that company ran into serious trouble lost a large share of their money. An investor spread across ten companies in different sectors felt that same company's trouble as only a small dent.",
    demonstration:
      "₹1,00,000 split equally across 10 companies means one company falling 50% only costs you ₹5,000 (5% of the total) — versus losing ₹50,000 (50% of the total) if that one company had been your entire investment.",
    knowledgeCheck: [
      {
        question: "Why does diversification reduce risk?",
        options: [
          "It guarantees higher returns",
          "It spreads exposure so no single company's failure can wipe out the whole portfolio",
          "It removes risk completely",
          "It is required by SEBI for every investor",
        ],
        correctOptionIndex: 1,
        explanation:
          "Diversification reduces the damage any single holding can do to your overall portfolio — it manages risk, it doesn't eliminate it or guarantee returns.",
      },
    ],
    practiceExercise:
      "In the Investment Simulator (once you reach it), try building a portfolio split across at least four different sectors and compare it to a single-company portfolio.",
    commonMistakes: [
      "Believing that owning many stocks in the *same* sector counts as real diversification.",
      "Over-diversifying into so many holdings that you can no longer track or understand any of them.",
    ],
    riskExplanation:
      "Diversification lowers, but never eliminates, risk — in a severe market-wide downturn, most investments can fall together regardless of how spread out they are.",
    glossaryTermSlugs: ["diversification"],
  },
  {
    slug: "compounding",
    courseSlug: level3Course.slug,
    level: 3,
    orderIndex: 9,
    title: "The power of compounding",
    simpleExplanation:
      "Compounding is earning returns not just on your original investment, but also on the returns it already earned — so growth builds on itself over time, accelerating in later years.",
    realWorldAnalogy:
      "It's like a snowball rolling downhill: it picks up snow (returns), and now that bigger snowball picks up even more snow per roll than before.",
    indianMarketExample:
      "₹1,00,000 growing at 10% a year becomes ₹1,10,000 after year one. In year two, the 10% applies to ₹1,10,000 (not just the original ₹1,00,000), giving ₹1,21,000 — the extra ₹1,000 beyond simple 10%-of-original math is compounding at work.",
    demonstration:
      "At 10% annual growth: ₹1,00,000 becomes roughly ₹1,61,000 after 5 years, ₹2,59,000 after 10 years, and ₹6,73,000 after 20 years — growth accelerates over time because every year's gain itself starts earning more.",
    knowledgeCheck: [
      {
        question: "Compounding means:",
        options: [
          "Earning returns only on your original invested amount, every year",
          "Earning returns on both your original amount and on previously earned returns",
          "A guaranteed fixed annual payout",
          "A tax charged on long-term investments",
        ],
        correctOptionIndex: 1,
        explanation:
          "Compounding is specifically about returns generating further returns — which is why starting early and staying invested longer has an outsized effect on the end result.",
      },
    ],
    practiceExercise:
      "Use the Investment Simulator's compounding projection tool with two different time horizons (e.g. 10 years vs. 25 years) at the same rate, and compare the final values.",
    commonMistakes: [
      "Underestimating how much of long-term growth comes from time itself, not just the rate of return.",
      "Expecting compounding to work in a straight line every single year — real returns are uneven, even if the long-run average compounds.",
    ],
    riskExplanation:
      "Compounding projections assume a steady rate of return for illustration. Real markets don't grow smoothly — some years are negative. These are simulated educational scenarios, not predictions or guarantees of future returns.",
    glossaryTermSlugs: ["compounding"],
  },
  {
    slug: "risk-and-return",
    courseSlug: level3Course.slug,
    level: 3,
    orderIndex: 10,
    title: "Risk and return",
    simpleExplanation:
      "Risk and return are linked: investments offering the chance of higher returns generally also carry a higher chance of losing money, while safer options typically offer lower expected returns.",
    realWorldAnalogy:
      "A fixed bank deposit is like a slow, steady bus — you'll reliably arrive, but not quickly. Shares are more like driving yourself — potentially much faster, but with a real chance of a worse outcome along the way.",
    indianMarketExample:
      "A government bond and a small, newer Indian company's shares might both be available to invest in — the bond offers modest, more predictable returns; the small company could grow much faster, or could also fail.",
    demonstration:
      "Historically, equities as an asset class have shown higher average long-term returns than fixed deposits, but also much larger year-to-year swings, including multi-year periods of loss that fixed deposits don't experience.",
    knowledgeCheck: [
      {
        question: "What does the risk-return relationship generally describe?",
        options: [
          "Higher potential returns usually come with higher risk of loss",
          "Risk and return are unrelated to each other",
          "Safer investments always return more than risky ones",
          "All investments carry exactly the same risk",
        ],
        correctOptionIndex: 0,
        explanation:
          "This is a foundational investing relationship: chasing higher expected returns generally means accepting a higher chance and/or size of potential loss.",
      },
    ],
    practiceExercise:
      "List three investment options you know of (e.g. savings account, fixed deposit, shares) and rank them from lowest to highest risk, based on what you've learned.",
    commonMistakes: [
      "Chasing the highest possible return without honestly assessing the risk that comes with it.",
      "Assuming 'safe' investments have zero risk — even fixed deposits carry inflation risk (your money's buying power can still shrink).",
    ],
    riskExplanation:
      "There is no investment that offers high returns with no risk — any claim of that kind should be treated with serious suspicion.",
    glossaryTermSlugs: ["risk-return-tradeoff"],
  },
  {
    slug: "building-an-investment-plan",
    courseSlug: level3Course.slug,
    level: 3,
    orderIndex: 11,
    title: "Putting it together: a simple investment plan",
    simpleExplanation:
      "A basic investment plan combines everything in this level: decide your time horizon, diversify across companies/sectors, understand the fundamentals of what you hold, and accept an honest level of risk for your goals.",
    realWorldAnalogy:
      "It's like planning a long road trip: you pick a destination (goal), a reasonable route (diversified holdings), check your vehicle's condition (fundamentals) and prepare for some bad weather along the way (risk).",
    indianMarketExample:
      "An investor saving for a goal 15 years away might build a diversified portfolio across several sectors, reviewed yearly, rather than reacting to every day's market news.",
    demonstration:
      "A simple illustrative plan: split virtual money across 6–8 companies in different sectors, hold with a multi-year horizon, and use the Investment Simulator's projection tools to see how different assumptions play out — without expecting any projection to be a guarantee.",
    knowledgeCheck: [
      {
        question: "A sound basic investment plan generally includes:",
        options: [
          "Putting all money into one stock that is currently trending",
          "A time horizon, diversification, basic fundamentals understanding, and realistic risk expectations",
          "Trading as frequently as possible",
          "Waiting for guaranteed-return opportunities",
        ],
        correctOptionIndex: 1,
        explanation:
          "This level's lessons combine into a simple, repeatable framework: horizon, diversification, fundamentals and risk awareness — not a shortcut or a guarantee.",
      },
    ],
    practiceExercise:
      "In the Investment Simulator, build one portfolio with a specific goal and time horizon in mind, and write one sentence explaining your reasoning for each holding.",
    commonMistakes: [
      "Building a plan once and never revisiting it as circumstances change.",
      "Treating any plan — however sound — as a guarantee of a specific outcome.",
    ],
    riskExplanation:
      "No investment plan removes risk. This lesson and the simulator tools that go with it are educational — they are not personalized financial advice and do not guarantee any result.",
    glossaryTermSlugs: [],
  },
];
