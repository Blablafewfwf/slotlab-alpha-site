// ---------------------------------------------------------------------------
// Provably fair spinning.
//
// The scheme (the same one used by the serious online casinos):
//
//   1. The server picks a secret `serverSeed` and publishes its SHA-256
//      hash BEFORE any spin. That is the "commitment".
//   2. The player supplies (or is given) a `clientSeed`.
//   3. Spin N is derived from HMAC-SHA256(serverSeed, clientSeed + ":" + N).
//   4. After the session the server reveals `serverSeed`. Anyone can hash it,
//      confirm it matches the commitment, and replay every spin.
//
// The property that matters: the operator cannot change a result after the
// fact without breaking the published hash, and the player cannot predict the
// next result without the server seed.
// ---------------------------------------------------------------------------

import { sha256Hex, hmacSha256Hex } from './sha256.mjs';
import { rngFromHex } from './rng.mjs';

/** Publish this before the session starts. */
export function commit(serverSeed) {
  return sha256Hex(serverSeed);
}

/** Anyone can run this to check the operator did not switch seeds. */
export function verifyCommitment(serverSeed, commitment) {
  return commit(serverSeed) === commitment;
}

/** Deterministic per-spin seed material. */
export function deriveSpinHex(serverSeed, clientSeed, nonce) {
  return hmacSha256Hex(serverSeed, `${clientSeed}:${nonce}`);
}

/** An RNG for one specific spin. */
export function rngForSpin(serverSeed, clientSeed, nonce) {
  return rngFromHex(deriveSpinHex(serverSeed, clientSeed, nonce));
}

/** Cryptographically strong seed generator where the platform allows it. */
export function randomSeedHex(bytes = 32) {
  const out = new Uint8Array(bytes);
  const g = globalThis.crypto;
  if (g && typeof g.getRandomValues === 'function') {
    g.getRandomValues(out);
  } else {
    for (let i = 0; i < bytes; i++) out[i] = Math.floor(Math.random() * 256);
  }
  let s = '';
  for (const b of out) s += b.toString(16).padStart(2, '0');
  return s;
}
