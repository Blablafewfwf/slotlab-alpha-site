// ---------------------------------------------------------------------------
// Goals — Unit 7's directives, the daily visit streak, and the achievement log.
//
// This file is deliberately pure: no DOM, no localStorage, no engine. The app
// owns storage and pixels; the tests own this file. That keeps the retention
// layer auditable — and keeps it out of the certified maths.
//
// The rules are honest on purpose:
//   - a directive never expires and never pressures you to spin,
//   - a broken visit streak just starts again, with no "you will lose it" copy,
//   - achievements are a record, not a payout.
// ---------------------------------------------------------------------------

export const PROGRESS_KEY = 'slotlab.progress';
export const PROGRESS_VERSION = 1;

export const MISSION_SLOTS = 3;
const RECENT_LIMIT = 4;
const COMPLETION_LOG = 6;

const DAY_MS = 86400000;

/** Stats that record the best value ever seen instead of a running total. */
const MAX_STATS = new Set(['bestStreak', 'maxScatters']);

/** Stats the game feeds with events. */
const ADD_STATS = new Set([
  'spins', 'wins', 'bigWins', 'megaWins', 'legendaryWins', 'features',
  'tokensWon', 'actsCleared', 'drafts', 'runsStarted', 'runsFinished', 'runsWon',
]);

const EVENT_STATS = new Set([...ADD_STATS, ...MAX_STATS]);

const ALL_STATS = Object.freeze([...EVENT_STATS, 'missionsDone']);

// ---------------------------------------------------------------- definitions

const mission = (id, name, desc, metric, target, reward) => Object.freeze({
  id, name, desc, metric, target, reward,
  mode: MAX_STATS.has(metric) ? 'max' : 'add',
});

/** The pool directives are drawn from. Each one is a real, verifiable event. */
export const MISSION_POOL = Object.freeze([
  mission('spin10', 'Warm the reels', 'Play 10 spins.', 'spins', 10, 60),
  mission('spin30', 'Keep it awake', 'Play 30 spins.', 'spins', 30, 160),
  mission('win5', 'Collect something', 'Land 5 winning spins.', 'wins', 5, 90),
  mission('win15', 'Statistical noise', 'Land 15 winning spins.', 'wins', 15, 260),
  mission('streak3', 'The reels remember', 'Win 3 spins in a row.', 'bestStreak', 3, 140),
  mission('feature1', 'Open the vault', 'Trigger the free spins.', 'features', 1, 180),
  mission('feature2', 'Recidivist', 'Trigger the free spins twice.', 'features', 2, 340),
  mission('big1', 'Anomaly', 'Land a win of 5x your bet or more.', 'bigWins', 1, 150),
  mission('big3', 'Repeat the anomaly', 'Land three wins of 5x or more.', 'bigWins', 3, 380),
  mission('scatter4', 'Four of them', 'Land 4 scatters in one spin.', 'maxScatters', 4, 140),
  mission('act1', 'Clear a room', 'Clear one act in a run.', 'actsCleared', 1, 130),
  mission('act4', 'Familiar with the machine', 'Clear four acts in total.', 'actsCleared', 4, 320),
  mission('draft3', 'Build something', 'Draft three cards.', 'drafts', 3, 150),
  mission('run1', 'Finish what you start', 'Finish a run, win or lose.', 'runsFinished', 1, 160),
  mission('runwin', 'The subject', 'Complete all four acts of a run.', 'runsWon', 1, 600),
  mission('tokens500', 'Funded', 'Win 500 tokens.', 'tokensWon', 500, 120),
]);

const MISSION_BY_ID = new Map(MISSION_POOL.map((m) => [m.id, m]));

export function missionById(id) {
  return MISSION_BY_ID.get(id) ?? null;
}

const achievement = (id, name, hint, test) => Object.freeze({ id, name, hint, test });

/**
 * Permanent badges. `test(stats, ctx)` is evaluated against lifetime stats and
 * the current notebook/streak, so achievements can depend on story progress too.
 */
export const ACHIEVEMENTS = Object.freeze([
  achievement('power', 'Power on', 'Play your first spin.', (s) => s.spins >= 1),
  achievement('hundred', 'Hundred', 'Play 100 spins.', (s) => s.spins >= 100),
  achievement('thousand', 'Ten thousand hours', 'Play 1,000 spins.', (s) => s.spins >= 1000),
  achievement('feature', 'The vault opens', 'Trigger the free spins.', (s) => s.features >= 1),
  achievement('feature10', 'Recidivist', 'Trigger the free spins 10 times.', (s) => s.features >= 10),
  achievement('streak4', 'The reels remember', 'Win 4 spins in a row.', (s) => s.bestStreak >= 4),
  achievement('mega', 'Anomaly', 'Land a 20x bet win.', (s) => s.megaWins >= 1),
  achievement('legendary', 'Containment breach', 'Land a 100x bet win.', (s) => s.legendaryWins >= 1),
  achievement('operator', 'Operator', 'Start a run.', (s) => s.runsStarted >= 1),
  achievement('acts10', 'Familiar', 'Clear 10 acts in total.', (s) => s.actsCleared >= 10),
  achievement('subject', 'Subject', 'Complete all four acts.', (s) => s.runsWon >= 1),
  achievement('log', 'The whole log', 'Recover all four fragments.', (s, c) => c.logCount >= 4),
  achievement('regular', 'Regular', 'Visit on seven days in a row.', (s, c) => c.streak >= 7),
  achievement('tokens5k', 'Funded', 'Win 5,000 tokens.', (s) => s.tokensWon >= 5000),
]);

export const ACHIEVEMENT_BY_ID = new Map(ACHIEVEMENTS.map((a) => [a.id, a]));

// ---------------------------------------------------------------- state

export function emptyProgress() {
  const stats = {};
  for (const key of ALL_STATS) stats[key] = 0;
  return {
    v: PROGRESS_VERSION,
    stats,
    missions: [],
    recent: [],
    completions: [],
    achievements: [],
    daily: { last: '', streak: 0, best: 0, days: 0 },
    unseen: 0,
  };
}

function isInt(n) {
  return Number.isInteger(n) && n >= 0;
}

function safeInt(n, fallback = 0) {
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : fallback;
}

/** True for the strings dayKey() produces. */
function isDayKey(s) {
  return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
}

/**
 * Repair whatever is in storage. Old, partial or hand-edited saves must never
 * throw or produce a run that cannot be finished.
 */
export function normaliseProgress(input, now = Date.now(), rng = Math.random) {
  const base = emptyProgress();
  if (!input || typeof input !== 'object' || input.v !== PROGRESS_VERSION) {
    return fillMissions(base, rng);
  }

  const stats = { ...base.stats };
  for (const key of ALL_STATS) {
    if (Number.isFinite(input.stats?.[key]) && input.stats[key] >= 0) {
      stats[key] = Math.floor(input.stats[key]);
    }
  }

  const knownMission = (id) => typeof id === 'string' && MISSION_BY_ID.has(id);
  const missions = [];
  const seenMissions = new Set();
  for (const slot of Array.isArray(input.missions) ? input.missions : []) {
    if (!slot || !knownMission(slot.id) || seenMissions.has(slot.id)) continue;
    seenMissions.add(slot.id);
    missions.push({ id: slot.id, progress: safeInt(slot.progress) });
    if (missions.length >= MISSION_SLOTS) break;
  }

  const recent = [];
  for (const id of Array.isArray(input.recent) ? input.recent : []) {
    if (knownMission(id) && !recent.includes(id)) recent.push(id);
    if (recent.length >= RECENT_LIMIT) break;
  }

  const completions = [];
  for (const id of Array.isArray(input.completions) ? input.completions : []) {
    if (knownMission(id)) completions.push(id);
    if (completions.length >= COMPLETION_LOG) break;
  }

  const achievements = [];
  for (const id of Array.isArray(input.achievements) ? input.achievements : []) {
    if (ACHIEVEMENT_BY_ID.has(id) && !achievements.includes(id)) achievements.push(id);
  }

  const rawDaily = input.daily ?? {};
  const streak = safeInt(rawDaily.streak);
  const daily = {
    last: isDayKey(rawDaily.last) ? rawDaily.last : '',
    streak,
    best: Math.max(streak, safeInt(rawDaily.best)),
    days: safeInt(rawDaily.days),
  };

  const next = {
    v: PROGRESS_VERSION,
    stats,
    missions,
    recent,
    completions,
    achievements,
    daily,
    unseen: safeInt(input.unseen),
  };
  return fillMissions(next, rng);
}

export function parseProgress(text, now = Date.now(), rng = Math.random) {
  let raw = null;
  try {
    raw = text ? JSON.parse(text) : null;
  } catch {
    raw = null;
  }
  return normaliseProgress(raw, now, rng);
}

// ---------------------------------------------------------------- days

/** Local calendar day as YYYY-MM-DD. Local, because "today" is a local idea. */
export function dayKey(ts) {
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '';
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

/**
 * Whole days from one key to another. Parsed as UTC midnight so daylight-saving
 * transitions cannot turn a 1-day gap into 23 or 25 hours.
 */
export function daysBetween(fromKey, toKey) {
  if (!isDayKey(fromKey) || !isDayKey(toKey)) return null;
  const parse = (k) => {
    const [y, m, d] = k.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((parse(toKey) - parse(fromKey)) / DAY_MS);
}

/** Visit 1 pays 25, then +25 a day, capped at 200. */
export function visitReward(streak) {
  if (!Number.isFinite(streak) || streak < 1) return 0;
  return Math.min(25 * Math.floor(streak), 200);
}

/**
 * Record a visit. Call once per load: a new local day advances the streak (or
 * restarts it after a gap) and pays a bonus. A clock moved backwards changes
 * nothing, so the bonus cannot be farmed by time travel.
 */
export function touchDay(progress, now = Date.now()) {
  const today = dayKey(now);
  const daily = progress.daily;

  // First visit ever.
  if (!daily.last) {
    return {
      progress: {
        ...progress,
        daily: { last: today, streak: 1, best: Math.max(daily.best, 1), days: daily.days + 1 },
      },
      reward: visitReward(1),
      streak: 1,
      first: true,
    };
  }

  // Same day: nothing to do.
  if (daily.last === today) {
    return { progress, reward: 0, streak: daily.streak, first: false };
  }

  const gap = daysBetween(daily.last, today);
  // Unreadable or backwards-clocked: do not reset, do not pay.
  if (gap === null || gap < 0) {
    return { progress, reward: 0, streak: daily.streak, first: false };
  }

  const streak = gap === 1 ? daily.streak + 1 : 1;
  return {
    progress: {
      ...progress,
      daily: {
        last: today,
        streak,
        best: Math.max(daily.best, streak),
        days: daily.days + 1,
      },
    },
    reward: visitReward(streak),
    streak,
    first: false,
  };
}

// ---------------------------------------------------------------- missions

function activeIds(progress) {
  return progress.missions.map((m) => m.id);
}

/** Pick a mission that is neither active nor very recently completed. */
function pickMissionId(progress, rng) {
  const active = activeIds(progress);
  const available = MISSION_POOL
    .map((m) => m.id)
    .filter((id) => !active.includes(id) && !progress.recent.includes(id));
  const fallback = MISSION_POOL
    .map((m) => m.id)
    .filter((id) => !active.includes(id));
  const pool = available.length > 0 ? available : fallback;
  if (pool.length === 0) return null;
  const i = Math.min(pool.length - 1, Math.floor(rng() * pool.length));
  return pool[Math.max(0, i)];
}

function fillMissions(progress, rng) {
  const missions = progress.missions.slice();
  const active = new Set(missions.map((m) => m.id));
  let guard = 0;
  while (missions.length < MISSION_SLOTS && guard < MISSION_POOL.length + 1) {
    guard += 1;
    const id = pickMissionId({ ...progress, missions }, rng);
    if (!id || active.has(id)) break;
    active.add(id);
    missions.push({ id, progress: 0 });
  }
  return missions.length === progress.missions.length
    ? progress
    : { ...progress, missions };
}

/**
 * Apply one real game event. Returns new progress and any directives it
 * completed; completed slots are immediately replaced from the pool so there
 * are always three things to do.
 */
export function addEvent(progress, metric, value = 1, rng = Math.random) {
  if (!EVENT_STATS.has(metric) || !Number.isFinite(value) || value <= 0) {
    return { progress, done: [] };
  }

  const stats = { ...progress.stats };
  if (MAX_STATS.has(metric)) stats[metric] = Math.max(stats[metric] ?? 0, Math.floor(value));
  else stats[metric] = (stats[metric] ?? 0) + Math.floor(value);

  const remaining = [];
  const done = [];
  for (const slot of progress.missions) {
    const def = missionById(slot.id);
    if (!def) continue;
    if (def.metric !== metric) {
      remaining.push(slot);
      continue;
    }
    const next = def.mode === 'max'
      ? Math.max(slot.progress, Math.floor(value))
      : slot.progress + Math.floor(value);
    if (next >= def.target) done.push(def);
    else remaining.push({ ...slot, progress: next });
  }

  let next = { ...progress, stats, missions: remaining };

  if (done.length > 0) {
    const ids = done.map((d) => d.id);
    next = {
      ...next,
      stats: { ...stats, missionsDone: (stats.missionsDone ?? 0) + done.length },
      recent: [...progress.recent, ...ids].slice(-RECENT_LIMIT),
      completions: [...progress.completions, ...ids].slice(-COMPLETION_LOG),
    };
    next = fillMissions(next, rng);
  }

  return { progress: next, done };
}

// ---------------------------------------------------------------- achievements

/**
 * Unlock any badges whose condition now holds. Idempotent: already-unlocked
 * badges are skipped, so calling this after every event is cheap and safe.
 */
export function checkAchievements(progress, ctx = {}) {
  const context = {
    logCount: safeInt(ctx.logCount),
    streak: safeInt(ctx.streak ?? progress.daily.streak),
  };
  const unlocked = [];
  for (const a of ACHIEVEMENTS) {
    if (progress.achievements.includes(a.id)) continue;
    if (a.test(progress.stats, context)) unlocked.push(a);
  }
  if (unlocked.length === 0) return { progress, unlocked };
  return {
    progress: {
      ...progress,
      achievements: [...progress.achievements, ...unlocked.map((a) => a.id)],
    },
    unlocked,
  };
}

export function unlockedCount(progress) {
  return progress.achievements.length;
}

/** Total value of the directives completed in one addEvent call. */
export function rewardValue(done) {
  return done.reduce((sum, m) => sum + m.reward, 0);
}
