// ---------------------------------------------------------------------------
// Mission Score, taken apart for the screen.
//
// The certified scoring itself lives in src/run.mjs and is not re-implemented
// here: roundScore() remains the single source of truth for what a run earns.
// This module only explains that number back to the player — which cells
// sparked, how much came from line wins, and how much from symbol yield — so
// the build the player is assembling becomes visible while they spin.
// ---------------------------------------------------------------------------

import { SYMBOL_TAG, SPARK, focusMultiplier, roundScore, yieldFor } from '../../src/run.mjs';

/** Score one cell is worth right now, before any Vault Event multiplier. */
export function sparkFor(symbol, build) {
  const tag = SYMBOL_TAG[symbol];
  if (!tag || tag === 'core') return 0;
  const count = 1 + (build?.tags?.[tag] ?? 0);
  return SPARK[tag] * focusMultiplier(count);
}

/** Which archetype a symbol belongs to, for colouring its spark. */
export function tagFor(symbol) {
  return SYMBOL_TAG[symbol] ?? 'core';
}

/** Per-cell sparks for one 5x3 grid, in reel-then-row order. */
export function cellSparks(grid, build) {
  return grid.map((column, col) => column.map((symbol, row) => ({
    col,
    row,
    symbol,
    tag: tagFor(symbol),
    points: sparkFor(symbol, build),
  })));
}

/**
 * Split one resolved round into the parts the player actually controls.
 *
 * - `linePoints` is what the certified slot paid, in bet multiples.
 * - `sparkPoints` is the steady yield their cards multiply.
 * - `total` is roundScore(), untouched, so nothing here can move the maths.
 */
export function scoreBreakdown(round, build) {
  let linePoints = round.base.win / round.bet;
  let sparkPoints = yieldFor(round.base.grid, build);
  const byTag = {};

  const tally = (grid) => {
    for (const column of grid) {
      for (const symbol of column) {
        const tag = tagFor(symbol);
        if (tag === 'core') continue;
        const points = sparkFor(symbol, build);
        byTag[tag] = (byTag[tag] ?? 0) + points;
      }
    }
  };
  tally(round.base.grid);

  if (round.feature) {
    for (const spin of round.feature.spins) {
      linePoints += spin.win / round.bet;
      sparkPoints += yieldFor(spin.grid, build);
      tally(spin.grid);
    }
  }

  return {
    linePoints,
    sparkPoints,
    byTag,
    total: roundScore(round, build),
    cells: cellSparks(round.base.grid, build),
    hasLineWin: round.totalWin > 0,
  };
}
