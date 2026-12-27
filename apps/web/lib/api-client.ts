import type {
  AssessmentAttemptResult,
  AssessmentAttemptSummary,
  AuthTokens,
  AuthenticatedUser,
  ChallengeSnapshot,
  CompoundingProjectionRequest,
  CompoundingProjectionResponse,
  ContributeToPortfolioInput,
  CreateInvestmentPortfolioInput,
  CreateJournalEntryInput,
  DashboardSnapshot,
  DividendProjectionRequest,
  DividendProjectionResponse,
  DownturnStressRequest,
  DownturnStressResponse,
  HoldingSnapshot,
  InstrumentDetail,
  InstrumentSummary,
  InvestmentPortfolioSnapshot,
  JournalEntrySnapshot,
  LessonProgressSnapshot,
  LessonProgressStatus,
  LoginInput,
  OrderSnapshot,
  PlaceOrderInput,
  PriceBar,
  QuizDetail,
  QuizResult,
  QuizSummary,
  SetInvestmentAllocationsInput,
  SignupInput,
  SimulatedPricePoint,
  SubmitAssessmentAttemptInput,
  SubmitQuizInput,
  TradeSnapshot,
  UpdateJournalEntryInput,
  WalletContext,
  WalletSnapshot,
  WatchlistSnapshot,
} from "@finseed/shared-types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000";
const TOKENS_KEY = "finseed.tokens";

/**
 * Bearer tokens in localStorage are the simple choice for this phase's demo-able login
 * flow. Moving to httpOnly cookies (or another hardened storage) is a Phase 7 hardening
 * item (ARCHITECTURE.md §9), not a Foundations-phase concern.
 */
function readTokens(): AuthTokens | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(TOKENS_KEY);
  return raw ? (JSON.parse(raw) as AuthTokens) : null;
}

function writeTokens(tokens: AuthTokens): void {
  window.localStorage.setItem(TOKENS_KEY, JSON.stringify(tokens));
}

export function clearTokens(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKENS_KEY);
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function parseError(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { message?: string | string[] };
    return Array.isArray(body.message) ? body.message.join(", ") : (body.message ?? res.statusText);
  } catch {
    return res.statusText;
  }
}

async function request<T>(path: string, init: RequestInit = {}, retried = false): Promise<T> {
  const tokens = readTokens();
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  if (tokens) headers.set("Authorization", `Bearer ${tokens.accessToken}`);

  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });

  if (res.status === 401 && tokens && !retried) {
    const refreshed = await tryRefresh(tokens.refreshToken);
    if (refreshed) {
      writeTokens(refreshed);
      return request<T>(path, init, true);
    }
    clearTokens();
  }

  if (!res.ok) {
    throw new ApiError(res.status, await parseError(res));
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

async function tryRefresh(refreshToken: string): Promise<AuthTokens | null> {
  try {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    return res.ok ? ((await res.json()) as AuthTokens) : null;
  } catch {
    return null;
  }
}

export async function signup(input: SignupInput): Promise<AuthenticatedUser> {
  const tokens = await request<AuthTokens>("/auth/signup", {
    method: "POST",
    body: JSON.stringify(input),
  });
  writeTokens(tokens);
  return getMe();
}

export async function login(input: LoginInput): Promise<AuthenticatedUser> {
  const tokens = await request<AuthTokens>("/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  });
  writeTokens(tokens);
  return getMe();
}

export async function logout(): Promise<void> {
  const tokens = readTokens();
  clearTokens();
  if (!tokens) return;
  await fetch(`${API_BASE}/auth/logout`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken: tokens.refreshToken }),
  }).catch(() => undefined);
}

export function getMe(): Promise<AuthenticatedUser> {
  return request<AuthenticatedUser>("/auth/me");
}

export function isLoggedIn(): boolean {
  return readTokens() !== null;
}

export function getWalletSnapshot(context: WalletContext): Promise<WalletSnapshot> {
  return request<WalletSnapshot>(`/wallet/${context}`);
}

export function listLessonProgress(): Promise<LessonProgressSnapshot[]> {
  return request<LessonProgressSnapshot[]>("/content/progress");
}

export function setLessonProgress(lessonSlug: string, status: LessonProgressStatus): Promise<LessonProgressSnapshot> {
  return request<LessonProgressSnapshot>(`/content/lessons/${lessonSlug}/progress`, {
    method: "POST",
    body: JSON.stringify({ status }),
  });
}

export function submitLessonQuiz(lessonSlug: string, input: SubmitQuizInput): Promise<QuizResult> {
  return request<QuizResult>(`/content/lessons/${lessonSlug}/quiz`, {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function searchInstruments(query: string): Promise<InstrumentSummary[]> {
  const params = query ? `?q=${encodeURIComponent(query)}` : "";
  return request<InstrumentSummary[]>(`/market-data/instruments${params}`);
}

export function getInstrument(symbol: string): Promise<InstrumentDetail> {
  return request<InstrumentDetail>(`/market-data/instruments/${symbol}`);
}

export function getInstrumentHistory(symbol: string): Promise<PriceBar[]> {
  return request<PriceBar[]>(`/market-data/instruments/${symbol}/history`);
}

export function getSimulatedPrice(symbol: string): Promise<SimulatedPricePoint | null> {
  return request<SimulatedPricePoint | null>(`/market-data/instruments/${symbol}/simulated-price`);
}

export function listWatchlists(): Promise<WatchlistSnapshot[]> {
  return request<WatchlistSnapshot[]>("/trading-simulator/watchlists");
}

export function createWatchlist(name: string): Promise<WatchlistSnapshot> {
  return request<WatchlistSnapshot>("/trading-simulator/watchlists", { method: "POST", body: JSON.stringify({ name }) });
}

export function addWatchlistItem(watchlistId: string, symbol: string): Promise<WatchlistSnapshot> {
  return request<WatchlistSnapshot>(`/trading-simulator/watchlists/${watchlistId}/items`, {
    method: "POST",
    body: JSON.stringify({ symbol }),
  });
}

export function removeWatchlistItem(watchlistId: string, symbol: string): Promise<WatchlistSnapshot> {
  return request<WatchlistSnapshot>(`/trading-simulator/watchlists/${watchlistId}/items/${symbol}`, {
    method: "DELETE",
  });
}

export function placeOrder(input: PlaceOrderInput): Promise<OrderSnapshot> {
  return request<OrderSnapshot>("/trading-simulator/orders", { method: "POST", body: JSON.stringify(input) });
}

export function cancelOrder(orderId: string): Promise<OrderSnapshot> {
  return request<OrderSnapshot>(`/trading-simulator/orders/${orderId}/cancel`, { method: "POST" });
}

export function listOrders(): Promise<OrderSnapshot[]> {
  return request<OrderSnapshot[]>("/trading-simulator/orders");
}

export function listTrades(): Promise<TradeSnapshot[]> {
  return request<TradeSnapshot[]>("/trading-simulator/trades");
}

export function listHoldings(): Promise<HoldingSnapshot[]> {
  return request<HoldingSnapshot[]>("/trading-simulator/holdings");
}

export function listJournalEntries(): Promise<JournalEntrySnapshot[]> {
  return request<JournalEntrySnapshot[]>("/journal/entries");
}

export function createJournalEntry(input: CreateJournalEntryInput): Promise<JournalEntrySnapshot> {
  return request<JournalEntrySnapshot>("/journal/entries", { method: "POST", body: JSON.stringify(input) });
}

export function updateJournalEntry(entryId: string, input: UpdateJournalEntryInput): Promise<JournalEntrySnapshot> {
  return request<JournalEntrySnapshot>(`/journal/entries/${entryId}`, { method: "PUT", body: JSON.stringify(input) });
}

export function listQuizzes(): Promise<QuizSummary[]> {
  return request<QuizSummary[]>("/assessments");
}

export function getQuiz(quizId: string): Promise<QuizDetail> {
  return request<QuizDetail>(`/assessments/${quizId}`);
}

export function submitAssessmentAttempt(
  quizId: string,
  input: SubmitAssessmentAttemptInput,
): Promise<AssessmentAttemptResult> {
  return request<AssessmentAttemptResult>(`/assessments/${quizId}/attempts`, {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function listAssessmentAttempts(quizId?: string): Promise<AssessmentAttemptSummary[]> {
  const query = quizId ? `?quizId=${encodeURIComponent(quizId)}` : "";
  return request<AssessmentAttemptSummary[]>(`/assessments/attempts${query}`);
}

export function getDashboardSnapshot(): Promise<DashboardSnapshot> {
  return request<DashboardSnapshot>("/dashboard");
}

export function listInvestmentPortfolios(): Promise<InvestmentPortfolioSnapshot[]> {
  return request<InvestmentPortfolioSnapshot[]>("/investment-simulator/portfolios");
}

export function createInvestmentPortfolio(input: CreateInvestmentPortfolioInput): Promise<InvestmentPortfolioSnapshot> {
  return request<InvestmentPortfolioSnapshot>("/investment-simulator/portfolios", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function setInvestmentAllocations(
  portfolioId: string,
  input: SetInvestmentAllocationsInput,
): Promise<InvestmentPortfolioSnapshot> {
  return request<InvestmentPortfolioSnapshot>(`/investment-simulator/portfolios/${portfolioId}/allocations`, {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function contributeToPortfolio(
  portfolioId: string,
  input: ContributeToPortfolioInput,
): Promise<InvestmentPortfolioSnapshot> {
  return request<InvestmentPortfolioSnapshot>(`/investment-simulator/portfolios/${portfolioId}/contributions`, {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function projectCompounding(input: CompoundingProjectionRequest): Promise<CompoundingProjectionResponse> {
  return request<CompoundingProjectionResponse>("/investment-simulator/projections/compounding", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function projectDividend(input: DividendProjectionRequest): Promise<DividendProjectionResponse> {
  return request<DividendProjectionResponse>("/investment-simulator/projections/dividend", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function projectDownturn(input: DownturnStressRequest): Promise<DownturnStressResponse> {
  return request<DownturnStressResponse>("/investment-simulator/projections/downturn", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function listChallenges(): Promise<ChallengeSnapshot[]> {
  return request<ChallengeSnapshot[]>("/challenges");
}

export function completeChallenge(slug: string): Promise<ChallengeSnapshot> {
  return request<ChallengeSnapshot>(`/challenges/${slug}/complete`, { method: "POST" });
}

/** The raw access token, for the WebSocket handshake (`auth: { token }`) — RealtimeGateway reads the same bearer token the REST API does. */
export function getAccessTokenForSocket(): string | null {
  return readTokens()?.accessToken ?? null;
}
