// ---------------------------------------------------------------------------
// The game engine: spin -> grid -> win -> (maybe) free spins -> round total.
//
// Design rule that matters for the B2B product: the CLIENT NEVER DECIDES.
// The engine takes an RNG, produces a complete, self-contained round result,
// and hands it over. A server can persist that result verbatim. The same
// function is used by the browser demo, the Monte Carlo harness and the tests.
// ---------------------------------------------------------------------------

import {
  REELS, ROWS, LINES, WILD, SCATTER, REEL_WEIGHTS, PAYTABLE,
  FREE_SPINS, DEFAULT_BET,
} from './config.mjs';
import { createWeightTable } from './rng.mjs';
import { evaluateGrid } from './evaluate.mjs';

/**
 * Create a game instance. Weight tables are built once per wild-boost value,
 * which keeps the Monte Carlo harness fast without changing behaviour.
 */
export function createGame(overrides = {}) {
  const weights = overrides.weights ?? REEL_WEIGHTS;
  const paytable = overrides.paytable ?? PAYTABLE;
  const feature = { ...FREE_SPINS, ...(overrides.freeSpins ?? {}) };
  const tableCache = new Map();

  /**
   * Reel weight tables for a set of additive symbol boosts, e.g.
   * { WILD: 2, SEVEN: 4 }. Cached by the (sorted) boost signature, so the
   * Monte Carlo harness and the run-mode odds panel stay fast.
   *
   * `extraWild` is the legacy single-symbol form and still works.
   */
  function boostsFor(mods) {
    const boosts = { ...(mods.weightBoost ?? {}) };
    if (mods.extraWild) boosts[WILD] = (boosts[WILD] ?? 0) + mods.extraWild;
    return boosts;
  }

  function tablesFor(boosts = {}) {
    const symbols = Object.keys(boosts).filter((s) => boosts[s]).sort();
    const key = symbols.map((s) => `${s}:${boosts[s]}`).join('|');
    if (!tableCache.has(key)) {
      tableCache.set(key, weights.map((w) => {
        if (symbols.length === 0) return createWeightTable(w);
        const boosted = { ...w };
        for (const s of symbols) boosted[s] = (boosted[s] ?? 0) + boosts[s];
        return createWeightTable(boosted);
      }));
    }
    return tableCache.get(key);
  }

  function drawGrid(rng, mods = {}) {
    const tables = tablesFor(boostsFor(mods));
    const grid = [];
    for (let reel = 0; reel < REELS; reel++) {
      const t = tables[reel];
      const column = new Array(ROWS);
      for (let row = 0; row < ROWS; row++) {
        column[row] = t.symbols[rng.pick(t.cumulative)];
      }
      grid.push(column);
    }
    return grid;
  }

  /** One base-game spin, resolved into credits. */
  function resolve(grid, mods, bet, { freeSpin = false, freeMultiplier = 1 } = {}) {
    const lb = bet / LINES.length;
    const evalResult = evaluateGrid(grid, { paytable, mods });

    const lineWin = evalResult.totalLinePay * lb * (freeSpin ? freeMultiplier : 1);
    const scatterWin = evalResult.scatterMult * bet * (mods.scatterMultiplier ?? 1);
    return {
      grid,
      lines: evalResult.lines,
      totalLinePay: evalResult.totalLinePay,
      scatterCount: evalResult.scatterCount,
      scatterMult: evalResult.scatterMult,
      lineWin,
      scatterWin,
      win: lineWin + scatterWin,
      freeSpin,
      freeMultiplier: freeSpin ? freeMultiplier : 1,
    };
  }

  /**
   * Play a full round, including any free spins it triggers.
   * Uses exactly the same RNG the caller supplies, so a round is reproducible.
   */
  function play(rng, mods = {}, bet = DEFAULT_BET) {
    const baseGrid = drawGrid(rng, mods);
    const base = resolve(baseGrid, mods, bet);

    let featureResult = null;
    let totalWin = base.win;

    const triggers = base.scatterCount >= feature.trigger;
    if (triggers) {
      const awarded = feature.count + (mods.freeSpinCountBonus ?? 0);
      const freeMultiplier = feature.multiplier + (mods.freeSpinMultiplierBonus ?? 0);
      const spins = [];
      let remaining = Math.min(awarded, feature.maxSpins);
      let retriggers = 0;
      let freeWin = 0;

      while (remaining > 0) {
        remaining--;
        const grid = drawGrid(rng, mods);
        const res = resolve(grid, mods, bet, { freeSpin: true, freeMultiplier });
        spins.push(res);
        freeWin += res.win;

        if (res.scatterCount >= feature.trigger && spins.length + remaining < feature.maxSpins) {
          const extra = feature.retrigger + (mods.retriggerBonus ?? 0);
          remaining += extra;
          retriggers++;
        }
      }

      featureResult = {
        triggered: true,
        awarded,
        multiplier: freeMultiplier,
        spins,
        retriggers,
        totalWin: freeWin,
      };
      totalWin += freeWin;
    }

    return {
      bet,
      base,
      feature: featureResult,
      totalWin,
      // Convenience for the UI: did anything at all pay?
      won: totalWin > 0,
      multiplierOfBet: totalWin / bet,
    };
  }

  return { play, drawGrid, resolve, weights, paytable, feature, tablesFor };
}

/** The production game, configured straight from config.mjs. */
export const game = createGame();
