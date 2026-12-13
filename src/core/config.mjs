// ---------------------------------------------------------------------------
// Slot Lab — game definition (the "spec sheet")
//
// This file is the single source of truth for the game's maths:
//   * reels and their symbol weights
//   * the paytable
//   * scatter pays and the free-spin feature
//   * the 20 paylines
//
// Everything else in the engine reads from here. Change a number here and the
// whole game (RTP, volatility, feel) changes with it. That is deliberate: this
// file IS the product on the B2B side, and the toy on the consumer side.
// ---------------------------------------------------------------------------

export const GAME_ID = 'slot-forge-lab';
export const GAME_NAME = 'Slot Lab';
export const VERSION = '0.1.0';

export const REELS = 5;
export const ROWS = 3;

export const WILD = 'WILD';
export const SCATTER = 'SCATTER';

/** Every symbol that can appear on a reel. */
export const SYMBOLS = Object.freeze([
  '10', 'J', 'Q', 'K', 'A', 'GEM', 'CROWN', 'SEVEN', WILD, SCATTER,
]);

/** Symbols evaluated on paylines (scatter pays anywhere, so it is not here). */
export const PAY_SYMBOLS = Object.freeze([
  WILD, 'SEVEN', 'CROWN', 'GEM', 'A', 'K', 'Q', 'J', '10',
]);

/** Display order, strongest first. */
export const PAY_ORDER = Object.freeze([
  WILD, 'SEVEN', 'CROWN', 'GEM', 'A', 'K', 'Q', 'J', '10', SCATTER,
]);

/**
 * Paytable, in credits per line bet of 1.
 * Keys are run length (3, 4 or 5 matching symbols from the leftmost reel).
 *
 * Tuned by tools/tune.mjs to hit 96.00% RTP.
 */
export const PAYTABLE = Object.freeze({
  SEVEN: { 3: 37, 4: 294, 5: 2718 },
  CROWN: { 3: 24, 4: 156, 5: 1356 },
  GEM: { 3: 16, 4: 99, 5: 810 },
  A: { 3: 10, 4: 59, 5: 407 },
  K: { 3: 7, 4: 39, 5: 270 },
  Q: { 3: 5, 4: 30, 5: 203 },
  J: { 3: 5, 4: 24, 5: 170 },
  '10': { 3: 2, 4: 20, 5: 136 },
  WILD: { 3: 119, 4: 779, 5: 6781 },
});

/** Scatter pays, as a multiple of TOTAL bet, for 3 / 4 / 5+ scatters. */
export const SCATTER_PAYS = Object.freeze({ 3: 2, 4: 7, 5: 36 });

/**
 * Reel weight tables. Weights are relative, not percentages — the engine
 * normalises each reel to sum to 1. Identical totals make the maths read clean.
 *
 * Model: every visible cell is drawn independently from its reel's weight
 * table (a "virtual reel" / cell-weighted model). This is the standard way
 * modern online slots are designed, and it is what makes the maths exactly
 * computable rather than estimated. See docs/MODEL.md.
 */
export const REEL_WEIGHTS = Object.freeze([
  // reel 1 — slightly low-heavy
  { '10': 20, J: 17, Q: 14, K: 12, A: 10, GEM: 7, CROWN: 5, SEVEN: 3, WILD: 3, SCATTER: 3 },
  // reel 2 — baseline
  { '10': 18, J: 16, Q: 14, K: 12, A: 10, GEM: 8, CROWN: 6, SEVEN: 4, WILD: 3, SCATTER: 3 },
  // reel 3 — the wild-ish middle reel
  { '10': 17, J: 16, Q: 14, K: 12, A: 10, GEM: 8, CROWN: 6, SEVEN: 4, WILD: 4, SCATTER: 3 },
  // reel 4 — baseline
  { '10': 18, J: 16, Q: 14, K: 12, A: 10, GEM: 8, CROWN: 6, SEVEN: 4, WILD: 3, SCATTER: 3 },
  // reel 5 — slightly high-heavy
  { '10': 15, J: 15, Q: 14, K: 13, A: 11, GEM: 9, CROWN: 7, SEVEN: 5, WILD: 3, SCATTER: 2 },
]);

/** 20 fixed paylines. Each array is the row index used on reels 1..5. */
export const LINES = Object.freeze([
  [1, 1, 1, 1, 1],
  [0, 0, 0, 0, 0],
  [2, 2, 2, 2, 2],
  [0, 1, 2, 1, 0],
  [2, 1, 0, 1, 2],
  [0, 0, 1, 0, 0],
  [2, 2, 1, 2, 2],
  [1, 0, 0, 0, 1],
  [1, 2, 2, 2, 1],
  [0, 1, 1, 1, 0],
  [2, 1, 1, 1, 2],
  [0, 1, 0, 1, 0],
  [2, 1, 2, 1, 2],
  [1, 1, 0, 1, 1],
  [1, 1, 2, 1, 1],
  [0, 0, 1, 2, 2],
  [2, 2, 1, 0, 0],
  [1, 0, 1, 0, 1],
  [1, 2, 1, 2, 1],
  [0, 2, 0, 2, 0],
]);

/** Bet sizes offered in the consumer game (in tokens). */
export const BET_PRESETS = Object.freeze([10, 20, 50, 100, 200]);

export const DEFAULT_BET = 20;

/** Free-spin feature. */
export const FREE_SPINS = Object.freeze({
  trigger: 3,        // scatters needed on the base spin
  count: 12,         // free spins awarded
  retrigger: 6,      // extra spins when 3+ scatters land during free spins
  multiplier: 4,     // line wins are multiplied during free spins
  maxSpins: 120,     // hard safety cap
});

/**
 * Buying the free-spin round outright instead of waiting for the trigger.
 *
 * The price is not a marketing number, it is derived from the feature's own
 * expected value. The PAR sheet puts one triggered round at 32.6528x bet
 * (12 spins that can retrigger), so 34x bet returns 96.04% — the same game,
 * bought in advance, never worse than the floor.
 *
 * Exactly 96.000% would need 34.0133x bet, which is not a whole number of
 * tokens at any offered bet. Rather than shave the price up and quietly pay
 * under the advertised number, the price stays a clean 34x and the buy's own
 * RTP is computed and stated by `computeTheory().buyBonus`.
 */
export const BUY_BONUS = Object.freeze({
  price: 34,         // x total bet
});

/** What one bought round costs, in tokens, at a given bet. */
export function buyPrice(bet = DEFAULT_BET) {
  return Math.round(bet * BUY_BONUS.price);
}

/** Bet in credits: 20 lines at 1 credit each by default. */
export function betTotal(bet = DEFAULT_BET) {
  return bet;
}

export function lineBet(bet = DEFAULT_BET) {
  return bet / LINES.length;
}
