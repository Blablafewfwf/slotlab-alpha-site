// ---------------------------------------------------------------------------
// Payline evaluation.
//
// Pure functions, no randomness, no state. Given a 5x3 grid, this decides what
// the player won and why. Everything here is testable in isolation, which is
// exactly what an auditor wants to see.
// ---------------------------------------------------------------------------

import {
  LINES, WILD, SCATTER, PAY_SYMBOLS, PAYTABLE, SCATTER_PAYS,
} from './config.mjs';

/**
 * How many symbols, counted from the leftmost reel, form a run of `symbol`.
 * WILD substitutes for any paying symbol (but not for SCATTER).
 */
export function runLength(line, symbol) {
  let n = 0;
  for (let i = 0; i < line.length; i++) {
    const s = line[i];
    if (s === symbol) n++;
    else if (s === WILD && symbol !== WILD) n++;
    else break;
  }
  return n;
}

/**
 * The paying symbols on one payline, and the single best one.
 * Standard rule: a payline pays its highest win only.
 */
export function bestLinePay(line, paytable = PAYTABLE, mods = {}) {
  let best = { pay: 0, symbol: null, run: 0, base: 0 };
  for (const symbol of PAY_SYMBOLS) {
    const run = runLength(line, symbol);
    if (run < 3) continue;
    const base = paytable[symbol]?.[run] ?? 0;
    if (base <= 0) continue;
    const mult = mods.symbolMultiplier?.[symbol] ?? 1;
    const pay = base * mult;
    if (pay > best.pay) best = { pay, symbol, run, base };
  }
  return best;
}

/** Scatter pay as a multiple of TOTAL bet, for a given scatter count. */
export function scatterMultiplierFor(count) {
  if (count >= 5) return SCATTER_PAYS[5];
  return SCATTER_PAYS[count] ?? 0;
}

/**
 * Evaluate a whole grid.
 * @param {string[][]} grid  grid[reel][row]
 */
export function evaluateGrid(grid, { paytable = PAYTABLE, mods = {} } = {}) {
  const lines = [];
  let totalLinePay = 0;

  for (let i = 0; i < LINES.length; i++) {
    const pattern = LINES[i];
    const symbols = pattern.map((row, reel) => grid[reel][row]);
    const best = bestLinePay(symbols, paytable, mods);
    if (best.pay > 0) {
      const pay = best.pay * (mods.lineMultiplier ?? 1);
      lines.push({ line: i, pattern, symbols, ...best, pay });
      totalLinePay += pay;
    }
  }

  let scatterCount = 0;
  for (let reel = 0; reel < grid.length; reel++) {
    for (let row = 0; row < grid[reel].length; row++) {
      if (grid[reel][row] === SCATTER) scatterCount++;
    }
  }

  return {
    lines,
    totalLinePay,
    scatterCount,
    scatterMult: scatterMultiplierFor(scatterCount),
  };
}

/** All cells holding a scatter, for the UI highlight. */
export function scatterCells(grid) {
  const cells = [];
  for (let reel = 0; reel < grid.length; reel++) {
    for (let row = 0; row < grid[reel].length; row++) {
      if (grid[reel][row] === SCATTER) cells.push([reel, row]);
    }
  }
  return cells;
}
