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
  SEVEN: { 3: 35, 4: 283, 5: 2612 },
  CROWN: { 3: 23, 4: 150, 5: 1302 },
  GEM: { 3: 16, 4: 93, 5: 779 },
  A: { 3: 10, 4: 57, 5: 391 },
  K: { 3: 7, 4: 37, 5: 260 },
  Q: { 3: 5, 4: 29, 5: 196 },
  J: { 3: 4, 4: 23, 5: 164 },
  '10': { 3: 2, 4: 19, 5: 130 },
  WILD: { 3: 114, 4: 750, 5: 6521 },
});

/** Scatter pays, as a multiple of TOTAL bet, for 3 / 4 / 5+ scatters. */
export const SCATTER_PAYS = Object.freeze({ 3: 2, 4: 7, 5: 34 });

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
 * expected value. One triggered round is 31.2684x bet (12 spins that can
 * retrigger), so the fair price for exactly 96.000% is 32.5713x. The clean
 * whole-token price is 32.5x, rounded DOWN so the buyer is never underpaid:
 * that returns 96.215%, a hair above the floor, never below it.
 *
 * A bought round does not draw the Vault Multiplier: the multiplier belongs to
 * paid spins, and the buy is priced against the plain feature it hands over.
 */
export const BUY_BONUS = Object.freeze({
  price: 32.5,       // x total bet
});

/** What one bought round costs, in tokens, at a given bet. */
export function buyPrice(bet = DEFAULT_BET) {
  return Math.round(bet * BUY_BONUS.price);
}

/**
 * The Vault Multiplier: a random multiplier on a paid spin.
 *
 * Drawn independently of the reels, before they spin, and applied to the whole
 * round's win. That independence is not a detail - it is what keeps the maths
 * exactly computable: E[mult x win] = E[mult] x E[win]. The paytable is tuned
 * so that the total still returns exactly 96.000%.
 *
 * Weights sum to 100000, so they read directly as "in 100000 spins":
 *   96850 x1, 2400 x2, 600 x3, 120 x5, 30 x10  ->  E[mult] = 1.0435
 */
export const VAULT_MULTIPLIER = Object.freeze({
  events: Object.freeze([
    { mult: 1, weight: 96850 },
    { mult: 2, weight: 2400 },
    { mult: 3, weight: 600 },
    { mult: 5, weight: 120 },
    { mult: 10, weight: 30 },
  ]),
});

/** Bet in credits: 20 lines at 1 credit each by default. */
export function betTotal(bet = DEFAULT_BET) {
  return bet;
}

export function lineBet(bet = DEFAULT_BET) {
  return bet / LINES.length;
}
