// ---------------------------------------------------------------------------
// One-use act-start checkpoints for the consumer Run/Mission mode.
// This stores only presentation/run state; it never changes the maths engine.
// ---------------------------------------------------------------------------

export const RUN_SAVE_KEY = 'slotlab.runSave';
export const RUN_SAVE_VERSION = 1;
export const MAX_SAVED_SPINS = 120;

/** A checkpoint costs 100 tokens for each act number (1–4). */
export function priceForAct(act) {
  return Number.isInteger(act) && act >= 1 && act <= 4 ? act * 100 : null;
}

const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const isFiniteNumber = (value) => typeof value === 'number' && Number.isFinite(value);
const isCountMap = (value) => isRecord(value)
  && Object.values(value).every((n) => isFiniteNumber(n) && n >= 0);

function validBuild(build) {
  if (!isRecord(build) || !isRecord(build.mods)) return false;
  const { mods } = build;
  return isRecord(mods.weightBoost)
    && isCountMap(mods.weightBoost)
    && isRecord(mods.symbolMultiplier)
    && Object.values(mods.symbolMultiplier).every((n) => isFiniteNumber(n) && n > 0)
    && ['lineMultiplier', 'scatterMultiplier'].every((key) => isFiniteNumber(mods[key]) && mods[key] > 0)
    && ['freeSpinCountBonus', 'freeSpinMultiplierBonus', 'retriggerBonus'].every((key) => isFiniteNumber(mods[key]) && mods[key] >= 0)
    && ['extraSpins', 'rerolls', 'shields'].every((key) => Number.isInteger(build[key]) && build[key] >= 0)
    && isCountMap(build.counts)
    && Array.isArray(build.cards)
    && build.cards.every((id) => typeof id === 'string' && id.length > 0 && id.length <= 64)
    && isCountMap(build.tags);
}

function cleanRun(run) {
  if (!isRecord(run)
    || typeof run.seed !== 'string'
    || run.seed.length < 1
    || run.seed.length > 128
    || !/^[a-f0-9]+$/i.test(run.seed)
    || !Number.isInteger(run.stageIndex)
    || run.stageIndex < 0
    || run.stageIndex > 3
    || !isFiniteNumber(run.score)
    || run.score < 0
    || !Number.isInteger(run.spinsLeft)
    || run.spinsLeft < 1
    || run.spinsLeft > MAX_SAVED_SPINS
    || !Number.isInteger(run.nonce)
    || run.nonce < 0
    || !isFiniteNumber(run.totalScore)
    || run.totalScore < 0
    || !Number.isInteger(run.reached)
    || run.reached < 0
    || run.reached > 4
    || !validBuild(run.build)) return null;

  // Whitelist the fields the run needs. Drafts are deliberately not checkpointed:
  // saving is only available after a draft has been selected, at the next act's start.
  return {
    active: true,
    over: false,
    won: false,
    abandoned: false,
    newBest: false,
    seed: run.seed,
    stageIndex: run.stageIndex,
    score: run.score,
    spinsLeft: run.spinsLeft,
    nonce: run.nonce,
    build: JSON.parse(JSON.stringify(run.build)),
    draft: null,
    totalScore: run.totalScore,
    reached: run.reached,
  };
}

/** Create a serializable checkpoint from an active run at an act start. */
export function createRunSave(run, savedAt = Date.now()) {
  if (!isFiniteNumber(savedAt) || savedAt < 0) return null;
  const clean = cleanRun(run);
  return clean ? { v: RUN_SAVE_VERSION, savedAt, run: clean } : null;
}

/** Parse and repair persisted checkpoints. Corrupt/unsupported saves become null. */
export function parseRunSave(input) {
  let value = input;
  if (typeof input === 'string') {
    try { value = JSON.parse(input); } catch { return null; }
  }
  if (!isRecord(value) || value.v !== RUN_SAVE_VERSION || !isFiniteNumber(value.savedAt)) return null;
  const run = cleanRun(value.run);
  return run ? { v: RUN_SAVE_VERSION, savedAt: value.savedAt, run } : null;
}

/** A short summary safe to display without exposing mutable saved state. */
export function runSaveSummary(save) {
  const parsed = parseRunSave(save);
  if (!parsed) return null;
  return { act: parsed.run.stageIndex + 1, savedAt: parsed.savedAt };
}
