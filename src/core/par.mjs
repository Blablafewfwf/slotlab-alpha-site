// ---------------------------------------------------------------------------
// Exact theoretical maths — the PAR sheet.
//
// No sampling here. Because every visible cell is drawn independently from its
// reel's weight table, the expected return can be computed by enumeration, not
// estimated. That is the difference between "we simulated it and it looked
// about right" and "here is the number".
//
// The Monte Carlo harness exists to *verify* this file, not to replace it.
// ---------------------------------------------------------------------------

import {
  SYMBOLS, SCATTER, LINES, REEL_WEIGHTS, PAYTABLE, FREE_SPINS,
  SCATTER_PAYS, PAY_SYMBOLS, DEFAULT_BET, BUY_BONUS, buyPrice, VAULT_MULTIPLIER,
} from './config.mjs';
import { runLength, scatterMultiplierFor } from './evaluate.mjs';

/** Normalised probability of each symbol on each reel. */
export function reelProbabilities(weights = REEL_WEIGHTS) {
  return weights.map((w) => {
    let total = 0;
    for (const s of Object.keys(w)) total += w[s];
    const p = new Float64Array(SYMBOLS.length);
    SYMBOLS.forEach((s, i) => { p[i] = (w[s] ?? 0) / total; });
    return p;
  });
}

/**
 * Enumerate every possible payline (10^5 combinations) once, recording the
 * probability and the pay entries that could pay it.
 *
 * This is the expensive step, so it is done once and reused. Every subsequent
 * RTP calculation is then just a weighted maximum over 100k rows, which is
 * fast enough to run a search over candidate paytables.
 */
export function lineCombos(probs) {
  const n = SYMBOLS.length;
  const line = new Array(5);
  const combos = [];

  for (let a = 0; a < n; a++) {
    const pa = probs[0][a]; if (pa === 0) continue; line[0] = SYMBOLS[a];
    for (let b = 0; b < n; b++) {
      const pb = pa * probs[1][b]; if (pb === 0) continue; line[1] = SYMBOLS[b];
      for (let c = 0; c < n; c++) {
        const pc = pb * probs[2][c]; if (pc === 0) continue; line[2] = SYMBOLS[c];
        for (let d = 0; d < n; d++) {
          const pd = pc * probs[3][d]; if (pd === 0) continue; line[3] = SYMBOLS[d];
          for (let e = 0; e < n; e++) {
            const pe = pd * probs[4][e]; if (pe === 0) continue; line[4] = SYMBOLS[e];

            const entries = [];
            for (let si = 0; si < PAY_SYMBOLS.length; si++) {
              const sym = PAY_SYMBOLS[si];
              const run = runLength(line, sym);
              if (run >= 3) entries.push([sym, run]);
            }
            combos.push({ w: pe, entries });
          }
        }
      }
    }
  }
  return combos;
}

/** Expected pay of one payline (credits per line bet of 1) from precomputed combos. */
export function lineEVFromCombos(combos, paytable = PAYTABLE) {
  let ev = 0;
  let hits = 0;
  for (let i = 0; i < combos.length; i++) {
    const c = combos[i];
    let best = 0;
    const entries = c.entries;
    for (let j = 0; j < entries.length; j++) {
      const sym = entries[j][0];
      const run = entries[j][1];
      const v = paytable[sym]?.[run] ?? 0;
      if (v > best) best = v;
    }
    if (best > 0) { ev += c.w * best; hits += c.w; }
  }
  return { ev, hitFrequency: hits };
}

/** Convenience: compute the combos and evaluate them in one call. */
export function lineExpectedPay(probs, paytable = PAYTABLE) {
  return lineEVFromCombos(lineCombos(probs), paytable);
}

/** Exact distribution of the scatter count over all 15 cells (0..15). */
export function scatterDistribution(probs) {
  const si = SYMBOLS.indexOf(SCATTER);
  let dist = [1];
  for (let r = 0; r < probs.length; r++) {
    const q = probs[r][si];
    const binom = [
      (1 - q) ** 3,
      3 * q * (1 - q) ** 2,
      3 * q * q * (1 - q),
      q ** 3,
    ];
    const next = new Array(dist.length + 3).fill(0);
    for (let i = 0; i < dist.length; i++) {
      if (dist[i] === 0) continue;
      for (let k = 0; k < 4; k++) next[i + k] += dist[i] * binom[k];
    }
    dist = next;
  }
  return dist;
}

/** Chance of 3+ scatters, i.e. the free-spin trigger rate. */
export function triggerProbability(probs) {
  const dist = scatterDistribution(probs);
  return dist.slice(FREE_SPINS.trigger).reduce((a, b) => a + b, 0);
}

/**
 * Exact statistics of the Vault Multiplier table.
 *
 * `ev` is the only number the RTP needs: because the multiplier is drawn
 * independently of the reels, the expected return is the plain return times
 * this. `hitProbability` is how often it is anything but x1, for the UI and the
 * PAR sheet.
 */
export function multiplierStats(events = VAULT_MULTIPLIER.events) {
  let total = 0;
  let weighted = 0;
  let hit = 0;
  let max = 1;
  for (const e of events) {
    total += e.weight;
    weighted += e.weight * e.mult;
    if (e.mult > 1) hit += e.weight;
    if (e.mult > max) max = e.mult;
  }
  if (total <= 0) return { ev: 1, hitProbability: 0, max: 1 };
  return { ev: weighted / total, hitProbability: hit / total, max };
}

/**
 * Full theoretical report. This is the PAR sheet.
 */
export function computeTheory({
  weights = REEL_WEIGHTS,
  paytable = PAYTABLE,
  freeSpins = FREE_SPINS,
  scatterPays = SCATTER_PAYS,
  bet = DEFAULT_BET,
  combos: suppliedCombos,
} = {}) {
  const probs = reelProbabilities(weights);
  const lines = LINES.length;

  const combos = suppliedCombos ?? lineCombos(probs);
  const { ev: perLineEV, hitFrequency: perLineHit } = lineEVFromCombos(combos, paytable);

  // Base game, in credits
  const lineCredits = perLineEV * lines;          // line bet is 1 credit
  const lineRTP = lineCredits / bet;

  const dist = scatterDistribution(probs);
  const scatterEVMult = dist.reduce(
    (acc, p, k) => acc + p * (scatterPays[Math.min(k, 5)] ?? 0), 0,
  );
  const scatterRTP = scatterEVMult;

  // Free spins
  const pTrigger = dist.slice(freeSpins.trigger).reduce((a, b) => a + b, 0);
  const growth = freeSpins.retrigger * pTrigger;
  const expectedSpins = growth >= 1 ? Infinity : freeSpins.count / (1 - growth);
  const freeWinPerSpin = lineCredits * freeSpins.multiplier + scatterEVMult * bet;
  const featureRTP = (pTrigger * expectedSpins * freeWinPerSpin) / bet;

  const rtp = lineRTP + scatterRTP + featureRTP;

  // The Vault Multiplier scales the whole paid round. It is drawn independently
  // of the reels, so the exact expectation is just the plain return times its
  // expectation - no sampling, no approximation.
  const mult = multiplierStats();
  const totalRTP = rtp * mult.ev;

  // What one free-spin round is worth, in bet multiples. A bought round is
  // priced against this number, never against a guess: featureRTP is the
  // feature's contribution per spin, and pTrigger is how often that
  // contribution happens, so their ratio is the value of one occurrence.
  const featureEV = pTrigger > 0 ? featureRTP / pTrigger : 0;
  const buyRTP = BUY_BONUS.price > 0 ? featureEV / BUY_BONUS.price : 0;

  // A rough but useful overall hit frequency (overlap between lines ignored).
  const approxHit = 1 - (1 - perLineHit) ** lines;

  const maxLinePay = Math.max(...PAY_SYMBOLS.map((s) => paytable[s]?.[5] ?? 0));
  const maxScatterPay = scatterPays[5] ?? 0;

  return {
    bet,
    rtp: totalRTP,
    houseEdge: 1 - totalRTP,
    // The return before the Vault Multiplier, kept so the effect of the
    // multiplier is visible in the PAR sheet instead of folded into one number.
    coreRTP: rtp,
    multiplierEV: mult.ev,
    multiplierHitProbability: mult.hitProbability,
    maxMultiplier: mult.max,
    lineRTP,
    scatterRTP,
    featureRTP,
    perLineEV,
    perLineHitFrequency: perLineHit,
    approxHitFrequency: approxHit,
    scatterDistribution: dist,
    triggerProbability: pTrigger,
    triggerOneIn: pTrigger > 0 ? 1 / pTrigger : Infinity,
    expectedFreeSpinsPerTrigger: expectedSpins,
    featureEV,
    buyBonus: {
      priceMultiple: BUY_BONUS.price,
      priceTokens: buyPrice(bet),
      rtp: buyRTP,
      houseEdge: 1 - buyRTP,
      // The price that would make the buy exactly the floor RTP. Useful as a
      // check, not as a menu item: it is not a whole number of tokens.
      fairPriceMultiple: totalRTP > 0 ? featureEV / totalRTP : 0,
    },
    freeSpinContributionShare: totalRTP > 0 ? (featureRTP * mult.ev) / totalRTP : 0,
    maxWinMultipleOfBet: (maxLinePay * lines * mult.max) / bet,
    maxScatterMultipleOfBet: maxScatterPay * mult.max,
    theoreticalMaxMultiple: ((maxLinePay * lines + maxScatterPay * bet) * mult.max) / bet,
  };
}

/** Min / median / max of a numeric array. */
export function summary(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const at = (q) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];
  return { min: sorted[0], median: at(0.5), max: sorted[sorted.length - 1] };
}
