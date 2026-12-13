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
  FREE_SPINS, DEFAULT_BET, BUY_BONUS, buyPrice, VAULT_MULTIPLIER,
} from './config.mjs';
import { createWeightTable } from './rng.mjs';
import { evaluateGrid } from './evaluate.mjs';

// The multiplier table is static, so it is built once: multipliers in order,
// with cumulative weights for rng.pick().
const MULT_TABLE = (() => {
  const events = VAULT_MULTIPLIER.events;
  const mults = events.map((e) => e.mult);
  const cumulative = [];
  let total = 0;
  for (const e of events) { total += e.weight; cumulative.push(total); }
  return { mults, cumulative: cumulative.map((c) => c / total) };
})();

/** Draw this round's vault multiplier. One RNG call, like every other draw. */
export function drawMultiplier(rng) {
  return MULT_TABLE.mults[rng.pick(MULT_TABLE.cumulative)];
}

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
   * The free-spin round on its own.
   *
   * Extracted so that a natural trigger and a bought round resolve the feature
   * through the same code, in the same RNG order. `play` calls it exactly where
   * it used to inline the loop, so existing results are unchanged; `buyFeature`
   * calls it with a fresh RNG because there is no base spin to draw first.
   */
  function featureRound(rng, mods = {}, bet = DEFAULT_BET) {
    const awarded = feature.count + (mods.freeSpinCountBonus ?? 0);
    const freeMultiplier = feature.multiplier + (mods.freeSpinMultiplierBonus ?? 0);
    const spins = [];
    let remaining = Math.min(awarded, feature.maxSpins);
    let retriggers = 0;
    let freeWin = 0;
    // Where the round grew, so the meter can count up to 12 and then jump to 18
    // when the retrigger actually lands. `after` is the index of the spin that
    // caused it; the extra spins follow.
    const retriggerAt = [];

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
        retriggerAt.push({ after: spins.length - 1, extra });
      }
    }

    return {
      triggered: true,
      awarded,
      multiplier: freeMultiplier,
      spins,
      retriggers,
      retriggerAt,
      totalWin: freeWin,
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
    if (base.scatterCount >= feature.trigger) {
      featureResult = featureRound(rng, mods, bet);
    }

    // The vault decides last, from what is left of the stream. Drawn after the
    // reels so the grid does not depend on it (every existing spin stays
    // byte-identical), and independently of them, which is what keeps the
    // expected return exact: E[mult x win] = E[mult] x E[win].
    //
    // Mission opts out (`vaultMultiplier: false`): its difficulty is calibrated
    // against the unmultiplied maths, and it already has its own Vault Events.
    const multiplier = mods.vaultMultiplier === false ? 1 : drawMultiplier(rng);
    const rawWin = base.win + (featureResult?.totalWin ?? 0);
    const totalWin = rawWin * multiplier;

    return {
      bet,
      multiplier,
      rawWin,
      base,
      feature: featureResult,
      totalWin,
      // Convenience for the UI: did anything at all pay?
      won: totalWin > 0,
      multiplierOfBet: totalWin / bet,
    };
  }

  /**
   * Buy the free-spin round. Same feature, same odds, no base spin.
   *
   * A bought round is not a re-roll and not a better game: it returns exactly
   * what a triggered round returns, so the price is the only thing that decides
   * its RTP. `price` is charged by the caller; this function only resolves the
   * round and reports what it cost, so the two can never disagree.
   */
  function buyFeature(rng, mods = {}, bet = DEFAULT_BET) {
    const price = buyPrice(bet);
    const result = featureRound(rng, mods, bet);
    return {
      bet,
      price,
      base: null,
      feature: result,
      totalWin: result.totalWin,
      won: result.totalWin > 0,
      multiplierOfBet: result.totalWin / bet,
      bought: true,
    };
  }

  return {
    play, buyFeature, featureRound,
    drawGrid, resolve, weights, paytable, feature, tablesFor,
  };
}

/** The production game, configured straight from config.mjs. */
export const game = createGame();
