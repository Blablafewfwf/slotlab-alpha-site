// ---------------------------------------------------------------------------
// Mission-only randomizers. These affect challenge score, never slot payouts,
// reel outcomes, token balance, or the certified RTP.
// ---------------------------------------------------------------------------

import { rngFromString } from '../../src/core/rng.mjs';

export const MISSION_MULTIPLIERS = Object.freeze([
  Object.freeze({ id: 'steady', multiplier: 1 }),
  Object.freeze({ id: 'surge', multiplier: 2 }),
  Object.freeze({ id: 'flare', multiplier: 3 }),
]);

/**
 * A reproducible Vault Event for one Mission spin. The separate seed namespace
 * means it cannot consume or change the slot engine's own random stream.
 * Distribution: 95.8% ×1, 4% ×2, 0.2% ×3. This keeps the event rare
 * enough to preserve challenge while still making a boosted spin memorable.
 */
export function missionEventForSpin(seed, stageIndex, nonce) {
  const rng = rngFromString(`${seed}:vault-event:${stageIndex}:${nonce}`);
  const roll = rng.next();
  if (roll >= 0.998) return MISSION_MULTIPLIERS[2];
  if (roll >= 0.958) return MISSION_MULTIPLIERS[1];
  return MISSION_MULTIPLIERS[0];
}

/** Apply an event to Mission Score only. Payouts and slot RTP are untouched. */
export function applyMissionEvent(points, event) {
  if (!Number.isFinite(points) || points <= 0) return 0;
  const multiplier = MISSION_MULTIPLIERS.some((item) => item.multiplier === event?.multiplier)
    ? event.multiplier
    : 1;
  return points * multiplier;
}
