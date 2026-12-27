import type { CourseContent, LessonContent } from "../types.js";

export const level1Course: CourseContent = {
  slug: "level-1-complete-beginner",
  level: 1,
  title: "Level 1: Complete Beginner",
  summary:
    "Start from zero. What money and investing actually mean, what a share is, and the basic accounts and institutions you'll keep hearing about.",
};

export const level1Lessons: LessonContent[] = [
  {
    slug: "what-is-money-and-investing",
    courseSlug: level1Course.slug,
    level: 1,
    orderIndex: 1,
    title: "What is money and investing?",
    simpleExplanation:
      "Money is a tool for storing and exchanging value. Investing means putting your money into something today — expecting it to grow in value — instead of spending it or leaving it idle, in exchange for taking on some risk that it might not grow, or might even shrink.",
    realWorldAnalogy:
      "Think of planting a seed instead of eating it. Eating it (spending) gives you something now. Planting it (investing) gives you nothing today, but if it grows well, you get far more back later — and if the soil is bad, you might get less than you planted, or nothing at all.",
    indianMarketExample:
      "If you keep ₹10,000 in cash at home, it's still ₹10,000 next year — but it buys less, because prices rise over time (inflation). If you had instead bought shares of a well-run Indian company, and its business grew, that ₹10,000 could be worth more. It could also be worth less — that's the trade-off investing makes.",
    demonstration:
      "Suppose rice costs ₹40/kg today and inflation runs at 6% a year. In 10 years, at the same price rise, it could cost roughly ₹72/kg. ₹10,000 kept as cash buys less rice then. ₹10,000 invested at 10% a year would grow to roughly ₹25,900 — comfortably ahead of that price rise. (This is a simplified illustration, not a forecast — see the risk note below.)",
    knowledgeCheck: [
      {
        question: "What is the main difference between saving cash at home and investing?",
        options: [
          "Saving is illegal; investing is legal",
          "Investing exposes your money to risk and the chance of growth; cash held at home does neither",
          "There is no real difference",
          "Investing guarantees your money will grow",
        ],
        correctOptionIndex: 1,
        explanation:
          "Cash at home keeps its face value but loses buying power to inflation over time. Investing accepts risk (the value can fall) in exchange for the possibility of growth that can outpace inflation.",
      },
    ],
    practiceExercise:
      "Write down one thing you're saving up for. Note today's price. Look up India's current inflation rate and estimate what that same item might cost in 5 years if prices keep rising at that rate.",
    commonMistakes: [
      "Treating 'investing' and 'gambling' as the same thing — investing is about owning a share of something productive, not betting on a random outcome.",
      "Believing all investments grow steadily — real returns go up and down, sometimes sharply.",
      "Waiting for the 'perfect' amount of money before starting, instead of starting small and learning.",
    ],
    riskExplanation:
      "Every investment carries risk: the value can fall, sometimes below what you put in, and past growth never guarantees future growth. This lesson's numbers are for illustration only — they are not a prediction or a promise.",
    glossaryTermSlugs: [],
  },
  {
    slug: "what-is-the-stock-market",
    courseSlug: level1Course.slug,
    level: 1,
    orderIndex: 2,
    title: "What is the stock market?",
    simpleExplanation:
      "The stock market is a regulated marketplace where people buy and sell small ownership pieces of companies, called shares. Prices move up and down based on how many people want to buy versus sell at any moment.",
    realWorldAnalogy:
      "Picture a large, well-supervised fruit market. Many stalls (companies) sell their produce (shares). Prices rise when more people want to buy than sell, and fall when more want to sell than buy — except here, an umpire (the regulator) makes sure no one cheats.",
    indianMarketExample:
      "In India, 'the stock market' mainly refers to trading on the NSE and BSE, under rules set by SEBI. When you hear 'the market was up today,' it usually means index values like the Nifty 50 or Sensex rose.",
    demonstration:
      "If a company has 1,000 shares outstanding and investors are willing to pay ₹250 for one, that share's price is ₹250 right now. If tomorrow more people want to buy than sell, the price might rise to ₹260; if more want to sell, it might fall to ₹240 — with no change at all to the company's actual business that day.",
    knowledgeCheck: [
      {
        question: "What mainly causes a share's price to move in the short term?",
        options: [
          "A government stamp that changes once a year",
          "The balance between how many people want to buy versus sell at that moment",
          "The size of the company's office",
          "The founder's mood",
        ],
        correctOptionIndex: 1,
        explanation:
          "Short-term price moves mostly reflect the live balance of buying and selling demand, even though over the long run a company's actual business performance tends to matter more.",
      },
    ],
    practiceExercise:
      "Open the Stock Market Explorer (once available) and find the current Nifty 50 level. Check it again tomorrow and note whether it rose or fell.",
    commonMistakes: [
      "Assuming a single day's price move tells you much about a company's real health.",
      "Confusing 'the stock market' with any one company — it's the whole marketplace, not a single entity.",
    ],
    riskExplanation:
      "Prices can be volatile and unpredictable, especially in the short term. Nobody — not an expert, not an app — can reliably predict tomorrow's price moves.",
    glossaryTermSlugs: ["stock-market", "stock-exchange", "share", "sebi", "nifty", "sensex"],
  },
  {
    slug: "what-is-a-share",
    courseSlug: level1Course.slug,
    level: 1,
    orderIndex: 3,
    title: "What is a share?",
    simpleExplanation:
      "A share is one small, equal unit of ownership in a company. Owning shares makes you a part-owner of that business, with a claim proportional to how many shares you hold.",
    realWorldAnalogy:
      "Imagine a pizza cut into 100 equal slices. If you own 1 slice, you own 1% of the whole pizza. A company's shares work the same way — just with a business instead of a pizza, and usually millions of slices instead of 100.",
    indianMarketExample:
      "If a company has 10,00,00,000 (10 crore) shares outstanding and you own 100 of them, you own 0.00001% of the company — tiny, but real. As a shareholder you could, in principle, get a vote at its shareholder meetings and a share of any dividend it pays.",
    demonstration:
      "A company has issued 1,000 shares in total. You buy 10 of them. You now own 10 ÷ 1,000 = 1% of the company. If the company's total value (its market capitalization) is ₹10,00,000, your stake is worth roughly ₹10,000 — before accounting for what you actually paid per share.",
    knowledgeCheck: [
      {
        question: "If a company has 2,000 shares and you own 20 of them, what percentage of the company do you own?",
        options: ["20%", "2%", "1%", "0.2%"],
        correctOptionIndex: 2,
        explanation: "20 ÷ 2,000 = 0.01 = 1%. Ownership percentage is simply the shares you hold divided by total shares outstanding.",
      },
    ],
    practiceExercise:
      "Pick any Indian company you've heard of. Look up (once the Explorer is available) how many total shares it has outstanding, and calculate what percentage one single share represents.",
    commonMistakes: [
      "Thinking you need to own 'a lot' of a company for your ownership to be real — even one share is genuine, proportional ownership.",
      "Confusing a share's price with the company's total size — a ₹50 share in a huge company and a ₹500 share in a tiny one are not comparable without knowing the share count.",
    ],
    riskExplanation:
      "As a part-owner, you also share in the downside: if the company does badly, your shares can lose value, and in the worst case (bankruptcy) become worthless.",
    glossaryTermSlugs: ["share", "equity-share", "market-capitalization"],
  },
  {
    slug: "why-do-companies-issue-shares",
    courseSlug: level1Course.slug,
    level: 1,
    orderIndex: 4,
    title: "Why do companies issue shares?",
    simpleExplanation:
      "Companies issue (sell) shares to raise money — capital — that they can use to grow the business, without having to borrow it and pay it back with interest.",
    realWorldAnalogy:
      "Imagine you want to open a shop but don't have enough money. Instead of taking a loan you must repay with interest, you invite a few friends to each put in money in exchange for a slice of future profits. They share the upside with you — and the risk, if the shop doesn't do well.",
    indianMarketExample:
      "When an Indian startup wants to build new factories or expand into new cities, it can raise money by selling shares to the public through an IPO, rather than only relying on bank loans.",
    demonstration:
      "A company needs ₹10 crore to build a new plant. Instead of borrowing it, it issues 10,00,000 new shares at ₹100 each, raising exactly ₹10 crore from investors who each become part-owners — no interest payments required, but existing owners now own a smaller percentage of a (hopefully) bigger company.",
    knowledgeCheck: [
      {
        question: "What is one key advantage to a company of raising money by issuing shares instead of taking a loan?",
        options: [
          "Shares never have to be accounted for",
          "It doesn't create a legal obligation to repay with interest, the way a loan does",
          "Shareholders have no rights at all",
          "It guarantees the company will succeed",
        ],
        correctOptionIndex: 1,
        explanation:
          "Unlike a loan, issuing shares raises money without a fixed repayment schedule or interest — the trade-off is that the company gives up a slice of ownership and future profit instead.",
      },
    ],
    practiceExercise:
      "Think of a business you'd like to start. Decide whether, in your situation, you'd rather raise money from a bank loan or by selling a stake to investors, and write one sentence on why.",
    commonMistakes: [
      "Assuming issuing shares is 'free money' for a company — it dilutes existing owners' percentage stake and comes with its own obligations (like disclosure and governance rules).",
      "Thinking only struggling companies issue shares — healthy, growing companies do it too, to fund expansion.",
    ],
    riskExplanation:
      "When a company issues more shares later (a follow-on offering), existing shareholders' percentage ownership shrinks unless they buy more — known as dilution.",
    glossaryTermSlugs: ["share", "ipo"],
  },
  {
    slug: "what-are-nse-and-bse",
    courseSlug: level1Course.slug,
    level: 1,
    orderIndex: 5,
    title: "What are NSE and BSE?",
    simpleExplanation:
      "The NSE (National Stock Exchange) and BSE (Bombay Stock Exchange) are India's two main stock exchanges — the regulated marketplaces where shares of listed Indian companies are actually bought and sold.",
    realWorldAnalogy:
      "If companies are shops, exchanges are the organized markets the shops operate in — with fixed opening hours, rules everyone must follow, and officials making sure trades are fair.",
    indianMarketExample:
      "Most actively traded Indian companies are listed on both the NSE and the BSE. A broker's app typically lets you choose which exchange to route your order through, though the share you end up owning is the same either way.",
    demonstration:
      "A company lists on both exchanges. Its price on the NSE might be ₹502.10 and on the BSE ₹502.05 at the same instant — tiny differences that professional traders quickly trade away, since buying low on one and selling high on the other is an easy profit until prices converge.",
    knowledgeCheck: [
      {
        question: "What are the NSE and BSE?",
        options: [
          "Two companies you can buy shares of",
          "India's two main regulated stock exchanges, where shares are traded",
          "Government ministries",
          "Mutual fund schemes",
        ],
        correctOptionIndex: 1,
        explanation:
          "NSE and BSE are marketplaces (exchanges) for trading shares, not companies or funds you invest in directly.",
      },
    ],
    practiceExercise:
      "Note down: which exchange's benchmark is the Nifty 50, and which one's benchmark is the Sensex? (You'll use this again in the next lesson.)",
    commonMistakes: [
      "Confusing an exchange (a marketplace) with a company listed on it, or with a broker (who gives you access to the exchange).",
      "Thinking a share trades at a meaningfully different 'real' price depending on the exchange — in liquid stocks the two stay nearly identical.",
    ],
    riskExplanation:
      "Trading is generally safe and regulated on these exchanges, but regulation protects against fraud and unfair practices — it does not protect you from the market simply moving against you.",
    glossaryTermSlugs: ["nse", "bse", "stock-exchange", "sebi"],
  },
  {
    slug: "what-is-nifty-and-sensex",
    courseSlug: level1Course.slug,
    level: 1,
    orderIndex: 6,
    title: "What is NIFTY and SENSEX?",
    simpleExplanation:
      "The Nifty 50 and the Sensex are market indices — single numbers that summarize how a basket of major Indian companies' shares is doing overall, used as a quick read on 'how the market is doing' as a whole.",
    realWorldAnalogy:
      "Think of a school's average test score. It doesn't tell you about any one student, but it gives you a quick sense of how the whole class performed. An index does the same for a basket of stocks.",
    indianMarketExample:
      "The Nifty 50, maintained by the NSE, tracks 50 large companies across industries. The Sensex, maintained by the BSE, tracks 30. News headlines like 'Sensex closes 400 points higher' are describing the index's level, not any single stock.",
    demonstration:
      "If the Nifty 50 starts the day at 22,000 and ends at 22,220, that's a rise of 220 points, or exactly 1% (220 ÷ 22,000). That doesn't mean every one of the 50 companies rose 1% — some may have risen more, some fallen — the index blends them together, weighted by size.",
    knowledgeCheck: [
      {
        question: "If the Nifty 50 rises 2% in a day, what does that tell you?",
        options: [
          "Every single one of the 50 companies rose exactly 2%",
          "The overall, size-weighted basket of those 50 companies rose 2% on average",
          "The RBI changed interest rates",
          "All Indian companies rose 2%",
        ],
        correctOptionIndex: 1,
        explanation:
          "An index move is a weighted average across its basket of companies — individual stocks within it can move quite differently from the index itself.",
      },
    ],
    practiceExercise:
      "Find today's Nifty 50 and Sensex closing levels. Calculate the percentage change for each from the previous day's close.",
    commonMistakes: [
      "Assuming an index move applies equally to every stock in it.",
      "Thinking the index number itself (e.g. '22,000') has meaning on its own — only its change over time, or relative to its own history, is informative.",
    ],
    riskExplanation:
      "An index can still fall significantly during a bear market — indices reduce company-specific risk by diversifying across many stocks, but they do not eliminate overall market risk.",
    glossaryTermSlugs: ["market-index", "nifty", "sensex"],
  },
  {
    slug: "what-is-a-demat-account",
    courseSlug: level1Course.slug,
    level: 1,
    orderIndex: 7,
    title: "What is a demat account?",
    simpleExplanation:
      "A demat (dematerialized) account is an electronic account that holds your shares as digital records instead of paper share certificates — the same way a bank account holds your money as digital numbers instead of physical cash.",
    realWorldAnalogy:
      "Before bank accounts were common, people kept cash and gold at home. A bank account moved that value into a safer, trackable, electronic record. A demat account does the same thing for share ownership.",
    indianMarketExample:
      "In India, every demat account is held at one of two depositories — NSDL or CDSL — usually opened for you through your broker (who acts as a depository participant).",
    demonstration:
      "You buy 50 shares of a company through your broker's app. Within a couple of business days, those 50 shares appear as a line item in your demat account statement — no paper certificate ever changes hands.",
    knowledgeCheck: [
      {
        question: "What does a demat account actually hold?",
        options: [
          "Physical paper share certificates",
          "Your electronic record of share ownership",
          "Your cash balance for trading",
          "Your tax returns",
        ],
        correctOptionIndex: 1,
        explanation:
          "A demat account is purely for holding shares (and similar securities) electronically. Cash for trading sits in your linked trading/bank account, not the demat account itself.",
      },
    ],
    practiceExercise:
      "List the two Indian depositories mentioned in this lesson, and write one sentence on how a 'depository participant' relates to them.",
    commonMistakes: [
      "Confusing a demat account (which holds shares) with a trading account (which you use to place orders) — they work together but do different jobs.",
      "Assuming you need a separate demat account for every broker — in practice one demat account can be linked to the trading accounts you use it with.",
    ],
    riskExplanation:
      "A demat account makes ownership electronic and trackable, but it doesn't protect the value of what's inside it — your shares can still rise or fall in price.",
    glossaryTermSlugs: ["demat-account", "depository", "depository-participant", "broker"],
  },
  {
    slug: "what-is-a-trading-account",
    courseSlug: level1Course.slug,
    level: 1,
    orderIndex: 8,
    title: "What is a trading account?",
    simpleExplanation:
      "A trading account is the account you actually use to place buy and sell orders on a stock exchange. It works alongside your demat account (which stores the shares) and your bank account (which holds the cash).",
    realWorldAnalogy:
      "If a demat account is like a locker that holds your shares, a trading account is like the counter where you place your order to put something into, or take something out of, that locker.",
    indianMarketExample:
      "When you open an account with an Indian broker like Zerodha, Groww or Upstox, you're typically opening a trading account (to place orders) linked to a demat account (to hold the shares) and your bank account (for the money).",
    demonstration:
      "You place a buy order for 10 shares at ₹200 each through your trading account. ₹2,000 (plus any charges) is debited from your linked bank account, and once the trade settles, 10 shares appear in your demat account.",
    knowledgeCheck: [
      {
        question: "What is the trading account's specific job, as distinct from the demat account?",
        options: [
          "It's where your shares are electronically stored long-term",
          "It's the account you use to actually place buy and sell orders",
          "It's a type of mutual fund",
          "It's issued by SEBI directly to investors",
        ],
        correctOptionIndex: 1,
        explanation:
          "The trading account is the order-placing interface; the demat account is the electronic storage for the shares that result from those orders.",
      },
    ],
    practiceExercise:
      "Write, in your own words, the three accounts involved in buying a share in India (trading, demat, bank) and what each one is for.",
    commonMistakes: [
      "Thinking you can buy shares with only a bank account and no trading account — you need a trading account (via a registered broker) to actually place orders on an exchange.",
      "Mixing up which account holds the cash (bank/trading) versus which holds the shares (demat).",
    ],
    riskExplanation:
      "A trading account makes it very easy to place orders quickly — which also makes it easy to trade impulsively. The ease of access is not, by itself, a reason to trade often.",
    glossaryTermSlugs: ["trading-account", "demat-account", "broker"],
  },
];
