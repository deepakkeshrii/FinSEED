import { Decimal } from "decimal.js";

/**
 * Deterministic "simulated live" price generator (ARCHITECTURE.md §5). It never reads a real
 * market feed — it walks away from the last official historical close using a seeded
 * pseudo-random sequence, so the same (symbol, lastClose, minute) always produces the same
 * price. Determinism matters for two reasons: it's unit-testable without mocking randomness,
 * and two users looking at the same instrument in the same minute see the same "Simulated
 * Price" instead of two disagreeing random numbers. Callers are responsible for only invoking
 * this during simulated market hours and for labeling the result `SIMULATED`, never `LIVE`.
 */

/** FNV-1a: a small, fast, well-distributed string hash — good enough for a PRNG seed, not for security. */
function hashSeed(seed: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** Mulberry32: a tiny deterministic PRNG, seeded, producing floats in [0, 1). */
function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface SimulatedPriceInput {
  symbol: string;
  lastClose: string;
  /** Minutes elapsed since the simulated session opened (e.g. minutes since 9:15 IST). Clamped to >= 0. */
  minutesIntoSession: number;
  /** Maximum fractional drift allowed away from lastClose over a session, e.g. 0.03 for ±3%. Default 0.03. */
  maxDriftFraction?: number;
}

/**
 * Walks forward from the session open one simulated minute at a time, accumulating small
 * deterministic steps and reflecting off a ±maxDriftFraction band, so the price can wander
 * but never runs away. Looping per call is cheap (at most a few hundred simulated-session
 * minutes) and keeps the function pure — no state is kept between calls.
 */
export function simulatedPrice({
  symbol,
  lastClose,
  minutesIntoSession,
  maxDriftFraction = 0.03,
}: SimulatedPriceInput): string {
  const close = new Decimal(lastClose);
  const totalMinutes = Math.max(0, Math.floor(minutesIntoSession));

  let drift = 0;
  for (let minute = 0; minute <= totalMinutes; minute++) {
    const random = mulberry32(hashSeed(`${symbol}:${minute}`));
    const step = (random() - 0.5) * 0.004; // up to ±0.2% change per simulated minute
    drift += step;
    if (drift > maxDriftFraction) drift = maxDriftFraction - (drift - maxDriftFraction);
    if (drift < -maxDriftFraction) drift = -maxDriftFraction + (-maxDriftFraction - drift);
  }

  const price = close.times(new Decimal(1).plus(drift));
  return price.toFixed(2);
}
