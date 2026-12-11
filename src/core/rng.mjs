// ---------------------------------------------------------------------------
// Deterministic RNG.
//
// sfc32 in pure JS: fast, well-tested, and identical on Node and in the
// browser. Being deterministic matters for two reasons:
//   1. Provable fairness — a seed plus a nonce must reproduce the exact spin.
//   2. Reproducible tests — a failing spin can be replayed forever.
// ---------------------------------------------------------------------------

/** Turn any 4 x 32-bit words into an sfc32 generator. */
export function sfc32(a, b, c, d) {
  const next = () => {
    a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0;
    let t = (a + b) >>> 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) >>> 0;
    c = (c << 21) | (c >>> 11);
    d = (d + 1) >>> 0;
    t = (t + d) >>> 0;
    c = (c + t) >>> 0;
    return t >>> 0;
  };
  // Discard the first 12 outputs so early seeds are well mixed.
  for (let i = 0; i < 12; i++) next();
  return next;
}

/** 32-bit FNV-ish hash, used only to turn arbitrary text into a seed. */
export function hash32(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/**
 * A small wrapper around the raw generator.
 * Every consumer of randomness in the game goes through this object, which
 * means swapping in a provably-fair stream later needs no other changes.
 */
export function createRng(seedWords) {
  const raw = sfc32(seedWords[0], seedWords[1], seedWords[2], seedWords[3]);

  const rng = {
    /** Uniform uint32. */
    u32() {
      return raw();
    },
    /** Uniform float in [0, 1). */
    next() {
      return raw() / 4294967296;
    },
    /** Uniform integer in [0, n). */
    int(n) {
      // Rejection-free multiply-shift is fine here; n is always small.
      return Math.floor((raw() / 4294967296) * n);
    },
    /** Pick an index from cumulative probability weights. */
    pick(cumulative) {
      const r = raw() / 4294967296;
      let lo = 0;
      let hi = cumulative.length - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (r < cumulative[mid]) hi = mid;
        else lo = mid + 1;
      }
      return lo;
    },
  };
  return rng;
}

/** RNG seeded from a string, for the consumer demo and for tests. */
export function rngFromString(seed) {
  const a = hash32(seed);
  const b = hash32(seed + '#1');
  const c = hash32(seed + '#2');
  const d = hash32(seed + '#3');
  return createRng([a, b, c, d]);
}

/** RNG seeded from a hex string (at least 16 hex chars). */
export function rngFromHex(hex) {
  const words = [];
  for (let i = 0; i < 4; i++) {
    words.push(parseInt(hex.slice(i * 8, i * 8 + 8), 16) >>> 0);
  }
  return createRng(words);
}

/**
 * Build a lookup table from a { symbol: weight } map.
 * Returns { symbols, cumulative } ready for rng.pick().
 */
export function createWeightTable(weights) {
  const symbols = Object.keys(weights);
  const cumulative = [];
  let total = 0;
  for (const s of symbols) {
    total += weights[s];
    cumulative.push(total);
  }
  if (total <= 0) throw new Error('weight table must have positive total');
  // Normalise to [0,1)
  for (let i = 0; i < cumulative.length; i++) cumulative[i] /= total;
  return { symbols, cumulative, total };
}
