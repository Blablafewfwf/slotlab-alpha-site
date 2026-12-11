// ---------------------------------------------------------------------------
// Run mode — the roguelike layer.
//
// A run is four stages ("Acts"). Each stage gives you a fixed number of spins
// and a target score in multiples of your bet. Beat the target before the spins
// run out and you draft an upgrade; miss it and the run is over.
//
// Upgrades are cards, each tagged with an archetype (HIGH / WILD / FEATURE /
// LOW / CORE). Cards stack, and the draft is weighted towards the archetype you
// already own — that is what turns a pile of picks into a *build*.
//
// Card strength is measured, not guessed: `node tools/run-sim.mjs --cards`
// prints the exact RTP of every card, single and fully stacked. The target is
// roughly +8 to +12 points of RTP per pick, so four picks land around 130-150%.
//
// This file is a *game* layer on top of src/core. The certified maths is
// untouched: it only feeds `mods` into the same engine the PAR sheet describes.
// Because every modifier is either a reel weight, a pay scale or a feature
// parameter, the exact RTP of a build is still computable — see runRtp().
// ---------------------------------------------------------------------------

import {
  REEL_WEIGHTS, PAYTABLE, FREE_SPINS, SCATTER_PAYS, DEFAULT_BET, ROWS,
} from './core/config.mjs';
import { computeTheory } from './core/par.mjs';
import { rngFromString } from './core/rng.mjs';

// ---------------------------------------------------------------------------
// Run structure
// ---------------------------------------------------------------------------

export const RUN = Object.freeze({
  draftSize: 3,
  stages: Object.freeze([
    Object.freeze({ name: 'Warm-Up', spins: 15, target: 20, reward: 50 }),
    Object.freeze({ name: 'The Grind', spins: 15, target: 30, reward: 100 }),
    Object.freeze({ name: 'Pressure', spins: 15, target: 53, reward: 200 }),
    Object.freeze({ name: 'The Vault', spins: 15, target: 88, reward: 400 }),
  ]),
  winReward: 1000,
});

export const TAG_LABELS = Object.freeze({
  high: 'HIGH',
  wild: 'WILD',
  feature: 'FEATURE',
  low: 'LOW',
  core: 'CORE',
});

// ---------------------------------------------------------------------------
// Yield: the steady half of Run Score
//
// Line wins are spikey — a stage can be decided by one lucky spin. Yield makes
// builds matter: every symbol on the reels pays a small, steady trickle that
// scales with how many cards of its archetype you own. Own three HIGH cards and
// every SEVEN / CROWN / GEM on screen is worth six times as much.
//
// This is the Luck Be a Landlord idea, and it is what turns "I got lucky" into
// "my machine works".
// ---------------------------------------------------------------------------

export const SYMBOL_TAG = Object.freeze({
  SEVEN: 'high', CROWN: 'high', GEM: 'high',
  A: 'low', K: 'low', Q: 'low', J: 'low', '10': 'low',
  WILD: 'wild', SCATTER: 'feature',
});

/** Score per cell, per card of that archetype, before the focus multiplier. */
export const SPARK = Object.freeze({
  high: 0.14,
  low: 0.035,
  wild: 0.5,
  feature: 0.5,
  core: 0,
});

/** Commitment bonus: 1 card = 1x, 2 = 3x, 3 = 6x, 4 = 10x. */
export function focusMultiplier(count) {
  if (count <= 0) return 0;
  return count * (1 + 0.5 * (count - 1));
}

/**
 * Steady score from one 5x3 grid, given the build's archetype investment.
 *
 * Every archetype starts at a baseline of one "focus" (so even a fresh run
 * trickles a little), and each card of that archetype multiplies it. That means
 * your first pick is immediately visible on screen.
 */
export function yieldFor(grid, build) {
  let total = 0;
  for (const column of grid) {
    for (const symbol of column) {
      const tag = SYMBOL_TAG[symbol];
      if (!tag || tag === 'core') continue;
      const count = 1 + (build.tags?.[tag] ?? 0);
      total += SPARK[tag] * focusMultiplier(count);
    }
  }
  return total;
}

/** Total Run Score for a whole round: wins plus yield on every grid shown. */
export function roundScore(round, build) {
  const bet = round.bet;
  let points = round.base.win / bet + yieldFor(round.base.grid, build);
  if (round.feature) {
    for (const spin of round.feature.spins) {
      points += spin.win / bet + yieldFor(spin.grid, build);
    }
  }
  return points;
}

/**
 * Expected base-spin yield from the published reel weights. This is an exact
 * average (not a simulation), so the run screen can show "your machine sparks
 * X pts per spin" and update it the instant a card is taken.
 */
export function yieldPerSpin(build) {
  let total = 0;
  for (const reel of REEL_WEIGHTS) {
    let reelTotal = 0;
    for (const w of Object.values(reel)) reelTotal += w;
    for (const [symbol, w] of Object.entries(reel)) {
      const tag = SYMBOL_TAG[symbol];
      if (!tag || tag === 'core') continue;
      const count = 1 + (build.tags?.[tag] ?? 0);
      // A reel shows ROWS cells, each an independent draw from this weight table.
      total += ROWS * (w / reelTotal) * SPARK[tag] * focusMultiplier(count);
    }
  }
  return total;
}

// ---------------------------------------------------------------------------
// Build (the player's machine)
// ---------------------------------------------------------------------------

/** A fresh build: the unmodified game plus run-level utility counters. */
export function defaultBuild() {
  return {
    mods: {
      weightBoost: {},
      symbolMultiplier: {},
      lineMultiplier: 1,
      scatterMultiplier: 1,
      freeSpinCountBonus: 0,
      freeSpinMultiplierBonus: 0,
      retriggerBonus: 0,
    },
    extraSpins: 0,
    rerolls: 1,
    shields: 0,
    counts: {},
    cards: [],
    tags: {},
  };
}

export function cloneBuild(build) {
  return {
    mods: {
      ...build.mods,
      weightBoost: { ...build.mods.weightBoost },
      symbolMultiplier: { ...build.mods.symbolMultiplier },
    },
    extraSpins: build.extraSpins,
    rerolls: build.rerolls,
    shields: build.shields,
    counts: { ...build.counts },
    cards: [...build.cards],
    tags: { ...build.tags },
  };
}

const scale = (value, factor) => (value ?? 1) * factor;
const bump = (obj, key, add) => { obj[key] = (obj[key] ?? 0) + add; };
const boostPays = (b, symbols, factor) => {
  for (const s of symbols) b.mods.symbolMultiplier[s] = scale(b.mods.symbolMultiplier[s], factor);
};

// ---------------------------------------------------------------------------
// Cards
//
// `weight` controls how often the card is offered. `maxStacks` caps how many
// copies you can own, which keeps compounding cards from exploding.
// ---------------------------------------------------------------------------

export const CARDS = Object.freeze([
  // --- HIGH: the premium symbols -------------------------------------------
  {
    id: 'high_roller',
    name: 'High Roller',
    tag: 'high',
    weight: 10,
    maxStacks: 3,
    desc: '×1.5 pay for SEVEN, CROWN and GEM.',
    apply: (b) => { boostPays(b, ['SEVEN', 'CROWN', 'GEM'], 1.5); },
  },
  {
    id: 'seven_heaven',
    name: 'Seven Heaven',
    tag: 'high',
    weight: 6,
    maxStacks: 2,
    desc: '×3 pay for SEVEN.',
    apply: (b) => { boostPays(b, ['SEVEN'], 3); },
  },
  {
    id: 'gem_cutter',
    name: 'Gem Cutter',
    tag: 'high',
    weight: 8,
    maxStacks: 3,
    desc: '×1.6 pay for GEM and CROWN.',
    apply: (b) => { boostPays(b, ['GEM', 'CROWN'], 1.6); },
  },

  // --- WILD: the classic slot engine ---------------------------------------
  {
    id: 'wild_bloom',
    name: 'Wild Bloom',
    tag: 'wild',
    weight: 10,
    maxStacks: 3,
    desc: '+30% WILD weight on every reel.',
    apply: (b) => { bump(b.mods.weightBoost, 'WILD', 0.3); },
  },
  {
    id: 'wildstorm',
    name: 'Wildstorm',
    tag: 'wild',
    weight: 4,
    maxStacks: 2,
    desc: '+70% WILD weight on every reel. Rare.',
    apply: (b) => { bump(b.mods.weightBoost, 'WILD', 0.7); },
  },

  // --- FEATURE: lean on the free spins -------------------------------------
  {
    id: 'longer_feature',
    name: 'Longer Feature',
    tag: 'feature',
    weight: 10,
    maxStacks: 3,
    desc: '+4 free spins on every trigger.',
    apply: (b) => { b.mods.freeSpinCountBonus += 4; },
  },
  {
    id: 'rich_mult',
    name: 'Rich Multiplier',
    tag: 'feature',
    weight: 9,
    maxStacks: 3,
    desc: '+1 to the free-spin line multiplier.',
    apply: (b) => { b.mods.freeSpinMultiplierBonus += 1; },
  },
  {
    id: 'scatter_cash',
    name: 'Scatter Cash',
    tag: 'feature',
    weight: 7,
    maxStacks: 2,
    desc: '×4 scatter pays.',
    apply: (b) => { b.mods.scatterMultiplier = scale(b.mods.scatterMultiplier, 4); },
  },
  {
    id: 'scatter_magnet',
    name: 'Scatter Magnet',
    tag: 'feature',
    weight: 2,
    maxStacks: 1,
    desc: '+20% SCATTER weight on every reel. Rare, one only — a trigger-rate spike.',
    apply: (b) => { bump(b.mods.weightBoost, 'SCATTER', 0.2); },
  },

  // --- LOW: the volume strategy --------------------------------------------
  {
    id: 'penny_press',
    name: 'Penny Press',
    tag: 'low',
    weight: 9,
    maxStacks: 3,
    desc: '×1.25 pay for 10, J and Q.',
    apply: (b) => { boostPays(b, ['10', 'J', 'Q'], 1.25); },
  },
  {
    id: 'court_cards',
    name: 'Court Cards',
    tag: 'low',
    weight: 8,
    maxStacks: 3,
    desc: '×1.4 pay for K and A.',
    apply: (b) => { boostPays(b, ['K', 'A'], 1.4); },
  },

  // --- CORE: flat power and safety nets ------------------------------------
  {
    id: 'line_boost',
    name: 'Line Boost',
    tag: 'core',
    weight: 10,
    maxStacks: 3,
    desc: '×1.12 on every line win.',
    apply: (b) => { b.mods.lineMultiplier = scale(b.mods.lineMultiplier, 1.12); },
  },
  {
    id: 'second_wind',
    name: 'Second Wind',
    tag: 'core',
    weight: 5,
    maxStacks: 2,
    desc: 'One free retry when a stage would be lost.',
    apply: (b) => { b.shields += 1; },
  },
  {
    id: 'extra_spin',
    name: 'Extra Spin',
    tag: 'core',
    weight: 6,
    maxStacks: 2,
    desc: '+2 spins in every stage.',
    apply: (b) => { b.extraSpins += 2; },
  },
  {
    id: 'reroll',
    name: 'Fresh Eyes',
    tag: 'core',
    weight: 4,
    maxStacks: 2,
    desc: '+1 draft reroll, permanently.',
    apply: (b) => { b.rerolls += 1; },
  },
]);

export const CARD_BY_ID = Object.freeze(
  Object.fromEntries(CARDS.map((c) => [c.id, c])),
);

// ---------------------------------------------------------------------------
// Applying cards
// ---------------------------------------------------------------------------

export function applyCard(build, cardOrId) {
  const card = typeof cardOrId === 'string' ? CARD_BY_ID[cardOrId] : cardOrId;
  if (!card) throw new Error(`unknown card: ${cardOrId}`);
  const next = cloneBuild(build);
  card.apply(next);
  next.counts[card.id] = (next.counts[card.id] ?? 0) + 1;
  next.cards.push(card.id);
  next.tags[card.tag] = (next.tags[card.tag] ?? 0) + 1;
  return next;
}

export function cardStacks(build, cardId) {
  return build.counts[cardId] ?? 0;
}

export function availableCards(build) {
  return CARDS.filter((c) => cardStacks(build, c.id) < c.maxStacks);
}

/** The archetype the player has invested in most, or null. */
export function dominantTag(build) {
  let best = null;
  let bestCount = 0;
  for (const card of CARDS) {
    const count = build.tags[card.tag] ?? 0;
    if (count > bestCount) { best = card.tag; bestCount = count; }
  }
  return best;
}

// ---------------------------------------------------------------------------
// Draft
// ---------------------------------------------------------------------------

function weightedIndex(rng, weights) {
  let total = 0;
  for (const w of weights) total += w;
  let r = rng.next() * total;
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i];
    if (r < 0) return i;
  }
  return weights.length - 1;
}

function draftWeight(card, build) {
  // Cards that continue your existing archetype are offered more often.
  return card.weight * (build.tags[card.tag] ? 2.5 : 1);
}

/**
 * Three card choices for a draft. Deterministic for a given
 * (seed, stageIndex, reroll) triple, so a run can be replayed.
 *
 * If the player already has an archetype, one slot is guaranteed to offer a
 * card from it (when one is still available) — that is what makes a build feel
 * deliberate rather than random.
 */
export function draftChoices(build, seed, stageIndex, reroll = 0) {
  const rng = rngFromString(`${seed}:draft:${stageIndex}:${reroll}`);
  const pool = availableCards(build);
  if (pool.length === 0) return [];

  const wanted = Math.min(RUN.draftSize, pool.length);
  const picked = [];
  const used = new Set();

  const dominant = dominantTag(build);
  if (dominant) {
    const synergy = pool.filter((c) => c.tag === dominant);
    if (synergy.length > 0) {
      const c = synergy[weightedIndex(rng, synergy.map((x) => draftWeight(x, build)))];
      picked.push(c);
      used.add(c.id);
    }
  }

  while (picked.length < wanted) {
    const rest = pool.filter((c) => !used.has(c.id));
    if (rest.length === 0) break;
    const idx = weightedIndex(rng, rest.map((c) => draftWeight(c, build)));
    picked.push(rest[idx]);
    used.add(rest[idx].id);
  }

  return picked;
}

// ---------------------------------------------------------------------------
// Exact RTP of a build
//
// Every modifier the cards can apply is either an additive reel weight, a pay
// scale, or a free-spin parameter. All three are exactly enumerable, so this is
// a real number, not a simulation. It uses the same computeTheory() as the PAR
// sheet, with the modified inputs.
// ---------------------------------------------------------------------------

function boostedWeights(mods) {
  const boosts = { ...(mods.weightBoost ?? {}) };
  if (mods.extraWild) boosts.WILD = (boosts.WILD ?? 0) + mods.extraWild;
  const keys = Object.keys(boosts).filter((s) => boosts[s]);
  if (keys.length === 0) return REEL_WEIGHTS;
  return REEL_WEIGHTS.map((w) => {
    const next = { ...w };
    for (const s of keys) next[s] = (next[s] ?? 0) + boosts[s];
    return next;
  });
}

/** Paytable scaled by every pay multiplier, including the line multiplier.
 *
 * This is exact: the engine pays `max(base * symbolMultiplier)` per line and
 * then multiplies that maximum by `lineMultiplier`. Scaling every pay entry by
 * the product gives the same maximum, because multiplication distributes over
 * max().
 */
function scaledPaytable(mods) {
  const symbolMult = mods.symbolMultiplier ?? {};
  const lineMult = mods.lineMultiplier ?? 1;
  const out = {};
  for (const symbol of Object.keys(PAYTABLE)) {
    const m = (symbolMult[symbol] ?? 1) * lineMult;
    const row = PAYTABLE[symbol];
    out[symbol] = m === 1
      ? row
      : Object.fromEntries(Object.entries(row).map(([run, pay]) => [run, pay * m]));
  }
  return out;
}

export function runRtp(build) {
  const mods = build?.mods ?? defaultBuild().mods;
  const scatterMultiplier = mods.scatterMultiplier ?? 1;

  const freeSpins = {
    ...FREE_SPINS,
    count: FREE_SPINS.count + (mods.freeSpinCountBonus ?? 0),
    retrigger: FREE_SPINS.retrigger + (mods.retriggerBonus ?? 0),
    multiplier: FREE_SPINS.multiplier + (mods.freeSpinMultiplierBonus ?? 0),
  };

  const scatterPays = {};
  for (const key of Object.keys(SCATTER_PAYS)) {
    scatterPays[key] = SCATTER_PAYS[key] * scatterMultiplier;
  }

  return computeTheory({
    weights: boostedWeights(mods),
    paytable: scaledPaytable(mods),
    freeSpins,
    scatterPays,
    bet: DEFAULT_BET,
  });
}

/** How much of the base RTP this build adds, in percentage points. */
export function rtpDelta(build) {
  return runRtp(build).rtp - 0.96;
}
