// ---------------------------------------------------------------------------
// Slot Lab — consumer app wiring. Vanilla JS, no framework.
// ---------------------------------------------------------------------------

import { game } from '../../src/core/engine.mjs';
import { rngForSpin, randomSeedHex } from '../../src/core/fair.mjs';
import { sha256Hex } from '../../src/core/sha256.mjs';
import { computeTheory } from '../../src/core/par.mjs';
import { DEFAULT_BET, BET_PRESETS, WILD, SCATTER, PAYTABLE, SCATTER_PAYS, FREE_SPINS, buyPrice, BUY_BONUS } from '../../src/core/config.mjs';
import { scatterCells } from '../../src/core/evaluate.mjs';
import { spinAll, createReel, paintGrid, decorativeGrid, scatterCountPerColumn } from './reel.mjs';
import {
  spinSound, featureUnlockSound, setMuted, lineTickSound, anticipationSound, tierSound,
  reelStopSound, scatterStopSound, upgradeSound, missionEventSound, actClearSound, actFailSound,
  runCompleteSound,
  impactSound, startMusic, stopMusic, pauseMusic, resumeMusic, duckMusic,
  setMusicMode, setFeatureEnergy, vaultDoorSound, featureDoneSound, vaultMultiplierSound,
} from './audio.mjs';
import { createVoice, fillLine, CHAPTERS, chaptersFor, epilogueFor, addFragment, hasFragment } from './story.mjs';
import { mascotSVG, EYE_COLORS, DEFAULT_EYES } from './mascot.mjs';
import { SHOP_KEY, SHOP_ITEMS, parseShop, buyItem, equipItem } from './shop.mjs';
import { missionEventForSpin, applyMissionEvent, MISSION_EVENT_ODDS } from './mission-events.mjs';
import { scoreBreakdown, sparkFor, tagFor } from './mission-score.mjs';
import {
  t, setCurrentLang, currentLang, LANGS, DEFAULT_LANG,
  missionText, achievementText, cardText, stageName, tagLabel,
} from './i18n.mjs';
import { emptyTutorial, parseTutorial, bootTip, tutorialEvent, TUTORIAL_KEY } from './tutorial.mjs';
import {
  RUN_SAVE_KEY, createRunSave, parseRunSave, priceForAct,
} from './save.mjs';
import {
  PROGRESS_KEY, ACHIEVEMENTS, addEvent, checkAchievements, parseProgress, touchDay,
  dayKey, missionById, rewardValue, unlockedCount, visitReward,
} from './progress.mjs';
import {
  RUN, TAG_LABELS, CARD_BY_ID, defaultBuild, cloneBuild, applyCard, cardStacks,
  draftChoices, runRtp, yieldPerSpin, focusMultiplier, SPARK,
} from '../../src/run.mjs';

const reelContainer = document.getElementById('reels');
const winBanner = document.getElementById('winBanner');
const appEl = document.getElementById('app');
const cabinet = document.getElementById('cabinet');
const coinLayer = document.getElementById('coinLayer');
const fxFlash = document.getElementById('fxFlash');
const fxRays = document.getElementById('fxRays');
const voiceEl = document.getElementById('voice');
const voiceText = document.getElementById('voiceText');
const panel = document.getElementById('panel');
const featureStrip = document.getElementById('featureStrip');
const featureLabel = document.getElementById('featureLabel');
const featureHintText = document.getElementById('featureHintText');
const buyBtn = document.getElementById('buyBtn');
const buyPriceEl = document.getElementById('buyPrice');
const featureCount = document.getElementById('featureCount');
const featureTotal = document.getElementById('featureTotal');
const featureSkipBtn = document.getElementById('featureSkip');
const featureGate = document.getElementById('featureGate');
const gateTitle = document.getElementById('gateTitle');
const gateSpins = document.getElementById('gateSpins');
const gateSub = document.getElementById('gateSub');
const spinLabel = document.getElementById('spinLabel');
const spinSub = document.getElementById('spinSub');
const autoBtn = document.getElementById('autoBtn');
const autoMenu = document.getElementById('autoMenu');
const autoWrap = document.querySelector('.auto-wrap');
const autoCustom = document.getElementById('autoCustom');
const autoCustomGo = document.getElementById('autoCustomGo');
const betSelect = document.getElementById('betSelect');
const overlay = document.getElementById('overlay');
const modal = document.getElementById('modal');
const tipLayer = document.getElementById('tipLayer');
const tipCard = document.getElementById('tipCard');
const helpBtn = document.getElementById('helpBtn');
const toastEl = document.getElementById('toast') ?? (() => { const t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); return t; })();

function loadLang() {
  const saved = localStorage.getItem('slotlab.lang');
  return LANGS.includes(saved) ? saved : DEFAULT_LANG;
}

/** The sound switch survives a reload; before this it silently came back on. */
function loadSoundOn() {
  return localStorage.getItem('slotlab.sound') !== 'off';
}

function loadRunSave() {
  let raw = null;
  try { raw = localStorage.getItem(RUN_SAVE_KEY); } catch { /* ignore */ }
  const save = parseRunSave(raw);
  if (!save && raw) {
    try { localStorage.removeItem(RUN_SAVE_KEY); } catch { /* ignore */ }
  }
  return save;
}

/**
 * The bet control is now a dropdown over the certified preset ladder, so an
 * old saved bet from the +/- days (any multiple of 10) snaps to the nearest
 * preset instead of silently becoming an unlisted value.
 */
function nearestBet(value) {
  const wanted = Number.isFinite(value) ? value : DEFAULT_BET;
  return BET_PRESETS.reduce(
    (best, v) => (Math.abs(v - wanted) < Math.abs(best - wanted) ? v : best),
    BET_PRESETS[0] ?? DEFAULT_BET,
  );
}

const state = {
  balance: Number(localStorage.getItem('slotlab.balance') ?? 1000),
  bet: nearestBet(Number(localStorage.getItem('slotlab.bet') ?? DEFAULT_BET)),
  shop: parseShop(localStorage.getItem(SHOP_KEY)),
  spins: 0,
  wagered: 0,
  won: 0,
  biggest: 0,
  sessionSpins: 0,
  sessionWagered: 0,
  sessionWon: 0,
  mode: 'base',
  nonce: 0,
  run: {
    active: false,
    over: false,
    won: false,
    seed: '',
    stageIndex: 0,
    score: 0,
    spinsLeft: 0,
    nonce: 0,
    build: defaultBuild(),
    draft: null,
    totalScore: 0,
    reached: 0,
    newBest: false,
    best: loadRunBest(),
  },
  fair: { serverSeed: randomSeedHex(32), clientSeed: randomSeedHex(8), nonce: 0 },
  soundOn: loadSoundOn(),
  busy: false,
  autoTimer: null,
  autoRunning: false,
  autoLeft: 0,
  autoUnlimited: false,
  dryStreak: 0,
  winStreak: 0,
  firstSpinDone: false,
  featureSkip: false,
  missionEvent: null,
  autoRunning: false,
  autoLeft: 0,
  autoUnlimited: false,
  log: loadLog(),
  progress: loadProgress(),
  lang: loadLang(),
  tutorial: parseTutorial(localStorage.getItem(TUTORIAL_KEY)),
  tipKind: null,
  infoTab: 'pay',
  savedRun: loadRunSave(),
};

const THEORY = computeTheory();
const BET = DEFAULT_BET;

// Presentation switches. Motion is reduced, never removed, when the OS asks.
const reduceMotion = typeof window.matchMedia === 'function'
  && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// ---------------------------------------------------------------- unit 7

// Unit 7 speaks the active language, and is rebuilt when the language changes
// so its no-repeat memory belongs to the right bank.
let voice = createVoice(Math.random, state.lang);
let voiceTimer = 0;
let saidThisSpin = false;

/** Unit 7 says one line, then fades out. It never blocks the spin button. */
function say(context, vars) {
  const line = voice(context);
  if (!line) return;
  saidThisSpin = true;
  voiceText.textContent = fillLine(line, vars);
  voiceEl.classList.add('speaking');
  window.clearTimeout(voiceTimer);
  voiceTimer = window.setTimeout(() => voiceEl.classList.remove('speaking'), 5200);
}

/** One line per spin at most, and only now and then — it must stay special. */
function maybeSay(context, chance = 0.5) {
  if (saidThisSpin) return;
  if (Math.random() < chance) say(context);
}

function voiceLine(context, vars) {
  return `<div class="voice-line"><span class="unit-face" aria-hidden="true">${mascotSVG({ eyes: state.shop.equipped })}</span><span class="voice-quote"><small>UNIT 7</small>${fillLine(voice(context), vars)}</span></div>`;
}

const unitFace = document.getElementById('unitFace');

/** Paint Unit 7 with the eyes that are equipped right now. */
function renderUnitFace() {
  if (unitFace) unitFace.innerHTML = mascotSVG({ eyes: state.shop.equipped });
}

const FACE_MOODS = Object.freeze(['win', 'sulk', 'strike', 'spin']);

let faceMoodTimer = 0;
/** A short reaction on the voice-bar face. It never blocks anything. */
function faceMood(mood, ms = 1800) {
  if (!unitFace) return;
  const classes = FACE_MOODS.map((m) => `mood-${m}`);
  unitFace.classList.remove(...classes);
  if (mood) unitFace.classList.add(`mood-${mood}`);
  window.clearTimeout(faceMoodTimer);
  faceMoodTimer = window.setTimeout(() => unitFace.classList.remove(...classes), ms);
}

/**
 * The press you can feel: the cabinet takes the input and Unit 7 leans in.
 * Nothing here gates the spin; it only answers it.
 */
function spinKick() {
  if (reduceMotion) return;
  cabinet.classList.add('kick');
  window.setTimeout(() => cabinet.classList.remove('kick'), 260);
  faceMood('spin', 900);
}

/**
 * The beat between "Unit 7 is about to do something" and the reels rolling.
 * A tap ends it early, so nobody is ever made to wait for an animation.
 */
function eventBeat(ms) {
  if (reduceMotion) return sleep(100);
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      window.clearTimeout(timer);
      document.removeEventListener('pointerdown', finish);
      resolve();
    };
    const timer = window.setTimeout(finish, ms);
    document.addEventListener('pointerdown', finish);
  });
}

/** The shop and the balance must be written together, or a reload could keep one and lose the other. */
function persistShop() {
  try { localStorage.setItem(SHOP_KEY, JSON.stringify(state.shop)); } catch { /* ignore */ }
}

/**
 * A Vault Event is announced in the same strip the result will use. One band,
 * one idea at a time: before the spin it says what is coming, after it says what
 * happened. Two stacked bars used to push the reels out of the cabinet.
 */
function presentMissionEvent(event, { sound = true } = {}) {
  if (!event) return;
  state.missionEvent = event;
  winBanner.className = `win-banner show event-only multiplier-${event.multiplier}`;
  winBanner.innerHTML = `<span class="win-event-glyph" aria-hidden="true">✦</span>`
    + `<span class="win-event-name">${t(`mission.event.${event.id}`)}</span>`
    + `<strong class="win-event-mult">${t('mission.event.multiplier', { n: event.multiplier })}</strong>`;
  // The "score only, not tokens" promise matters once; after that it is legal
  // text sitting on the reels. Say it once per run, as a toast.
  if (state.run && !state.run.eventNoteShown) {
    state.run.eventNoteShown = true;
    if (state.run.active) toast(t('mission.event.note'));
  }
  if (sound && event.multiplier > 1) missionEventSound(event.multiplier);
}

function hideMissionEvent() {
  state.missionEvent = null;
  if (winBanner.classList.contains('event-only')) resetBanner();
}

// ---------------------------------------------------------------- win presentation

const TIER_KEY = Object.freeze({
  nice: '', big: 'win.tier.big', mega: 'win.tier.mega', legendary: 'win.tier.legendary',
});

function tierLabel(tier) {
  const key = TIER_KEY[tier];
  return key ? t(key) : '';
}

/** Base-game tiers, measured in multiples of the bet. */
function tierFor(x) {
  if (x >= 100) return 'legendary';
  if (x >= 20) return 'mega';
  if (x >= 5) return 'big';
  return 'nice';
}

/** Run Score is not tokens, so it gets its own thresholds. */
function tierForPoints(points) {
  if (points >= 40) return 'legendary';
  if (points >= 18) return 'mega';
  if (points >= 7) return 'big';
  return 'nice';
}

let countRaf = 0;
let countToken = 0;

/**
 * Count a number up. requestAnimationFrame pauses in a hidden tab, so a
 * timeout always lands on the true value — a win must never read "+0".
 */
function countUp(el, to, decimals) {
  const token = ++countToken;
  window.cancelAnimationFrame(countRaf);
  const final = to.toFixed(decimals);
  const start = performance.now();
  const step = (now) => {
    if (token !== countToken) return;
    const t = Math.min(1, (now - start) / 520);
    el.textContent = (to * (1 - Math.pow(1 - t, 3))).toFixed(decimals);
    if (t < 1) countRaf = window.requestAnimationFrame(step);
  };
  countRaf = window.requestAnimationFrame(step);
  window.setTimeout(() => {
    if (token === countToken) el.textContent = final;
  }, 640);
}

/** Clear the last win before the reels move — the banner describes this spin. */
function resetBanner() {
  countToken += 1;
  window.cancelAnimationFrame(countRaf);
  winBanner.className = 'win-banner';
  winBanner.innerHTML = '';
  clearPaylines();
  cabinet.classList.remove('attract');
}

/**
 * How loud each tier is allowed to be. Coin counts stay modest: on a phone the
 * whole cabinet is ~400 px wide, and 44 dots is already a lot of movement.
 */
const CELEBRATION = Object.freeze({
  big: { coins: 14, rays: false, rain: 0 },
  mega: { coins: 26, rays: true, rain: 0 },
  legendary: { coins: 44, rays: true, rain: 12 },
});

function flashCabinet() {
  fxFlash.classList.remove('on');
  void fxFlash.offsetWidth;
  fxFlash.classList.add('on');
  window.setTimeout(() => fxFlash.classList.remove('on'), 650);
}

function spawnCoin(index, total) {
  const depth = index % 3;
  const coin = document.createElement('i');
  const size = [5, 7, 10][depth];
  coin.className = 'coin';
  coin.style.setProperty('--size', `${size}px`);
  coin.style.setProperty('--blur', depth === 0 ? '0.8px' : '0px');
  coin.style.setProperty('--dx', `${(Math.random() * 2 - 1) * (120 + depth * 30)}px`);
  coin.style.setProperty('--dy', `${-40 - Math.random() * (90 + depth * 30)}px`);
  coin.style.setProperty('--spin', `${Math.random() * 540 - 270}deg`);
  coin.style.animationDelay = `${index * Math.max(9, 18 - Math.round(total / 6))}ms`;
  coinLayer.appendChild(coin);
  window.setTimeout(() => coin.remove(), 1700 + index * 18);
}

/** Legendary only: a slow rain of coins from the top edge. */
function spawnRain(index) {
  const coin = document.createElement('i');
  coin.className = 'coin rain';
  coin.style.setProperty('--size', `${6 + Math.random() * 5}px`);
  coin.style.setProperty('--left', `${8 + Math.random() * 84}%`);
  coin.style.setProperty('--fall', `${260 + Math.random() * 200}px`);
  coin.style.setProperty('--dx', `${(Math.random() * 2 - 1) * 40}px`);
  coin.style.animationDelay = `${index * 55}ms`;
  coinLayer.appendChild(coin);
  window.setTimeout(() => coin.remove(), 2000 + index * 60);
}

/**
 * One win, one celebration, scaled to the tier. Impact sound and music ducking
 * always happen (they cost nothing and carry the moment); the flash, rays and
 * coins are dropped under "reduce motion".
 */
function celebrate(tier) {
  const cfg = CELEBRATION[tier];
  if (!cfg) return;
  impactSound(tier);
  duckMusic(tier === 'legendary' ? 0.22 : 0.35, tier === 'legendary' ? 1300 : 900);
  if (reduceMotion) return;

  flashCabinet();
  if (cfg.rays) {
    fxRays.classList.remove('on');
    void fxRays.offsetWidth;
    fxRays.classList.add('on');
    window.setTimeout(() => fxRays.classList.remove('on'), 1650);
  }
  for (let i = 0; i < cfg.coins; i++) spawnCoin(i, cfg.coins);
  for (let i = 0; i < cfg.rain; i++) spawnRain(i);

  cabinet.classList.remove('hit-glow-big', 'hit-glow-mega', 'hit-glow-legendary');
  void cabinet.offsetWidth;
  const glow = `hit-glow-${tier}`;
  cabinet.classList.add(glow);
  window.setTimeout(() => cabinet.classList.remove(glow), 1100);
}

function shake(tier) {
  if (reduceMotion || tier === 'nice') return;
  const cls = `shake-${tier}`;
  cabinet.classList.remove('shake-big', 'shake-mega', 'shake-legendary');
  void cabinet.offsetWidth;
  cabinet.classList.add(cls);
  window.setTimeout(() => cabinet.classList.remove(cls), 780);
}

/**
 * Slam the Vault Multiplier over the cabinet. A stamp, not a banner: it lands
 * once, hard, and is gone before the win total finishes counting.
 */
function stampMultiplier(mult) {
  cabinet.querySelector('.vault-stamp')?.remove();
  const el = document.createElement('div');
  el.className = 'vault-stamp';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<span class="vault-stamp-inner"><span class="vault-stamp-x">×</span>${mult}</span>`;
  cabinet.appendChild(el);
  window.setTimeout(() => el.remove(), 1500);
}

/**
 * One win, presented once. The old version printed a single number and left it
 * there; here the number counts up and the tier decides colour, sound, shake
 * and coins. `sub` adds a second line (used inside the feature), `zero` shows a
 * plain "no win" instead of a dishonest zero celebration, and `quiet` suppresses
 * shake and coins for the rapid per-spin feature beats.
 */
function showWin({ amount, tier, unit, silent = false, quiet = false, sub = '', zero = false }) {
  const label = tierLabel(tier);
  const isRun = unit === 'run points';
  const unitHtml = isRun
    ? '<span class="win-unit">x</span>'
    : `<span class="dim">${t('win.unit.tokens')}</span>`;
  winBanner.className = `win-banner show tier-${tier}${sub ? ' has-sub' : ''}${tier !== 'nice' ? ' pop' : ''}`;

  const main = zero
    ? `<span class="win-total win-none">${t('win.none')}</span>`
    : `<span class="win-main">${label ? `<span class="win-tier">${label}</span>` : ''}`
      + `<span class="win-total">+<span id="winCount">0</span> ${unitHtml}</span></span>`;
  winBanner.innerHTML = main + (sub ? `<span class="win-sub">${sub}</span>` : '');

  if (!zero) {
    const el = document.getElementById('winCount');
    const decimals = isRun ? 2 : 0;
    if (reduceMotion) el.textContent = amount.toFixed(decimals);
    else countUp(el, amount, decimals);
  }

  if (!silent && !zero) tierSound(tier);
  if (!zero && (tier === 'big' || tier === 'mega' || tier === 'legendary')) faceMood('win', 2000);
  if (!quiet && !zero && tier !== 'nice') { shake(tier); celebrate(tier); }
}

// ------------------------------------------------------- Mission score reveal

const SPARK_TAG_CLASS = Object.freeze({
  high: 'spark-high', low: 'spark-low', wild: 'spark-wild', feature: 'spark-feature',
});

/**
 * A soft glow over every cell that earned yield this spin, coloured by
 * archetype. Numbers over the cells read as tiny wins even on a paying spin,
 * so the banner carries the arithmetic and the cells only show which symbols
 * are working. Presentation only; it never touches the score.
 */
function sparkReels(cells, states) {
  if (reduceMotion || !cells || !states) return;
  states.forEach((state, col) => {
    state.cells.slice(0, 3).forEach((cell, row) => {
      const info = cells[col]?.[row];
      if (!info || !(info.points > 0)) return;
      const el = document.createElement('span');
      el.className = `spark-glow ${SPARK_TAG_CLASS[info.tag] ?? ''}`.trim();
      el.style.animationDelay = `${col * 28 + row * 16}ms`;
      cell.appendChild(el);
      window.setTimeout(() => el.remove(), 1200);
    });
  });
}

/**
 * What this spin paid, in the one unit the Mission uses: multiples of the bet
 * ("x"), the same unit as the target in the status band. A line win keeps the
 * tier celebration; the steady yield gets a quiet, grey strip that says so.
 */
function showScore(parts) {
  const tier = tierForPoints(parts.points);
  const mult = parts.multiplier ?? 1;

  if (parts.hasLineWin) {
    // Show the parts at the same precision as the total, and derive the second
    // part from the shown total, so the numbers always add up on screen.
    const totalShown = parts.total.toFixed(2);
    let sub = '';
    if (mult > 1) {
      sub = t('win.eventTimes', { base: totalShown, mult });
    } else {
      // Derive the second part from the shown total so the two add up exactly.
      const linesShown = +parts.linePoints.toFixed(2);
      const yieldShown = +(Number(totalShown) - linesShown).toFixed(2);
      sub = yieldShown > 0.005
        ? `${t('win.partLines', { n: linesShown.toFixed(2) })} + ${t('win.partYield', { n: yieldShown.toFixed(2) })}`
        : t('win.partLines', { n: linesShown.toFixed(2) });
    }
    showWin({ amount: parts.points, tier, unit: 'run points', sub });
    return tier;
  }

  winBanner.className = 'win-banner show yield-only';
  const event = mult > 1 ? `<span class="win-event">×${mult}</span>` : '';
  winBanner.innerHTML = `<span class="win-noscore">${t('win.noLine')}</span>`
    + `<span class="win-score">+${parts.points.toFixed(2)}x</span>${event}`;
  return 'nice';
}

// ---------------------------------------------------------------- attract mode

let idleTimer = 0;
function rearmIdle() {
  window.clearTimeout(idleTimer);
  idleTimer = window.setTimeout(() => {
    if (state.mode === 'base' && !state.busy && !overlayVisible()) {
      say('idle');
      cabinet.classList.add('attract');
      window.setTimeout(() => cabinet.classList.remove('attract'), 5000);
    }
    rearmIdle();
  }, 11000);
}

function overlayVisible() {
  return !overlay.classList.contains('hidden');
}


// ---------------------------------------------------------------- reels

const reelEls = Array.from({ length: 5 }, () => {
  const el = document.createElement('div');
  el.className = 'reel';
  el.innerHTML = '<div class="strip"></div>';
  reelContainer.appendChild(el);
  return el;
});
const reelStates = reelEls.map((el) => createReel(el));

// The connecting payline is drawn in an overlay so it can hug the real cell
// positions without disturbing the reel grid.
const SVG_NS = 'http://www.w3.org/2000/svg';
const paylineLayer = document.createElementNS(SVG_NS, 'svg');
paylineLayer.setAttribute('class', 'payline-layer');
paylineLayer.setAttribute('aria-hidden', 'true');
reelContainer.appendChild(paylineLayer);

// The machine is never blank. Paint a decorative grid so the first frame is a
// slot machine rather than five empty columns.
for (const st of reelStates) paintGrid(st, decorativeGrid());

function clearHits() {
  // Reels are rebuilt on every spin, so clear whatever cells are on screen now.
  for (const cell of reelContainer.querySelectorAll('.cell')) {
    cell.classList.remove('hit');
    cell.classList.remove('hit-scatter');
    cell.classList.remove('line-hit');
    cell.dataset.hit = '';
  }
}

/** Scatter cells light up as soon as the reels stop — they are the teaser. */
function highlightScatters(round, states) {
  clearHits();
  for (const [i, row] of scatterCells(round.base.grid)) {
    const cell = states[i]?.cells?.[row];
    if (cell) cell.classList.add('hit-scatter');
  }
}

function clearPaylines() {
  paylineLayer.replaceChildren();
  for (const cell of reelContainer.querySelectorAll('.cell.line-hit')) {
    cell.classList.remove('line-hit');
  }
}

/** Pixel centre of each winning cell, relative to the reel window. */
function linePoints(ln, states) {
  const box = reelContainer.getBoundingClientRect();
  const points = [];
  for (let i = 0; i < ln.run; i++) {
    const cell = states[i]?.cells?.[ln.pattern[i]];
    if (!cell) return null;
    const r = cell.getBoundingClientRect();
    points.push([r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top]);
  }
  return points;
}

/**
 * Show exactly one winning line: a glowing line drawn through the symbols that
 * connect, with only those cells lit. The previous line is removed first, so a
 * five-line win never turns the whole grid gold.
 */
function drawPayline(ln, states, { animate = true } = {}) {
  clearPaylines();
  const points = linePoints(ln, states);
  if (!points || points.length < 2) return;

  const box = reelContainer.getBoundingClientRect();
  paylineLayer.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
  paylineLayer.setAttribute('width', String(box.width));
  paylineLayer.setAttribute('height', String(box.height));

  const poly = document.createElementNS(SVG_NS, 'polyline');
  poly.setAttribute('points', points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '));
  poly.setAttribute('class', 'payline');
  paylineLayer.appendChild(poly);

  for (const [x, y] of points) {
    const dot = document.createElementNS(SVG_NS, 'circle');
    dot.setAttribute('cx', x.toFixed(1));
    dot.setAttribute('cy', y.toFixed(1));
    dot.setAttribute('r', '2.2');
    dot.setAttribute('class', 'payline-dot');
    paylineLayer.appendChild(dot);
  }

  for (let i = 0; i < ln.run; i++) {
    const cell = states[i]?.cells?.[ln.pattern[i]];
    if (cell) cell.classList.add('line-hit');
  }

  if (!animate) return;
  const length = poly.getTotalLength();
  poly.style.strokeDasharray = String(length);
  poly.style.strokeDashoffset = String(length);
  void poly.getBoundingClientRect();
  poly.style.strokeDashoffset = '0';
}

/**
 * Reveal winning lines one at a time, smallest payout first, so the biggest
 * connecting line is the one left on screen when the total lands.
 */
async function revealLines(base, states, { instant = false, perLine = 380 } = {}) {
  const lines = base.lines ?? [];
  if (lines.length === 0) return;
  const ordered = [...lines].sort((a, b) => a.pay - b.pay);

  if (instant || reduceMotion) {
    drawPayline(ordered[ordered.length - 1], states, { animate: false });
    return;
  }

  const wait = ordered.length > 4 ? Math.min(perLine, 240) : perLine;
  for (const ln of ordered) {
    if (state.featureSkip) break;
    drawPayline(ln, states);
    lineTickSound();
    await sleep(wait);
  }
}

/**
 * Anticipation is honest: it only fires when the fifth reel genuinely carries
 * the scatter that triggers the feature. The maths has already decided — this
 * is drama around a real outcome, not a manufactured near-miss.
 */
function shouldAnticipate(grid) {
  const cols = grid.map((col) => col.includes(SCATTER));
  return cols.filter(Boolean).length >= 3 && cols[cols.length - 1];
}

async function animate(round, duration = 640, { show = true, reveal = show } = {}) {
  const base = round.base;
  const anticipate = show && shouldAnticipate(base.grid);
  // Scatters are counted as each reel lands, not from the middle cell. A
  // scatter in the top or bottom row used to be silent; every scatter now
  // rings, and each ring is pitched above the one before it.
  const scatterCols = scatterCountPerColumn(base.grid);
  let scattersSeen = 0;

  if (anticipate) {
    say('anticipate');
    anticipationSound();
    cabinet.classList.add('anticipating');
  }

  const states = await spinAll(reelEls, base.grid, {
    duration,
    stagger: duration > 400 ? 70 : 30,
    slowLast: anticipate ? 1100 : 0,
    onReelStop: (index, symbol) => {
      reelStopSound(index, symbol);
      if (scatterCols[index]) {
        scattersSeen += scatterCols[index];
        scatterStopSound(scattersSeen);
      }
    },
  });

  cabinet.classList.remove('anticipating');
  highlightScatters(round, states);
  spinSound();
  // Remember what is on the reels so a rotation or resize can repaint it.
  state.lastGrid = base.grid;
  await revealLines(base, states, {
    instant: !reveal,
    perLine: duration >= 700 ? 420 : 260,
  });
  return states;
}

/** A free-spin pause that the player can always skip quickly. */
async function waitFeaturePause(ms) {
  let remaining = ms;
  while (remaining > 0 && !state.featureSkip) {
    const beat = Math.min(100, remaining);
    await sleep(beat);
    remaining -= beat;
  }
}

/** Tapping the gate shortens the intro. It never ends the feature. */
let gateSkip = false;

async function waitGate(ms) {
  let remaining = ms;
  while (remaining > 0 && !gateSkip) {
    const beat = Math.min(80, remaining);
    await sleep(beat);
    remaining -= beat;
  }
}

/**
 * Show the free spins the maths already resolved. Showing the real rounds (not
 * a cosmetic re-roll) matters: the grids on screen are the grids that paid.
 * Every free spin gets its own slow reveal and its own pause, so the player can
 * actually see what won what before the meter moves on. The SKIP button takes
 * the shortcut on your own time.
 *
 * The feature is presented as a different room: the floor dims, the cabinet's
 * frame changes, a gate slams over the reels, the music switches to a faster
 * bed and the bed tightens spin by spin. All of it is presentation — the maths
 * has already decided every grid and every win before the gate opens.
 */
async function animateFeature(feature, bet = state.bet) {
  const resolved = feature.spins.length;
  // The meter counts up to what the machine advertised and only grows when a
  // retrigger actually lands. A round of 18 therefore opens saying 12 — the
  // number on the cabinet — and jumps to 18 on the spin that earns it.
  const awarded = feature.awarded ?? resolved;
  const retriggerAt = feature.retriggerAt ?? [];
  const totalSoFar = (shown) => awarded + retriggerAt
    .filter((r) => r.after < shown)
    .reduce((sum, r) => sum + r.extra, 0);
  // In a Mission the certified win is counted in Mission Score, so the same
  // numbers must not be labelled or shown as tokens. `bet` is the stake the
  // round was actually played at — in a Mission that is not the player's own
  // bet setting.
  const inRun = state.mode === 'run';
  const unit = inRun ? 'run points' : 'tokens';
  const asAmount = (tokens) => (inRun ? +(tokens / bet).toFixed(2) : tokens);
  const asText = (tokens) => (inRun ? `+${(tokens / bet).toFixed(2)}x` : `+${fmt(tokens)}`);
  state.featureSkip = false;
  gateSkip = false;
  resetBanner();
  cabinet.classList.add('feature-active');
  document.body.classList.add('feature-room');
  featureStrip.classList.add('hidden');
  vaultDoorSound();
  setMusicMode('surge');
  setFeatureEnergy(0);

  // The gate: a beat of theatre so the bonus round starts somewhere else.
  if (!reduceMotion) {
    gateTitle.textContent = t('feature.gateTitle');
    gateSpins.textContent = t('feature.gateSpins', { count: awarded });
    gateSub.textContent = t('feature.gateSub', { mult: feature.multiplier });
    featureGate.classList.remove('hidden', 'off');
    featureGate.setAttribute('aria-hidden', 'false');
    flashCabinet();
    await waitGate(1500);
    if (gateSkip) {
      featureGate.classList.add('hidden');
    } else {
      featureGate.classList.add('off');
      await sleep(300);
      featureGate.classList.add('hidden');
    }
    featureGate.classList.remove('off');
    featureGate.setAttribute('aria-hidden', 'true');
  }

  featureStrip.classList.remove('hidden');
  featureStrip.classList.add('feature-intro');
  featureLabel.textContent = t('feature.unlocked', { count: awarded });
  featureCount.textContent = `×${feature.multiplier}`;
  featureTotal.textContent = '';
  featureUnlockSound();

  // Give the player time to notice why the feature started and what × means.
  // SKIP remains available during the intro and can jump straight to the total.
  await waitFeaturePause(reduceMotion ? 500 : 1400);
  featureStrip.classList.remove('feature-intro');

  let running = 0;
  for (let i = 0; i < resolved; i++) {
    if (state.featureSkip) break;
    const spin = feature.spins[i];
    const isLast = i === resolved - 1;
    // 12 / 12, then 13 / 18 the moment a retrigger lands.
    featureLabel.textContent = t('feature.label', { n: i + 1, total: totalSoFar(i) });
    featureCount.textContent = `×${feature.multiplier}`;
    featureTotal.textContent = running > 0 ? asText(running) : '';
    // The bed tightens spin by spin, so spin 10 does not sound like spin 1.
    setFeatureEnergy(resolved > 1 ? i / (resolved - 1) : 1);

    resetBanner();
    if (i === 0) say('feature'); else if (Math.random() < 0.3) say('featureSpin', { n: i + 1 });

    await animate({ base: spin }, 650, { show: false, reveal: true });
    running += spin.win;
    featureTotal.textContent = running > 0 ? asText(running) : '';

    if (spin.win > 0) {
      const spinTier = tierFor(spin.win / bet);
      showWin({
        amount: asAmount(spin.win), tier: spinTier, unit,
        quiet: true, sub: t('feature.sub', { n: i + 1, total: totalSoFar(i) }),
      });
      const hold = spinTier === 'legendary' ? 2400
        : spinTier === 'mega' ? 2050
          : spinTier === 'big' ? 1500
            : 1050;
      await waitFeaturePause(reduceMotion ? 220 : hold);
    } else {
      showWin({
        zero: true, tier: 'nice', unit, quiet: true,
        sub: t('feature.sub', { n: i + 1, total: totalSoFar(i) }),
      });
      await waitFeaturePause(reduceMotion ? 180 : 800);
    }

    if (!isLast && state.featureSkip) break;
  }

  running = feature.totalWin;
  resetBanner();
  // Close the room before the summary lands, so the floor bed is already coming
  // back while the total counts up.
  setFeatureEnergy(0);
  setMusicMode('vault');
  featureDoneSound();
  showWin({
    amount: asAmount(running), tier: tierFor(running / bet), unit, quiet: true,
    sub: t('feature.summary', { total: resolved, mult: feature.multiplier })
      + (feature.retriggers
        ? ` · ${t(feature.retriggers === 1 ? 'feature.retriggerOne' : 'feature.retriggerMany', { n: feature.retriggers })}`
        : ''),
  });
  featureLabel.textContent = t('feature.done');
  featureCount.textContent = asText(running);
  featureTotal.textContent = '';
  await sleep(reduceMotion ? 350 : 2000);
  featureStrip.classList.add('hidden');
  cabinet.classList.remove('feature-active');
  document.body.classList.remove('feature-room');
  state.featureSkip = false;
}

// ---------------------------------------------------------------- run helpers

function loadRunBest() {
  try {
    const raw = JSON.parse(localStorage.getItem('slotlab.runBest') ?? 'null');
    if (raw && typeof raw.stage === 'number') return raw;
  } catch { /* corrupt save: fall through */ }
  return { stage: 0, score: 0, won: false };
}

function saveRunBest(best) {
  try { localStorage.setItem('slotlab.runBest', JSON.stringify(best)); } catch { /* ignore */ }
  state.run.best = best;
}

function persistRunSave(save) {
  state.savedRun = save;
  try {
    if (save) localStorage.setItem(RUN_SAVE_KEY, JSON.stringify(save));
    else localStorage.removeItem(RUN_SAVE_KEY);
  } catch { /* the in-memory session can continue even if storage is unavailable */ }
}

function saveCurrentAct() {
  if (!state.run.active || state.busy) return;
  const act = state.run.stageIndex + 1;
  const cost = priceForAct(act);
  if (state.balance < cost) {
    toast(t('run.saveInsufficient', { cost: fmt(cost) }));
    return;
  }
  const checkpoint = createRunSave(state.run);
  if (!checkpoint) {
    toast(t('run.saveMissing'));
    return;
  }
  state.balance -= cost;
  persistBalance();
  persistRunSave(checkpoint);
  renderPanel();
  updateHud();
  openChapter();
  toast(t('run.savedToast', { cost: fmt(cost) }));
}

function discardSavedRun() {
  if (!state.savedRun) return;
  persistRunSave(null);
  renderPanel();
  toast(t('run.saveDiscarded'));
}

function resumeSavedRun() {
  const save = parseRunSave(state.savedRun);
  if (!save) {
    persistRunSave(null);
    toast(t('run.saveMissing'));
    renderPanel();
    return;
  }
  // Consume before making the run playable: reloading cannot replay the same checkpoint.
  persistRunSave(null);
  state.run = { ...save.run, best: state.run.best, eventNoteShown: false };
  state.mode = 'run';
  overlay.classList.add('hidden');
  selectTab('run');
  renderPanel();
  updateHud();
  stopAuto();
  openChapter();
}

/** The notebook: which chapter fragments the player has recovered. */
function loadLog() {
  try {
    const raw = JSON.parse(localStorage.getItem('slotlab.log') ?? '[]');
    if (Array.isArray(raw)) {
      return raw.filter((n) => Number.isInteger(n) && n >= 1 && n <= CHAPTERS.length);
    }
  } catch { /* corrupt save: fall through */ }
  return [];
}

function saveLog(log) {
  state.log = log;
  try { localStorage.setItem('slotlab.log', JSON.stringify(log)); } catch { /* ignore */ }
}

/** Returns true when this act's fragment is new to the notebook. */
function recoverFragment(act) {
  const before = state.log.length;
  const next = addFragment(state.log, act);
  const isNew = next.length > before;
  if (isNew) saveLog(next);
  else state.log = next;
  return isNew;
}

// ---------------------------------------------------------------- goals

function loadProgress() {
  let text = null;
  try { text = localStorage.getItem(PROGRESS_KEY); } catch { /* ignore */ }
  return parseProgress(text, Date.now());
}

function saveProgress() {
  try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(state.progress)); } catch { /* ignore */ }
}

function persistBalance() {
  try { localStorage.setItem('slotlab.balance', String(state.balance)); } catch { /* ignore */ }
}

function activeTab() {
  return document.querySelector('.tabs button.active')?.dataset.tab ?? 'play';
}

function updateGoalsDot() {
  const dot = document.getElementById('goalsDot');
  if (!dot) return;
  dot.classList.toggle('hidden', state.progress.unseen <= 0);
}

/**
 * Feed real outcomes to the goals layer. Only events the maths actually
 * produced are allowed in — no "you almost won" bookkeeping, ever.
 */
function track(events) {
  let done = [];
  for (const [metric, value] of events ?? []) {
    if (!Number.isFinite(value) || value <= 0) continue;
    const res = addEvent(state.progress, metric, value);
    state.progress = res.progress;
    done = done.concat(res.done);
  }

  const ach = checkAchievements(state.progress, { logCount: state.log.length });
  state.progress = ach.progress;
  const unlocked = ach.unlocked;
  if (unlocked.length > 0) state.progress.unseen += unlocked.length;

  const paid = rewardValue(done);
  if (paid > 0) {
    state.balance += paid;
    persistBalance();
  }

  const notes = [];
  if (done.length > 0) {
    notes.push(done.length === 1
      ? t('toast.directiveOne', { name: missionLabel(done[0]).name, paid })
      : t('toast.directiveMany', { n: done.length, paid }));
  }
  if (unlocked.length > 0) {
    const names = unlocked.map((a) => achievementLabel(a).name);
    notes.push(unlocked.length === 1
      ? t('toast.achievementOne', { name: names[0] })
      : t('toast.achievementMany', {
        n: unlocked.length,
        names: `${names.slice(0, 2).join(', ')}${names.length > 2 ? '…' : ''}`,
      }));
  }
  if (notes.length > 0) {
    toast(notes.join(' · '));
    say(done.length > 0 ? 'directive' : 'achievement');
    updateGoalsDot();
  }

  saveProgress();
  if (activeTab() === 'goals') renderPanel();
}

/** Log the visit, pay the streak bonus, and backfill old achievements once. */
function bootProgress() {
  const visit = touchDay(state.progress, Date.now());
  state.progress = visit.progress;
  if (visit.reward > 0) {
    state.balance += visit.reward;
    persistBalance();
    state.progress.unseen += 1;
    if (!visit.first) {
      toast(t('toast.visit', { n: visit.streak, reward: visit.reward }));
      if (visit.streak > 1) say('visit', { n: visit.streak });
    }
  }
  saveProgress();
  updateGoalsDot();
  track([]);
}

/** Only reachable if the app stayed open across midnight. */
function claimVisit() {
  const visit = touchDay(state.progress, Date.now());
  if (visit.reward <= 0) return;
  state.progress = visit.progress;
  state.balance += visit.reward;
  persistBalance();
  toast(t('toast.visit', { n: visit.streak, reward: visit.reward }));
  say('visit', { n: visit.streak });
  saveProgress();
  renderPanel();
}

function refillTokens() {
  state.balance = Math.max(state.balance, 1000);
  persistBalance();
  toast(t('toast.refill'));
  say('refill');
  renderPanel();
}

/** Exact RTP of a build, cached per card list — the panel recomputes on change only. */
const runRtpCache = new Map();
function runStats(build) {
  const key = build.cards.slice().sort().join('|') || 'base';
  if (!runRtpCache.has(key)) {
    const t = runRtp(build);
    runRtpCache.set(key, {
      rtp: t.rtp,
      delta: t.rtp - THEORY.rtp,
      line: t.lineRTP,
      scatter: t.scatterRTP,
      feature: t.featureRTP,
      trigger: t.triggerOneIn,
    });
  }
  return runRtpCache.get(key);
}

const currentStage = () => RUN.stages[state.run.stageIndex] ?? RUN.stages[RUN.stages.length - 1];

// Content translations for data owned by src/run.mjs, progress.mjs and
// story.mjs. English is canonical; Greek is looked up by id or index.
const stageLabel = (i = state.run.stageIndex) => stageName(i, state.lang) ?? (RUN.stages[i]?.name ?? '');
const chapterList = () => chaptersFor(state.lang);
const epilogue = () => epilogueFor(state.lang);
const missionLabel = (def) => missionText(def, state.lang);
const achievementLabel = (ach) => achievementText(ach, state.lang);
const cardLabel = (card) => cardText(card, state.lang);
const tagText = (tag) => tagLabel(tag, state.lang) ?? TAG_LABELS[tag];

function stageSpins(build) {
  return currentStage().spins + (build.extraSpins ?? 0);
}

function tagChips(build) {
  const tags = Object.keys(build.tags).filter((t) => build.tags[t] > 0);
  if (tags.length === 0) return `<span class="dim">${t('run.noArchetype')}</span>`;
  return tags
    .sort((a, b) => build.tags[b] - build.tags[a])
    .map((tag) => {
      const count = build.tags[tag];
      // CORE cards are utility: they do not spark yield, so do not claim they do.
      const note = (SPARK[tag] ?? 0) > 0
        ? t('run.yieldChip', { mult: focusMultiplier(1 + count) })
        : t('run.utility');
      return `<span class="chip tag-${tag}">${tagText(tag)} ×${count}<i>${note}</i></span>`;
    })
    .join('');
}

function cardList(build) {
  const ids = [...new Set(build.cards)];
  if (ids.length === 0) return `<span class="dim">${t('run.noneYet')}</span>`;
  return ids
    .map((id) => {
      const card = CARD_BY_ID[id];
      const n = cardStacks(build, id);
      return `<span class="pill">${cardLabel(card).name}${n > 1 ? ` ×${n}` : ''}</span>`;
    })
    .join('');
}

// ---------------------------------------------------------------- spins

/**
 * On a phone the player can be scrolled away from the machine (reading the
 * Mission panel, for example) when they press SPIN. Pull the cabinet back into
 * view first, but only when most of it is hidden, so reading is not fought.
 */
function keepCabinetInView() {
  const box = cabinet.getBoundingClientRect();
  const viewport = window.innerHeight || document.documentElement.clientHeight || 0;
  const visible = Math.max(0, Math.min(box.bottom, viewport) - Math.max(box.top, 0));
  if (box.height > 0 && visible >= box.height * 0.6) return;
  cabinet.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
}

async function playRound() {
  if (state.busy) return;
  keepCabinetInView();

  if (state.mode === 'run') {
    if (state.run.draft || state.run.over || state.run.spinsLeft <= 0) return;

    state.busy = true;
    setBusy(true);
    spinKick();

    const stage = currentStage();
    const build = state.run.build;
    const runSeed = state.run.seed;
    const stageIndex = state.run.stageIndex;
    const spinNonce = state.run.nonce;
    const missionEvent = missionEventForSpin(runSeed, stageIndex, spinNonce);
    state.run.spinsLeft -= 1;
    resetBanner();

    saidThisSpin = false;
    presentMissionEvent(missionEvent);
    if (missionEvent.multiplier > 1) {
      say('vaultEvent', { mult: missionEvent.multiplier });
      faceMood('strike', 1100);
    }
    // A stir gets a longer beat than a sleeping spin, and any tap cuts it short.
    await eventBeat(missionEvent.multiplier > 1 ? 640 : 240);

    // The slot and event streams are separate. The event only scales Mission
    // Score; it cannot change the underlying reel outcome or token payout.
    const round = game.play(
      rngForSpin(runSeed, 'run', `${stageIndex}:${spinNonce}`),
      // Mission opts out of the Vault Multiplier: its difficulty is calibrated
      // against the unmultiplied maths, and it has its own Vault Events.
      { ...build.mods, vaultMultiplier: false },
      BET,
    );
    state.run.nonce += 1;

    if (round.feature) say('feature');
    const states = await animate(round, reduceMotion ? 340 : 840);
    // Sparks belong to the reels that just landed, so they use the states the
    // animation actually built — not the module-level ones from first paint.
    const parts = scoreBreakdown(round, build);
    sparkReels(parts.cells, states);
    if (round.feature) await animateFeature(round.feature, round.bet);

    // A round that was in flight when the run was replaced (new run, abandon)
    // must not be credited to the new run.
    if (!state.run.active || state.run.seed !== runSeed || state.run.stageIndex !== stageIndex) {
      state.busy = false;
      setBusy(false);
      return;
    }

    const points = applyMissionEvent(parts.total, missionEvent);
    state.run.score += points;
    state.run.totalScore += points;

    const runEvents = [['spins', 1]];
    if (round.feature) runEvents.push(['features', 1]);
    if (round.base.scatterCount > 0) runEvents.push(['maxScatters', round.base.scatterCount]);
    // Only a real line or scatter win counts. Yield is steady, not a win.
    if (parts.hasLineWin) runEvents.push(['wins', 1]);
    track(runEvents);

    trackDrought(round.totalWin);

    const tier = showScore({ ...parts, points, multiplier: missionEvent.multiplier });
    let bigWinPause = 0;
    if (parts.hasLineWin && (tier === 'mega' || tier === 'legendary')) {
      say('bigWin');
      bigWinPause = reduceMotion ? 180 : 1400;
    }

    maybeSay(parts.hasLineWin ? 'runHit' : 'dry', 0.35);
    if (bigWinPause) await sleep(bigWinPause);

    if (state.run.score >= stage.target) {
      clearStage();
    } else if (state.run.spinsLeft <= 0) {
      if (build.shields > 0) {
        const next = cloneBuild(build);
        next.shields -= 1;
        state.run.build = next;
        const refill = Math.max(3, Math.ceil(stage.spins / 2));
        state.run.spinsLeft = refill;
        toast(t('toast.secondWind', { n: refill }));
        renderPanel();
      } else {
        endRun(false);
      }
    }

    updateHud();
    if (!state.run.over && !state.run.draft) renderPanel();

    state.busy = false;
    setBusy(false);
    return;
  }

  if (state.balance < state.bet) {
    toast(t('toast.outOfTokens'));
    return;
  }

  state.busy = true;
  setBusy(true);
  spinKick();
  tutorialBeforeSpin();

  saidThisSpin = false;

  state.balance -= state.bet;
  state.spins += 1;
  state.wagered += state.bet;
  state.sessionSpins += 1;
  state.sessionWagered += state.bet;
  resetBanner();

  state.nonce += 1;
  if (!state.firstSpinDone) {
    state.firstSpinDone = true;
    say('firstSpin');
  }

  const round = game.play(rngForSpin(state.fair.serverSeed, state.fair.clientSeed, String(state.nonce)), modsForRound(), state.bet);
  if (round.feature) say('feature');
  await animate(round);
  if (round.feature) await animateFeature(round.feature, round.bet);

  const totalWin = round.totalWin;

  // The Vault Multiplier is drawn at the end of the round, so it is stamped
  // after the reels (and after the feature) but before the win is announced.
  // A multiplier on a losing round did nothing, so it is not shown.
  const vaultMult = round.multiplier > 1 && round.rawWin > 0 ? round.multiplier : 1;
  if (vaultMult > 1) {
    stampMultiplier(vaultMult);
    vaultMultiplierSound(vaultMult);
    say('multiplier', { mult: vaultMult });
    duckMusic(vaultMult >= 5 ? 0.28 : 0.4, 700);
    await sleep(reduceMotion ? 160 : 780);
  }

  state.balance += totalWin;
  state.won += totalWin;
  state.sessionWon += totalWin;
  state.biggest = Math.max(state.biggest, totalWin);
  trackDrought(totalWin);

  // Goals listen to what the maths actually did.
  const events = [['spins', 1]];
  if (totalWin > 0) {
    state.winStreak += 1;
    events.push(['wins', 1], ['bestStreak', state.winStreak], ['tokensWon', totalWin]);
  } else {
    state.winStreak = 0;
  }
  const betMult = totalWin / state.bet;
  if (betMult >= 5) events.push(['bigWins', 1]);
  if (betMult >= 20) events.push(['megaWins', 1]);
  if (betMult >= 100) events.push(['legendaryWins', 1]);
  if (round.feature) events.push(['features', 1]);
  if (round.base.scatterCount > 0) events.push(['maxScatters', round.base.scatterCount]);
  track(events);

  // Persist the spin's balance and any directive payout together, so a reload
  // never rewinds tokens to the last time the balance happened to be written.
  persistBalance();

  if (totalWin > 0) {
    const tier = tierFor(totalWin / state.bet);
    const sub = vaultMult > 1
      ? t('win.eventTimes', { base: fmt(round.rawWin), mult: vaultMult })
      : '';
    showWin({ amount: totalWin, tier, unit: 'tokens', sub });
    if (tier === 'mega' || tier === 'legendary') say('bigWin');
    if (state.autoRunning && tier !== 'nice') {
      const hold = tier === 'legendary' ? 2300 : tier === 'mega' ? 1850 : 1250;
      await sleep(reduceMotion ? 180 : hold);
    }
  }

  // One short quip per spin at most. Streak and tiny-win reactions are
  // state-aware, but the voice never blocks the controls or changes the maths.
  const winContext = totalWin <= 0
    ? 'dry'
    : betMult < 1
      ? 'tinyWin'
      : state.winStreak >= 3
        ? 'winningStreak'
        : 'win';
  maybeSay(winContext, .55);

  state.busy = false;
  setBusy(false);
  tutorialAfterSpin(totalWin > 0);
}

// ---------------------------------------------------------------- buy bonus

/**
 * The confirmation sheet.
 *
 * A bonus buy is the one moment where a slot asks for a large sum in a single
 * tap, so it gets the opposite treatment: the price, what is inside the round
 * and its average return are all on screen before anything is charged.
 */
function openBuyBonus() {
  if (state.busy || state.mode === 'run') return;
  // A purchase is a decision, not a continuation. Auto must not keep spending
  // behind the sheet while the player is reading the price.
  if (state.autoRunning) stopAuto();
  const price = buyPrice(state.bet);
  const expected = Math.round(price * THEORY.buyBonus.rtp);
  const short = state.balance < price;
  modal.innerHTML = `
    <h3>${t('buy.title')}</h3>
    <div class="buy-sheet">
      <div class="buy-row"><span>${t('buy.price')}</span><b>${fmt(price)} ${t('win.unit.tokens')}</b></div>
      <div class="buy-row"><span>${t('buy.round')}</span><b>${t('buy.roundValue', {
        count: FREE_SPINS.count, mult: FREE_SPINS.multiplier,
      })}</b></div>
      <div class="buy-row"><span>${t('buy.average')}</span><b>${fmt(expected)} ${t('win.unit.tokens')}</b></div>
      <p class="buy-note">${t('buy.note', { rtp: (THEORY.buyBonus.rtp * 100).toFixed(2) })}</p>
      ${short ? `<p class="buy-short">${t('buy.insufficient', {
        price: fmt(price), balance: fmt(Math.floor(state.balance)),
      })}</p>` : ''}
    </div>
    <div class="draft-foot">
      <button class="btn-primary" id="buyConfirm" ${short ? 'disabled' : ''}>${t('buy.confirm', { price: fmt(price) })}</button>
      <button class="btn-ghost2" id="buyCancel">${t('buy.cancel')}</button>
    </div>`;
  document.getElementById('buyCancel').addEventListener('click', () => {
    overlay.classList.add('hidden');
    updateControls();
  });
  document.getElementById('buyConfirm').addEventListener('click', () => {
    overlay.classList.add('hidden');
    updateControls();
    void buyFeatureRound();
  });
  overlay.classList.remove('hidden');
  updateControls();
}

/**
 * Charge for the round, then play it through the same room a triggered feature
 * uses. Nothing is re-rolled or upgraded: `game.buyFeature` resolves the round
 * with the feature's own code and reports its price, which is why the sheet can
 * promise a number the maths actually honours.
 */
async function buyFeatureRound() {
  if (state.busy || state.mode === 'run') return;
  const price = buyPrice(state.bet);
  if (state.balance < price) {
    toast(t('buy.insufficient', {
      price: fmt(price), balance: fmt(Math.floor(state.balance)),
    }));
    return;
  }

  keepCabinetInView();
  state.busy = true;
  setBusy(true);
  resetBanner();
  saidThisSpin = false;

  // Charge first, credit after, so the balance on screen is never wrong by the
  // price of the round being played.
  state.balance -= price;
  state.wagered += price;
  state.sessionWagered += price;

  state.nonce += 1;
  const round = game.buyFeature(
    rngForSpin(state.fair.serverSeed, state.fair.clientSeed, String(state.nonce)),
    modsForRound(),
    state.bet,
  );
  persistBalance();
  updateHud();

  say('feature');
  await sleep(reduceMotion ? 140 : 480);
  await animateFeature(round.feature, round.bet);

  const win = round.totalWin;
  state.balance += win;
  state.won += win;
  state.sessionWon += win;
  state.biggest = Math.max(state.biggest, win);
  trackDrought(win);

  // A bought round counts as a win and as tokens won, but not as a spin and not
  // as "landing a feature": the reels did not do either, and a goal that can be
  // bought would just be a price list.
  const events = [];
  if (win > 0) {
    state.winStreak += 1;
    events.push(['wins', 1], ['bestStreak', state.winStreak], ['tokensWon', win]);
  } else {
    state.winStreak = 0;
  }
  const betMult = win / state.bet;
  if (betMult >= 5) events.push(['bigWins', 1]);
  if (betMult >= 20) events.push(['megaWins', 1]);
  if (betMult >= 100) events.push(['legendaryWins', 1]);
  if (events.length) track(events);

  persistBalance();
  updateHud();

  // The net line is the honest summary: what it cost, what came back.
  const net = win - price;
  toast(t('buy.result', {
    price: fmt(price),
    win: fmt(win),
    net: `${net < 0 ? '−' : '+'}${fmt(Math.abs(net))}`,
  }));

  state.busy = false;
  setBusy(false);
}

/** A cold machine counts your misses out loud, but only every so often. */
function trackDrought(totalWin) {
  if (totalWin > 0) {
    state.dryStreak = 0;
    return;
  }
  state.dryStreak += 1;
  if (state.dryStreak >= 6) {
    state.dryStreak = 0;
    say('losingStreak');
  }
}

function modsForRound() {
  // The run branch resolves its own modifiers; base play is always the
  // certified machine.
  return {};
}

// ---------------------------------------------------------------- auto

/**
 * Start (or restart) an auto-spin run. `count` spins; `0` means "until I stop".
 * The player chooses the count — the old version hard-coded 10, which answered
 * "i should have the freedom to choose" with a no.
 */
function startAuto(count = 10) {
  if (state.autoRunning) { stopAuto(); return; }
  const inMission = state.mode === 'run';
  if (state.busy || !overlay.classList.contains('hidden')) {
    toast(t('toast.autoWait'));
    return;
  }
  if (inMission && (!state.run.active || state.run.over || state.run.draft)) return;
  if (!inMission && state.balance < state.bet) {
    toast(t('toast.outOfTokens'));
    return;
  }
  skipTutorial();
  state.autoRunning = true;
  state.autoUnlimited = count <= 0;
  state.autoLeft = state.autoUnlimited ? 0 : Math.max(1, Math.floor(count));

  const startSpins = state.sessionSpins;
  const startBalance = state.balance;
  let autoSpins = 0;

  const tick = async () => {
    if (!state.autoRunning) return;
    const missionSpin = state.mode === 'run';
    if (!missionSpin && state.balance < state.bet) { stopAuto(); toast(t('toast.autoStopOut')); return; }
    const nonceBefore = missionSpin ? state.run.nonce : state.sessionSpins;
    await playRound();
    const nonceAfter = missionSpin ? state.run.nonce : state.sessionSpins;
    autoSpins += Math.max(0, nonceAfter - nonceBefore);
    if (!state.autoRunning) return;
    if (missionSpin && state.run.draft) {
      stopAuto();
      toast(t('toast.autoActStop'));
      return;
    }
    if (state.autoUnlimited) {
      state.autoTimer = setTimeout(tick, 450);
      return;
    }
    state.autoLeft -= 1;
    updateControls();
    if (state.autoLeft <= 0) {
      const net = state.balance - startBalance;
      stopAuto();
      if (missionSpin) {
        toast(t('toast.autoMissionDone', { spins: autoSpins }));
      } else {
        const spins = state.sessionSpins - startSpins;
        const sign = net >= 0 ? '+' : '−';
        toast(t('toast.autoDone', { spins, sign, net: fmt(Math.abs(net)) }));
      }
      return;
    }
    // A Mission result carries a whole line of arithmetic; give it time to be
    // read before the next spin replaces it with the next Vault Event.
    state.autoTimer = setTimeout(tick, state.mode === 'run' ? 1500 : 450);
  };
  state.autoTimer = setTimeout(tick, 60);
  updateControls();
}

// ---------------------------------------------------------------- panels

/**
 * Four tabs: Play, Run, Goals, How it works. "How it works" owns the paytable,
 * the odds (formerly the Lab) and the fairness proof, so the front door is one
 * machine and three secondary areas instead of five mixed ones.
 */
function renderPanel() {
  const tab = activeTab();
  if (tab === 'play') renderPlay();
  else if (tab === 'run') renderRun();
  else if (tab === 'goals') renderGoals();
  else renderInfo();
}

function renderPlay() {
  const rtp = state.sessionWagered > 0 ? state.sessionWon / state.sessionWagered : 0;
  panel.innerHTML = `
    <h3>${t('play.title')}</h3>
    <div class="dim">${t('play.intro', { bet: fmt(state.bet) })}</div>
    <div class="lab-stats">
      <div class="lab-stat"><div class="v" id="stSpins">${fmt(state.sessionSpins)}</div><div class="k">${t('play.spins')}</div></div>
      <div class="lab-stat"><div class="v" id="stReturn">${(rtp * 100).toFixed(2)}%</div><div class="k">${t('play.return')}</div></div>
      <div class="lab-stat"><div class="v" id="stBiggest">${fmt(Math.max(0, state.biggest))}</div><div class="k">${t('play.biggest')}</div></div>
      <div class="lab-stat"><div class="v" id="stBalance">${fmt(Math.floor(state.balance))}</div><div class="k">${t('play.balance')}</div></div>
    </div>
    <div class="dim">${t('play.info')}</div>
    <div class="run-actions">
      <button class="btn-ghost2" data-help>${t('play.helpBtn')}</button>
    </div>`;
}

function renderInfo() {
  const seg = state.infoTab;
  panel.innerHTML = `
    <div class="seg" role="tablist">
      ${['pay', 'odds', 'fair'].map((key) => `
        <button role="tab" data-info="${key}" aria-selected="${seg === key}" class="${seg === key ? 'active' : ''}">${t(`info.${key}`)}</button>`).join('')}
    </div>
    <div id="infoBody"></div>`;
  const body = document.getElementById('infoBody');
  if (seg === 'odds') renderLab(body);
  else if (seg === 'fair') renderFair(body);
  else renderPaytable(body);
  for (const btn of panel.querySelectorAll('[data-info]')) {
    btn.addEventListener('click', () => {
      state.infoTab = btn.dataset.info;
      renderInfo();
    });
  }
}

function renderPaytable(target = panel) {
  const rows = [];
  for (const s of ['WILD', 'SEVEN', 'CROWN', 'GEM', 'A', 'K', 'Q', 'J', '10']) {
    rows.push(`<tr><td>${s}</td><td>${PAYTABLE[s][5]}</td><td>${PAYTABLE[s][4]}</td><td>${PAYTABLE[s][3]}</td></tr>`);
  }
  target.innerHTML = `
    <div style="overflow-x:auto"><table class="paytable">
      <thead><tr><th>${t('pay.symbol')}</th><th>${t('pay.five')}</th><th>${t('pay.four')}</th><th>${t('pay.three')}</th></tr></thead>
      <tbody>${rows.join('')}</tbody>
    </table></div>
    <div class="dim" style="margin-top:8px">${t('pay.perLine')}</div>
    <div class="dim" style="margin-top:8px">
      ${t('pay.scatter', {
        a: SCATTER_PAYS[3], b: SCATTER_PAYS[4], c: SCATTER_PAYS[5],
        count: FREE_SPINS.count, retrigger: FREE_SPINS.retrigger, mult: FREE_SPINS.multiplier,
      })}
    </div>`;
}

function renderLab(target = panel) {
  const rtp = state.sessionWagered > 0 ? state.sessionWon / state.sessionWagered : 0;
  target.innerHTML = `
    <div class="lab-stats">
      <div class="lab-stat"><div class="v">${(THEORY.rtp * 100).toFixed(2)}%</div><div class="k">${t('lab.theoretical')}</div></div>
      <div class="lab-stat"><div class="v" id="stLabSession">${(rtp * 100).toFixed(2)}%</div><div class="k">${t('lab.session')}</div></div>
      <div class="lab-stat"><div class="v" id="stLabSpins">${state.sessionSpins}</div><div class="k">${t('lab.spins')}</div></div>
      <div class="lab-stat"><div class="v" id="stLabBiggest">${fmt(Math.max(0, state.biggest))}</div><div class="k">${t('play.biggest')}</div></div>
    </div>
    <div class="lab-rtp-explain">${t('lab.rtpExplain', { rtp: (THEORY.rtp * 100).toFixed(2) })}</div>
    <div class="dim">
      ${t('lab.body', {
        rtp: (THEORY.rtp * 100).toFixed(2),
        hit: (THEORY.perLineHitFrequency * 100).toFixed(2),
        trigger: THEORY.triggerOneIn.toFixed(0),
        max: THEORY.maxWinMultipleOfBet.toFixed(0),
        share: (THEORY.freeSpinContributionShare * 100).toFixed(0),
      })}
    </div>
    ${state.balance < state.bet ? `<div class="run-actions"><button class="btn-primary" id="refillBtn">${t('lab.refill')}</button></div>` : ''}`;
}

function stageTrack() {
  return `<div class="stage-track" aria-label="${t('run.title')}">${RUN.stages.map((s, i) => {
    const cls = i < state.run.stageIndex ? 'done' : i === state.run.stageIndex && state.run.active ? 'now' : '';
    return `<div class="stage-dot ${cls}">
      <span>${t('run.stageNumber', { n: i + 1 })}</span>
      <small>${stageLabel(i)}</small>
      <b>${s.target}x</b>
      <em>${t('run.stageReward', { reward: fmt(s.reward) })}</em>
    </div>`;
  }).join('')}</div>`;
}

function renderRun() {
  if (state.run.active) return renderRunActive();
  if (state.run.over) return renderRunOver();
  return renderRunIdle();
}

function savedRunCard() {
  const save = parseRunSave(state.savedRun);
  if (!save) return '';
  const act = save.run.stageIndex + 1;
  const time = new Date(save.savedAt).toLocaleTimeString(state.lang, { hour: 'numeric', minute: '2-digit' });
  return `<div class="saved-mission">
    <div class="saved-mission-copy">
      <b>${t('run.resume', { act })}</b>
      <span>${t('run.savedAt', { time })}</span>
      <small>${t('run.saveResumeNote')}</small>
    </div>
    <div class="saved-mission-actions">
      <button class="btn-primary" id="resumeRunBtn">${t('run.resumeAction')}</button>
      <button class="btn-ghost2" id="discardSaveBtn">${t('run.discardSave')}</button>
    </div>
  </div>`;
}

function renderRunIdle() {
  const best = state.run.best;
  const bestLine = best.stage > 0
    ? `<div class="best">${t('run.best')} <b>${best.won
        ? t('run.bestWon')
        : t(best.stage === 1 ? 'run.bestActsOne' : 'run.bestActsMany', { n: best.stage })}</b> · ${best.score.toFixed(0)} ${t('run.pts')}</div>`
    : '';
  const chapters = chapterList();
  panel.innerHTML = `
    <div class="mission-heading">
      <span>UNIT 7</span>
      <h3>${t('run.title')}</h3>
    </div>
    <div class="mission-job"><b>${t('run.jobTag')}</b> <span>${t('run.intro')}</span></div>
    <div class="mission-lead">${t('run.why')}</div>
    ${stageTrack()}
    ${bestLine}
    ${savedRunCard()}
    <div class="run-actions">
      <button class="btn-primary" id="startRunBtn">${t('run.start')}</button>
    </div>
    <details class="mission-details">
      <summary>${t('run.rulesSummary')}</summary>
      <p>${t('run.rules')}</p>
    </details>
    <details class="mission-details story-details">
      <summary>${t('run.storySummary', { got: state.log.length, total: chapters.length })}</summary>
      ${notebookHtml()}
    </details>`;
}

/**
 * The Mission panel is the machine's workshop, not a second scoreboard. The
 * status band above the cabinet already carries the act, target, score and
 * spins, so nothing here repeats it except the one number the band leaves out:
 * the token reward for clearing the act. Everything else is what you own, and
 * the details you deliberately open.
 */
function renderRunActive() {
  const build = state.run.build;
  const stats = runStats(build);
  const yieldPer = yieldPerSpin(build);
  const delta = stats.delta * 100;

  panel.innerHTML = `
    <div class="act-goal">${t('run.actGoal', { target: `<b>${currentStage().target}x</b>`, reward: `<b>${fmt(currentStage().reward)}</b>` })}</div>
    <div class="machine-head">
      <h4>${t('run.yourMachine')}</h4>
      <span class="machine-yield">${t('run.yieldShort', { n: yieldPer.toFixed(2) })}</span>
    </div>
    <div class="chips">${tagChips(build)}</div>
    ${build.cards.length ? `<div class="pills">${cardList(build)}</div>` : ''}
    <details class="mission-details">
      <summary>${t('run.routeSummary')}</summary>
      ${stageTrack()}
    </details>
    <details class="mission-details">
      <summary>${t('run.machineDetails')}</summary>
      <div class="odds">
        <div class="odds-row"><span>${t('run.rtpExact')}</span><b>${(stats.rtp * 100).toFixed(2)}%</b></div>
        <div class="odds-row"><span>${t('run.vsCert')}</span><b class="${delta >= 0 ? 'up' : 'down'}">${delta >= 0 ? '+' : ''}${delta.toFixed(2)} ${t('run.pts')}</b></div>
        <div class="odds-row"><span>${t('run.trigger')}</span><b>${t('run.oneIn', { n: stats.trigger.toFixed(0) })}</b></div>
      </div>
      <div class="rtp-plain">${t('run.rtpPlain')}</div>
      <div class="dim">${t('run.seed')} <code>${state.run.seed}</code></div>
    </details>
    <details class="mission-details">
      <summary>${t('run.scoreSummary')}</summary>
      <p>${t('run.scoreNote')}</p>
      <div class="dim">${t('run.eventOdds', {
        any: pct(MISSION_EVENT_ODDS.any),
        two: pct(MISSION_EVENT_ODDS.surge),
        three: pct(MISSION_EVENT_ODDS.flare),
        oneIn: Math.round(1 / MISSION_EVENT_ODDS.any),
      })}</div>
    </details>
    <div class="run-actions">
      <button class="btn-ghost2" id="abandonRunBtn">${t('run.abandon')}</button>
    </div>`;
}

function renderRunOver() {
  const run = state.run;
  const cleared = run.won ? RUN.stages.length : run.stageIndex;
  const build = run.build;
  const stats = runStats(build);
  const title = t(run.abandoned ? 'run.abandoned' : run.won ? 'run.complete' : 'run.over');
  const ep = epilogue();
  const epText = run.abandoned ? ep.abandon : run.won ? ep.win : ep.lose;
  panel.innerHTML = `
    <h3>${title}</h3>
    <div class="result ${run.won ? 'win' : 'lose'}">
      <div class="result-big">${run.abandoned
        ? t('run.stepped')
        : run.won
          ? t('run.allFour')
          : t('run.act', { n: run.stageIndex + 1, stage: stageLabel() })}</div>
      <div class="result-sub">${t('run.actsCleared', {
        cleared, total: RUN.stages.length, points: run.totalScore.toFixed(0),
      })}</div>
    </div>
    ${run.newBest ? `<div class="best new">${t('run.newBest')}</div>` : ''}
    <div class="odds">
      <div class="odds-row"><span>${t('run.finalRtp')}</span><b>${(stats.rtp * 100).toFixed(2)}%</b></div>
      <div class="odds-row"><span>${t('run.yield')}</span><b>${yieldPerSpin(build).toFixed(2)} ${t('run.pts')}</b></div>
      <div class="odds-row"><span>${t('run.bestSoFar')}</span><b>${t(run.best.stage === 1 ? 'run.bestActsOne' : 'run.bestActsMany', { n: run.best.stage })}</b></div>
      <div class="odds-row"><span>${t('run.fragments')}</span><b>${state.log.length} / ${chapterList().length}</b></div>
    </div>
    <div class="fragment">
      <div class="fragment-tag">${epText.title}</div>
      <p>${epText.text}</p>
    </div>
    ${notebookHtml()}
    <h4>${t('run.finalMachine')}</h4>
    <div class="chips">${tagChips(build)}</div>
    <div class="pills">${cardList(build)}</div>
    <div class="run-actions">
      <button class="btn-primary" id="startRunBtn">${t('run.again')}</button>
    </div>`;
}

function statCell(label, value) {
  return `<div class="stat"><b>${value}</b><span>${label}</span></div>`;
}

/**
 * The Goals screen. Everything here is measured from real events; nothing is
 * a countdown, a timer or a "hurry". Directives never expire, and the streak
 * explains plainly that missing a day only restarts it.
 */
function renderGoals() {
  const p = state.progress;
  // Looking at the screen is the acknowledgement, so the dot clears itself.
  if (p.unseen > 0) {
    p.unseen = 0;
    saveProgress();
    updateGoalsDot();
  }
  const d = p.daily;
  const stats = p.stats;
  const today = dayKey(Date.now());
  const loggedToday = d.last === today;

  const missions = p.missions.map((slot) => {
    const def = missionById(slot.id);
    if (!def) return '';
    const shown = Math.min(slot.progress, def.target);
    const pct = Math.min(100, (shown / def.target) * 100);
    const text = missionLabel(def);
    return `
      <div class="mission">
        <div class="mission-top">
          <span class="mission-name">${text.name}</span>
          <span class="mission-reward">+${fmt(def.reward)}</span>
        </div>
        <div class="mission-desc">${text.desc}</div>
        <div class="mission-bar"><i style="width:${pct.toFixed(0)}%"></i></div>
        <div class="mission-prog">${fmt(Math.floor(shown))} / ${fmt(def.target)}</div>
      </div>`;
  }).join('');

  const missionsDone = p.missions.filter((slot) => {
    const def = missionById(slot.id);
    return def && slot.progress >= def.target;
  }).length;

  const recent = p.completions.slice(-3).reverse()
    .map((id) => {
      const def = missionById(id);
      return def ? missionLabel(def).name : null;
    })
    .filter(Boolean);

  const badges = ACHIEVEMENTS.map((a) => {
    const on = p.achievements.includes(a.id);
    const text = achievementLabel(a);
    return `<div class="ach ${on ? 'on' : ''}">
      <span class="ach-icon" aria-hidden="true">${on ? '✦' : '◌'}</span>
      <span class="ach-body"><b>${text.name}</b><em>${text.hint}</em></span>
    </div>`;
  }).join('');

  const shopCards = Object.keys(EYE_COLORS).map((id) => {
    const def = EYE_COLORS[id];
    const owned = state.shop.owned.includes(id);
    const equipped = state.shop.equipped === id;
    const action = equipped
      ? ''
      : owned
        ? `<button class="shop-act" data-shop-equip="${id}">${t('shop.equip')}</button>`
        : `<button class="shop-act buy" data-shop-buy="${id}"${state.balance < def.price ? ' disabled' : ''}>${t('shop.buy', { price: fmt(def.price) })}</button>`;
    return `<div class="shop-item${equipped ? ' equipped' : owned ? ' owned' : ''}">
      <span class="shop-swatch" style="background:${def.fill}" aria-hidden="true"></span>
      <span class="shop-body"><b>${t(def.i18n)}</b><em>${equipped ? t('shop.equipped') : owned ? t('shop.owned') : t('shop.locked')}</em></span>
      ${action}
    </div>`;
  }).join('');

  // The honest answer to "what is a token worth": the balance in spins, at the
  // bottom and top of the bet ladder. No euro figure, because there is no money.
  // Rungs the balance cannot afford are left out rather than shown as 0.
  const bal = Math.max(0, Math.floor(state.balance));
  const lowBet = BET_PRESETS[0] ?? DEFAULT_BET;
  const highBet = BET_PRESETS[BET_PRESETS.length - 1] ?? lowBet;
  const rungs = [lowBet, highBet].filter((bet, i, all) => all.indexOf(bet) === i && bal >= bet);
  const valueRows = rungs.length
    ? rungs.map((bet) => `<span>${t('goals.valueSpins', { n: fmt(Math.floor(bal / bet)), bet: fmt(bet) })}</span>`).join('')
    : `<span>${t('lab.refill')}</span>`;
  const valueCard = `<div class="value-strip">
    <div class="value-head">${t('goals.valueTitle')}</div>
    <div class="value-rows">${valueRows}</div>
    <div class="dim">${t('goals.valueNote')}</div>
  </div>`;

  panel.innerHTML = `
    <h3>${t('goals.title')}</h3>
    <div class="daily">
      <div class="daily-num"><b>${d.streak}</b><span>${t(d.streak === 1 ? 'goals.daysOne' : 'goals.daysMany')}</span></div>
      <div class="daily-note">
        ${loggedToday
          ? `<div>${t('goals.logged', { n: fmt(visitReward(d.streak)) })}</div>`
          : `<div>${t('goals.notLogged')}</div>`}
        <div class="dim">${t(d.days === 1 ? 'goals.bestOne' : 'goals.bestMany', { best: d.best, days: d.days })}</div>
        ${loggedToday ? '' : `<button class="btn-ghost2" id="visitBtn">${t('goals.logVisit')}</button>`}
      </div>
    </div>
    ${valueCard}
    <details class="mission-details goals-group" open>
      <summary>${t('goals.missions')}<em>${missionsDone} / ${p.missions.length}</em></summary>
      <div class="dim">${t('goals.missionsNote')}</div>
      <div class="missions">${missions}</div>
      ${recent.length ? `<div class="dim">${t('goals.completed')} ${recent.join(' · ')}</div>` : ''}
    </details>
    <details class="mission-details goals-group">
      <summary>${t('shop.title')}</summary>
      <div class="dim">${t('shop.lede')}</div>
      <div class="shop-grid">${shopCards}</div>
    </details>
    <details class="mission-details goals-group">
      <summary>${t('goals.achievements', { n: unlockedCount(p), total: ACHIEVEMENTS.length })}</summary>
      <div class="ach-grid">${badges}</div>
    </details>
    <details class="mission-details goals-group">
      <summary>${t('goals.lifetime')}</summary>
      <div class="stat-grid">
        ${statCell(t('goals.stat.spins'), fmt(stats.spins))}
        ${statCell(t('goals.stat.wins'), fmt(stats.wins))}
        ${statCell(t('goals.stat.streak'), fmt(stats.bestStreak))}
        ${statCell(t('goals.stat.features'), fmt(stats.features))}
        ${statCell(t('goals.stat.tokens'), fmt(stats.tokensWon))}
        ${statCell(t('goals.stat.acts'), fmt(stats.actsCleared))}
        ${statCell(t('goals.stat.runs'), `${fmt(stats.runsWon)} / ${fmt(stats.runsFinished)}`)}
        ${statCell(t('goals.stat.missions'), fmt(stats.missionsDone))}
      </div>
    </details>
    <div class="dim">${t('goals.footer')}</div>`;
}

// ---------------------------------------------------------------- shop

/**
 * Cosmetics are paid from the same token balance as a spin, and the shop and
 * the balance are saved together. Nothing here can reach the maths: the stock
 * is an eye colour.
 */
function shopBuy(id) {
  const result = buyItem(state.shop, id, state.balance);
  if (!result.ok) {
    if (result.reason === 'funds') toast(t('shop.noFunds'));
    return;
  }
  state.shop = result.shop;
  state.balance = result.balance;
  persistShop();
  persistBalance();
  renderUnitFace();
  updateHud();
  upgradeSound('core');
  toast(t('shop.bought', { name: t(EYE_COLORS[id].i18n) }));
  renderGoals();
}

function shopEquip(id) {
  const next = equipItem(state.shop, id);
  if (next === state.shop) return;
  state.shop = next;
  persistShop();
  renderUnitFace();
  upgradeSound('core');
  renderGoals();
}

function renderFair(target = panel) {
  const c = state.fair;
  target.innerHTML = `
    <div>${t('fair.serverCommit')} <code>${sha256Hex(c.serverSeed).slice(0, 20)}…</code></div>
    <div>${t('fair.clientSeed')} <code>${c.clientSeed}</code></div>
    <div>${t('fair.serverSeed')} <code>${c.serverSeed}</code></div>
    <div class="dim">${t('fair.note')}</div>
    <div class="dim">${t('fair.tokenNote')}</div>
    <button class="btn-ghost2" id="fairRotate" style="margin-top:10px">${t('fair.rotate')}</button>`;
  document.getElementById('fairRotate').onclick = () => {
    state.fair.serverSeed = randomSeedHex(32);
    state.fair.clientSeed = randomSeedHex(8);
    state.fair.nonce = 0;
    renderFair(target);
  };
}

// ---------------------------------------------------------------- misc

function fmt(n) { return Number(n).toLocaleString('en-US'); }

/** A probability as a percentage without trailing zeros: 0.042 -> "4.2". */
const pct = (v) => String(Number((v * 100).toFixed(2)));

function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(toastEl._t); toastEl._t = setTimeout(() => toastEl.classList.remove('show'), 2200); }

// ---------------------------------------------------------------- run flow

/** Full fragment, shown on the next chapter card where there is room to read it. */
function fragmentHtml(act) {
  const ch = chapterList()[act - 1];
  if (!ch) return '';
  return `
    <div class="fragment">
      <div class="fragment-tag">${t('chapter.logRecovered')}</div>
      <b>${ch.recovered.title}</b>
      <p>${ch.recovered.text}</p>
    </div>`;
}

/** Compact acknowledgement in the draft, so the cards stay above the fold. */
function fragmentChip(act) {
  const ch = chapterList()[act - 1];
  if (!ch) return '';
  return `
    <div class="fragment compact">
      <div class="fragment-tag">${t('chapter.logRecovered')}</div>
      <b>${ch.recovered.title}</b>
    </div>`;
}

function notebookHtml() {
  const chapters = chapterList();
  const got = state.log.length;
  return `
    <h4>${t('chapter.notebook')}</h4>
    <div class="dim">${t('chapter.fragments', { got, total: chapters.length })}</div>
    <div class="pills">${chapters.map((ch) => {
      const found = hasFragment(state.log, ch.act);
      return `<span class="pill ${found ? 'found' : ''}">${found ? ch.recovered.title : t('chapter.sealed', { n: ch.act })}</span>`;
    }).join('')}</div>`;
}

/** The chapter card shown before an act. Dismissable — story never gates play. */
function openChapter() {
  const ch = chapterList()[state.run.stageIndex];
  if (!ch) return;
  const stage = currentStage();
  const saveCost = priceForAct(ch.act);
  const hasSavedCheckpoint = Boolean(state.savedRun);
  const saveLabel = hasSavedCheckpoint ? 'run.replaceSave' : 'run.saveAct';
  const saveDisabled = state.balance < saveCost;
  const [lede, ...rest] = ch.log;
  modal.innerHTML = `
    <div class="chapter">
      <div class="chapter-tag">${t('chapter.tag', { n: ch.act })}</div>
      <h3>${ch.title}</h3>
      <div class="log-block">
        <div class="log-line">${lede}</div>
      </div>
      <details class="mission-details chapter-more">
        <summary>${t('chapter.moreLog', { n: rest.length })}</summary>
        ${rest.length ? `<div class="log-block">${rest.map((line) => `<div class="log-line">${line}</div>`).join('')}</div>` : ''}
        ${ch.act > 1 && hasFragment(state.log, ch.act - 1) ? fragmentHtml(ch.act - 1) : ''}
      </details>
      <div class="chapter-foot">
        <span class="dim">${t('chapter.target', { target: stage.target, spins: state.run.spinsLeft })}</span>
        <button class="btn-primary" id="chapterBtn">${t('chapter.begin')}</button>
      </div>
      <div class="checkpoint-offer">
        <button class="btn-ghost2" id="saveRunBtn" ${saveDisabled ? 'disabled' : ''}>
          ${t(saveLabel, { cost: fmt(saveCost) })}
        </button>
        <small>${t('run.checkpointNote')}</small>
        ${saveDisabled ? `<small class="save-unaffordable">${t('run.saveInsufficient', { cost: fmt(saveCost) })}</small>` : ''}
      </div>
    </div>`;
  document.getElementById('chapterBtn').addEventListener('click', closeChapter);
  document.getElementById('saveRunBtn').addEventListener('click', saveCurrentAct);
  overlay.classList.remove('hidden');
  updateControls();
}

function closeChapter() {
  overlay.classList.add('hidden');
  updateControls();
  const stage = currentStage();
  say('actStart', { n: state.run.stageIndex + 1, stage: stageLabel(), target: `${stage.target}x` });
}

function updateHud() {
  updateControls();
  const hud = document.getElementById('runHud');
  if (!hud) return;
  const on = state.mode === 'run' && state.run.active;
  hud.classList.toggle('hidden', !on);
  // The token/bet meters and the scatter advert do not apply to a Mission, so
  // they step aside rather than competing with the two numbers that do.
  appEl.classList.toggle('in-mission', on);
  if (!on) return;

  const stage = currentStage();
  const pct = Math.min(1, state.run.score / stage.target);
  document.getElementById('hudStage').textContent = t('run.act', {
    n: state.run.stageIndex + 1, stage: stageLabel(),
  });
  document.getElementById('hudTarget').textContent = `${stage.target}x`;
  document.getElementById('hudScore').textContent = `${state.run.score.toFixed(1)}x`;
  const spins = document.getElementById('hudSpins');
  spins.textContent = t(
    state.run.spinsLeft === 1 ? 'run.spinsLeftOne' : 'run.spinsLeft',
    { spins: state.run.spinsLeft },
  );
  spins.classList.toggle('low', state.run.spinsLeft <= 5);
  const fill = document.getElementById('hudFill');
  fill.style.width = `${(pct * 100).toFixed(1)}%`;
  fill.classList.toggle('done', state.run.score >= stage.target);
}

function clearStage() {
  const stage = currentStage();
  actClearSound();
  state.balance += stage.reward;
  try { localStorage.setItem('slotlab.balance', String(state.balance)); } catch { /* ignore */ }

  // Clearing an act recovers its fragment — the story is paid out in the same
  // currency as progress.
  const fresh = recoverFragment(state.run.stageIndex + 1);

  if (state.run.stageIndex === RUN.stages.length - 1) {
    track([['actsCleared', 1]]);
    endRun(true);
    return;
  }
  hideMissionEvent();
  toast(t('toast.actCleared', { n: stage.reward })
    + (fresh ? ` · ${t('toast.fragmentRecovered')}` : ''));
  openDraft();
  track([['actsCleared', 1]]);
}

function openDraft() {
  const { build, seed, stageIndex } = state.run;
  state.run.draft = {
    choices: draftChoices(build, seed, stageIndex, 0),
    rerollIndex: 0,
    rerollsLeft: build.rerolls,
  };
  renderDraft();
  overlay.classList.remove('hidden');
}

function cardSigil(tag) {
  const shape = {
    high: '<path d="M12 2.5 14.8 8l6.1.9-4.4 4.3 1 6.1-5.5-2.9-5.5 2.9 1-6.1L3.1 8.9 9.2 8z"/>',
    wild: '<path d="M12 2 14 8l6-3-3 6 6 1-6 2 3 6-6-3-2 6-2-6-6 3 3-6-6-2 6-1-3-6 6 3z"/>',
    feature: '<circle cx="12" cy="12" r="8"/><path d="M12 5v14M5 12h14M7 7l10 10M17 7 7 17"/>',
    low: '<path d="M4 5h16v3H4zm0 6h16v3H4zm0 6h16v3H4z"/>',
    core: '<path d="m12 2 9 10-9 10-9-10z"/><circle cx="12" cy="12" r="3"/>',
  }[tag] ?? '<circle cx="12" cy="12" r="8"/>';
  return `<svg class="card-sigil" viewBox="0 0 24 24" aria-hidden="true">${shape}</svg>`;
}

function renderDraft() {
  const draft = state.run.draft;
  if (!draft) return;
  const build = state.run.build;
  const stage = currentStage();
  const before = runStats(build);

  const cards = draft.choices.map((card) => {
    const after = runStats(applyCard(build, card));
    const dRtp = (after.rtp - before.rtp) * 100;
    const stacks = cardStacks(build, card.id);
    const text = cardLabel(card);
    const hasRtpChange = Math.abs(dRtp) > 0.005;
    const rtpImpact = hasRtpChange
      ? `<div class="upgrade-impact" title="${t('draft.rtpChipTitle', {
          before: (before.rtp * 100).toFixed(2), after: (after.rtp * 100).toFixed(2),
        })}"><em>${t('draft.rtpChip', { points: dRtp.toFixed(2) })}</em></div>`
      : `<div class="upgrade-impact utility-impact"><span>${t('draft.utilityChip')}</span></div>`;
    const pips = Array.from({ length: card.maxStacks }, (_, i) =>
      `<i class="${i < stacks ? 'filled' : ''}"></i>`).join('');
    return `
      <div class="upgrade tag-border-${card.tag}" data-card="${card.id}" role="button" tabindex="0" aria-label="${text.name}: ${text.desc}">
        <div class="upgrade-heading">
          <span class="upgrade-sigil tag-${card.tag}">${cardSigil(card.tag)}</span>
          <div class="upgrade-title">
            <div class="u-top"><span class="u-tag tag-${card.tag}">${tagText(card.tag)}</span></div>
            <div class="u-name">${text.name}</div>
          </div>
          <div class="stack-meter" aria-label="${t('draft.stackCount', { owned: stacks, max: card.maxStacks })}">
            <span>${stacks}/${card.maxStacks}</span><div>${pips}</div>
          </div>
        </div>
        <div class="u-desc">${text.desc}</div>
        ${rtpImpact}
      </div>`;
  }).join('');

  modal.innerHTML = `
    <div class="draft-heading">
      <div>
        <h3>${t('draft.title', { n: state.run.stageIndex + 1 })}</h3>
        <div class="draft-sub">${t('draft.choose')}</div>
      </div>
      <div class="draft-score"><b>${state.run.score.toFixed(1)}x</b><span>${t('draft.body', {
        target: stage.target,
      })}</span></div>
    </div>
    <div class="draft-quip">${voiceLine('actClear', { n: state.run.stageIndex + 1 })}</div>
    <details class="draft-log"><summary>${t('draft.logSummary')}</summary>${fragmentChip(state.run.stageIndex + 1)}</details>
    <div class="upgrade-grid">${cards}</div>
    <div class="draft-foot">
      <button class="btn-ghost2" id="rerollBtn" ${draft.rerollsLeft <= 0 ? 'disabled' : ''}>
        ${draft.rerollsLeft > 0
          ? t('draft.rerollCount', { n: draft.rerollsLeft })
          : `${t('draft.reroll')} ${t('draft.rerollNone')}`}
      </button>
      <span class="dim">${t('draft.next')} <b>${RUN.stages[Math.min(RUN.stages.length - 1, state.run.stageIndex + 1)].target}x</b></span>
    </div>`;

  for (const el of modal.querySelectorAll('[data-card]')) {
    el.addEventListener('click', () => pickCard(el.dataset.card));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        pickCard(el.dataset.card);
      }
    });
  }
  const reroll = document.getElementById('rerollBtn');
  if (reroll) reroll.addEventListener('click', rerollDraft);
}

function rerollDraft() {
  const draft = state.run.draft;
  if (!draft || draft.rerollsLeft <= 0) return;
  draft.rerollsLeft -= 1;
  draft.rerollIndex += 1;
  draft.choices = draftChoices(
    state.run.build, state.run.seed, state.run.stageIndex, draft.rerollIndex,
  );
  renderDraft();
}

function pickCard(id) {
  if (!state.run.draft) return;
  upgradeSound(CARD_BY_ID[id]?.tag);
  state.run.build = applyCard(state.run.build, id);
  state.run.draft = null;
  overlay.classList.add('hidden');
  advanceStage();
  track([['drafts', 1]]);
}

function advanceStage() {
  state.run.stageIndex += 1;
  state.run.score = 0;
  state.run.reached = state.run.stageIndex;
  const stage = currentStage();
  state.run.spinsLeft = stageSpins(state.run.build);
  toast(t('run.actToast', { n: state.run.stageIndex + 1, stage: stageLabel(), target: stage.target }));
  renderPanel();
  updateHud();
  openChapter();
}

function endRun(won) {
  const run = state.run;
  const cleared = won ? RUN.stages.length : run.stageIndex;
  const abandoned = Boolean(run.abandoned);
  if (!abandoned) {
    if (won) runCompleteSound();
    else { actFailSound(); faceMood('sulk', 2600); }
  }
  if (state.savedRun?.run?.seed === run.seed) persistRunSave(null);

  run.over = true;
  run.active = false;
  run.won = won;
  run.draft = null;
  run.reached = cleared;
  run.newBest = false;

  if (won) {
    state.balance += RUN.winReward;
    try { localStorage.setItem('slotlab.balance', String(state.balance)); } catch { /* ignore */ }
  }

  const best = state.run.best;
  if (!abandoned && (cleared > best.stage || (cleared === best.stage && run.totalScore > best.score))) {
    saveRunBest({ stage: cleared, score: run.totalScore, won });
    run.newBest = true;
  }

  // Abandoning is not finishing: it counts for nothing.
  if (!abandoned) {
    track(won ? [['runsFinished', 1], ['runsWon', 1]] : [['runsFinished', 1]]);
  }

  state.mode = 'base';
  hideMissionEvent();
  overlay.classList.add('hidden');
  renderPanel();
  updateHud();
  stopAuto();
  showRunOverModal();
}

function abandonRun() {
  if (!state.run.active || state.busy) return;
  state.run.abandoned = true;
  endRun(false);
}

function showRunOverModal() {
  const run = state.run;
  const cleared = run.won ? RUN.stages.length : run.stageIndex;
  const title = t(run.abandoned ? 'run.abandoned' : run.won ? 'run.complete' : 'run.over');
  const ep = epilogue();
  const epText = run.abandoned ? ep.abandon : run.won ? ep.win : ep.lose;
  modal.innerHTML = `
    <h3>${title}</h3>
    ${run.abandoned ? '' : voiceLine(run.won ? 'runWin' : 'actFail')}
    <div class="result ${run.won ? 'win' : 'lose'}">
      <div class="result-big">${run.abandoned
        ? t('run.stepped')
        : run.won
          ? t('run.allFourCleared')
          : t('run.fell', { n: run.stageIndex + 1 })}</div>
      <div class="result-sub">${t('run.actsClearedShort', {
        cleared, total: RUN.stages.length, points: run.totalScore.toFixed(0),
      })}${run.won ? ` · +${RUN.winReward} ${t('win.unit.tokens')}` : ''}</div>
    </div>
    ${run.newBest ? `<div class="best new">${t('run.newBest')}</div>` : ''}
    <div class="fragment">
      <div class="fragment-tag">${epText.title}</div>
      <p>${epText.text}</p>
    </div>
    <div class="pills">${cardList(run.build)}</div>
    <div class="draft-foot">
      <button class="btn-primary" id="againBtn">${t('run.again')}</button>
      <button class="btn-ghost2" id="closeRunBtn">${t('run.back')}</button>
    </div>`;
  document.getElementById('againBtn').addEventListener('click', startRun);
  document.getElementById('closeRunBtn').addEventListener('click', () => {
    overlay.classList.add('hidden');
    selectTab('run');
  });
  overlay.classList.remove('hidden');
}

function startRun() {
  if (state.busy) {
    toast(t('run.finishFirst'));
    return;
  }
  const build = defaultBuild();
  hideMissionEvent();
  state.mode = 'run';
  state.run = {
    ...state.run,
    active: true,
    over: false,
    won: false,
    abandoned: false,
    newBest: false,
    seed: randomSeedHex(8),
    stageIndex: 0,
    score: 0,
    spinsLeft: RUN.stages[0].spins + build.extraSpins,
    nonce: 0,
    build,
    draft: null,
    totalScore: 0,
    reached: 0,
    eventNoteShown: false,
  };
  overlay.classList.add('hidden');
  hideTip();
  selectTab('run');
  renderPanel();
  updateHud();
  stopAuto();
  toast(t('run.started', { target: RUN.stages[0].target }));
  openChapter();
  track([['runsStarted', 1]]);
}

// ---------------------------------------------------------------- language

/**
 * Re-paint every fixed label from the dictionary, then let the live panel and
 * any open help card refresh too. Missing keys fall back to English, so a
 * half-finished translation can never leave a blank label.
 */
function applyLanguage() {
  setCurrentLang(state.lang);
  document.documentElement.lang = state.lang;
  // Each language has its own voice bank (and its own no-repeat memory).
  voice = createVoice(Math.random, state.lang);

  for (const el of document.querySelectorAll('[data-i18n]')) {
    el.textContent = t(el.dataset.i18n);
  }
  if (featureHintText) featureHintText.textContent = t('ui.featureHint', { count: FREE_SPINS.count });
  for (const el of document.querySelectorAll('[data-i18n-aria]')) {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
  }
  for (const el of document.querySelectorAll('[data-i18n-title]')) {
    el.title = t(el.dataset.i18nTitle);
  }
  for (const btn of document.querySelectorAll('.lang-switch button')) {
    const on = btn.dataset.lang === state.lang;
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-pressed', String(on));
  }
  // The banner may be holding the result of the last spin rather than the
  // upcoming event. Re-string the event only when that is what is on screen;
  // a result carries prose in the old language, so it is cleared instead.
  if (winBanner.classList.contains('event-only') && state.missionEvent) {
    presentMissionEvent(state.missionEvent, { sound: false });
  } else if (winBanner.textContent.trim()) {
    resetBanner();
  }
  syncSoundButton();

  updateControls();
  if (!overlay.classList.contains('hidden')) {
    if (modal.querySelector('.help')) renderHelp();
    else if (state.run.draft) renderDraft();
    else if (state.run.active) openChapter();
    else if (modal.querySelector('#againBtn')) showRunOverModal();
    else if (modal.querySelector('.buy-sheet')) openBuyBonus();
  }
  if (state.tipKind) showTip(state.tipKind);
  renderPanel();
  updateHud();
}

function setLang(code) {
  if (!LANGS.includes(code) || code === state.lang) return;
  state.lang = code;
  localStorage.setItem('slotlab.lang', code);
  applyLanguage();
}

// ---------------------------------------------------------------- onboarding

/**
 * The first-run tutorial. It never blocks play: tips sit over the cabinet and
 * only their buttons take clicks. Auto-spin skips the tips, because the player
 * has handed the reels over.
 */
const TIP_SPOT = Object.freeze({
  welcome: null,
  spin: '#spinBtn',
  firstWin: '#balance',
  firstLoss: '#balance',
  done: null,
});

function tipSpec(kind) {
  if (kind === 'welcome') {
    return {
      title: t('tutorial.welcome.title'),
      body: `<p id="tipBody">${t('tutorial.welcome.body')}</p><p class="tip-note">${t('tutorial.welcome.rate')}</p>`,
      actions: `<button class="btn-primary" data-tip="start">${t('tutorial.welcome.start')}</button>
        <button class="btn-ghost2" data-tip="skip">${t('tutorial.welcome.skip')}</button>`,
    };
  }
  if (kind === 'spin') {
    return {
      title: t('tutorial.spin.title'),
      body: `<p id="tipBody">${t('tutorial.spin.body')}</p>`,
      actions: `<button class="btn-ghost2" data-tip="skip">${t('tutorial.welcome.skip')}</button>
        <button class="btn-primary" data-tip="close">${t('tutorial.done.action')}</button>`,
    };
  }
  if (kind === 'firstWin' || kind === 'firstLoss') {
    const won = kind === 'firstWin';
    return {
      title: t(won ? 'tutorial.win.title' : 'tutorial.loss.title'),
      body: `<p id="tipBody">${t(won ? 'tutorial.win.body' : 'tutorial.loss.body')}</p>
        <p class="tip-note">${t('tutorial.bet.note')}</p>`,
      actions: `<button class="btn-primary" data-tip="dismiss">${t('tutorial.done.action')}</button>`,
    };
  }
  return {
    title: t('tutorial.done.title'),
    body: `<p id="tipBody">${t('tutorial.done.body')}</p>
      <ul class="tip-tabs">
        <li>${t('tutorial.tab.play')}</li>
        <li>${t('tutorial.tab.run')}</li>
        <li>${t('tutorial.tab.goals')}</li>
        <li>${t('tutorial.tab.info')}</li>
      </ul>`,
    actions: `<button class="btn-primary" data-tip="dismiss">${t('tutorial.done.action')}</button>`,
  };
}

function spotlight(selector) {
  for (const el of document.querySelectorAll('.tutorial-focus')) el.classList.remove('tutorial-focus');
  if (!selector) return;
  const el = document.querySelector(selector);
  if (el) el.classList.add('tutorial-focus');
}

function showTip(kind) {
  state.tipKind = kind;
  const spec = tipSpec(kind);
  tipCard.innerHTML = `
    <div class="tip-kicker">Slot Lab</div>
    <h3 id="tipTitle">${spec.title}</h3>
    ${spec.body}
    <div class="tip-actions">${spec.actions}</div>`;
  const spot = TIP_SPOT[kind] ?? null;
  const center = kind !== 'spin';
  tipLayer.classList.toggle('tip-center', center);
  if (!center && spot) {
    // Sit the card just above the control it points at, so the spotlight is
    // never hidden by the very thing that explains it.
    const target = document.querySelector(spot);
    const top = target ? target.getBoundingClientRect().top : innerHeight - 170;
    tipLayer.style.paddingBottom = `${Math.max(18, Math.round(innerHeight - top + 12))}px`;
  } else {
    tipLayer.style.paddingBottom = '';
  }
  tipLayer.classList.remove('hidden');
  spotlight(spot);
}

function hideTip() {
  state.tipKind = null;
  tipLayer.classList.add('hidden');
  tipLayer.style.paddingBottom = '';
  spotlight(null);
}

function saveTutorial() {
  localStorage.setItem(TUTORIAL_KEY, JSON.stringify(state.tutorial));
}

/** Apply one tutorial event, persist it, and show the tip it asks for. */
function tutorialStep(eventName, info) {
  const res = tutorialEvent(state.tutorial, eventName, info);
  state.tutorial = res.state;
  saveTutorial();
  if (res.show) showTip(res.show);
  return res;
}

function tutorialBeforeSpin() {
  if (state.tutorial.done) return;
  // Spinning straight through the welcome (or its goodbye card) counts as
  // having read it — no modal can ever hold the reels hostage.
  if (state.tutorial.step === 0) tutorialStep('welcomeStart');
  if (state.tutorial.step === 3) tutorialStep('tipDismiss');
  hideTip();
  tutorialStep('spinStart');
}

function tutorialAfterSpin(won) {
  if (state.tutorial.done) return;
  hideTip();
  tutorialStep('spinEnd', { won });
}

function skipTutorial() {
  if (state.tutorial.done) return;
  tutorialStep('welcomeSkip');
  hideTip();
}

function tipAction(action) {
  if (action === 'start') tutorialStep('welcomeStart');
  else if (action === 'skip') { tutorialStep('welcomeSkip'); hideTip(); }
  else if (action === 'dismiss') { tutorialStep('tipDismiss'); hideTip(); }
  else hideTip();
}

function showBootTip() {
  const tip = bootTip(state.tutorial);
  if (tip) showTip(tip);
}

// ---------------------------------------------------------------- help

function helpSection(key, vars = {}) {
  return `<div class="help-section"><h4>${t(`${key}.title`, vars)}</h4><p>${t(`${key}.body`, vars)}</p></div>`;
}

/**
 * A permanent "how to play" card. It never replaces a draft or a chapter —
 * those own the screen until they are resolved.
 */
function renderHelp() {
  modal.innerHTML = `
    <div class="help">
      <h3>${t('help.title')}</h3>
      ${helpSection('help.tokens')}
      ${helpSection('help.spin')}
      ${helpSection('help.rtp')}
      ${helpSection('help.pay', { count: FREE_SPINS.count })}
      ${helpSection('help.buy', { rtp: (THEORY.buyBonus.rtp * 100).toFixed(2), price: BUY_BONUS.price })}
      ${helpSection('help.run')}
      ${helpSection('help.goals')}
      ${helpSection('help.odds')}
      <button class="btn-primary" id="helpClose">${t('help.close')}</button>
    </div>`;
  document.getElementById('helpClose').addEventListener('click', () => overlay.classList.add('hidden'));
}

function openHelp() {
  if (!overlay.classList.contains('hidden')) return;
  renderHelp();
  overlay.classList.remove('hidden');
}

// ---------------------------------------------------------------- wiring

function setBusy(b) {
  state.busy = b;
  document.getElementById('spinBtn').disabled = b;
  // The buy counter must not be reachable while a round already owns the machine.
  updateControls();
}

function selectTab(name) {
  for (const t of document.querySelectorAll('.tabs button')) {
    t.classList.toggle('active', t.dataset.tab === name);
  }
  renderPanel();
  // Jump directly to the selected area; the sticky tab row stays reachable.
  const destination = name === 'play' ? cabinet : panel;
  destination.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
}

/**
 * Keep the big SPIN button honest about which machine it plays and what AUTO
 * is doing. This is what answers "why can I spin and also click Run?" — the
 * button always says what it will do next.
 */
function updateControls() {
  const inRun = state.mode === 'run' && state.run.active;
  spinLabel.textContent = 'SPIN';
  // The status band already says the act and the spins left; the button only
  // needs to answer "is this costing me tokens?".
  spinSub.textContent = inRun ? t('ui.spinSub.mission') : t('ui.spinSub.free', { bet: fmt(state.bet) });

  // The buy counter belongs to the floor. A Mission is scored in points and has
  // no tokens to spend, so the offer disappears there rather than going grey.
  const price = buyPrice(state.bet);
  const affordable = state.balance >= price;
  if (buyPriceEl) buyPriceEl.textContent = fmt(price);
  if (buyBtn) {
    // Affordability is not a reason to disable it: a dead pill explains
    // nothing, while the sheet says how much the round costs and how much is
    // in the balance. Only a busy machine or a Mission takes the offer away.
    buyBtn.disabled = state.mode === 'run' || state.busy
      || !overlay.classList.contains('hidden');
    buyBtn.classList.toggle('short', !affordable);
    buyBtn.title = affordable
      ? t('buy.why')
      : t('buy.insufficient', {
        price: fmt(price), balance: fmt(Math.floor(state.balance)),
      });
  }
  // Keep the STOP control available during a running spin; it only prevents
  // the next automatic spin from starting.
  autoBtn.disabled = !overlay.classList.contains('hidden')
    || (inRun && (!state.run.active || state.run.draft || state.run.over));
  autoBtn.classList.toggle('running', state.autoRunning);
  autoMenu.classList.toggle('mission-mode', inRun);
  autoBtn.textContent = state.autoRunning
    ? (state.autoUnlimited ? 'STOP' : `STOP ${state.autoLeft}`)
    : 'AUTO';
  autoBtn.setAttribute(
    'aria-label',
    inRun ? t('ui.auto.mission') : (state.autoRunning ? t('ui.auto.stop') : t('ui.auto.start')),
  );
  const hint = document.getElementById('autoMissionHint');
  if (hint) hint.classList.toggle('hidden', !inRun);
  const actBtn = document.getElementById('autoActBtn');
  if (actBtn && inRun) {
    const spins = Math.max(1, state.run.spinsLeft);
    actBtn.textContent = t(spins === 1 ? 'ui.auto.actOne' : 'ui.auto.act', { spins });
  }
}

function stopAuto() {
  if (state.autoTimer) { clearTimeout(state.autoTimer); state.autoTimer = null; }
  state.autoRunning = false;
  state.autoLeft = 0;
  state.autoUnlimited = false;
  updateControls();
}

document.getElementById('spinBtn').addEventListener('click', () => {
  if (state.autoRunning) stopAuto();
  void playRound();
});

autoBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  if (state.autoRunning) { stopAuto(); return; }
  const open = autoMenu.classList.toggle('hidden');
  autoBtn.setAttribute('aria-expanded', String(open));
});

autoMenu.addEventListener('click', (e) => {
  const item = e.target.closest('button[data-auto]');
  if (!item) return;
  closeAutoMenu();
  // "This act" is the remaining spins, never 0 (0 means unlimited).
  const count = item.dataset.auto === 'act'
    ? Math.max(1, state.run.spinsLeft)
    : Number(item.dataset.auto);
  startAuto(count);
});

autoCustomGo.addEventListener('click', () => {
  const n = Math.max(0, Math.min(999, Math.floor(Number(autoCustom.value) || 0)));
  closeAutoMenu();
  startAuto(n);
});

autoCustom.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const n = Math.max(0, Math.min(999, Math.floor(Number(autoCustom.value) || 0)));
    closeAutoMenu();
    startAuto(n);
  }
});

document.addEventListener('pointerdown', (e) => {
  if (autoWrap && !autoWrap.contains(e.target)) closeAutoMenu();
}, true);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeAutoMenu();
    if (!tipLayer.classList.contains('hidden')) hideTip();
  }
});

function closeAutoMenu() {
  autoMenu.classList.add('hidden');
  autoBtn.setAttribute('aria-expanded', 'false');
}

betSelect.innerHTML = BET_PRESETS
  .map((value) => `<option value="${value}">${value}</option>`)
  .join('');
betSelect.value = String(state.bet);
// Persist the snapped value so an old non-preset bet cannot linger in storage.
localStorage.setItem('slotlab.bet', String(state.bet));
betSelect.addEventListener('change', () => {
  state.bet = Number(betSelect.value);
  localStorage.setItem('slotlab.bet', String(state.bet));
  updateControls();
});
const soundBtn = document.getElementById('soundBtn');

function syncSoundButton() {
  soundBtn.classList.toggle('muted', !state.soundOn);
  soundBtn.setAttribute('aria-pressed', String(state.soundOn));
  soundBtn.dataset.i18nTitle = state.soundOn ? 'ui.sound' : 'ui.soundOff';
  soundBtn.dataset.i18nAria = state.soundOn ? 'ui.sound' : 'ui.soundOff';
  soundBtn.title = t(soundBtn.dataset.i18nTitle);
  soundBtn.setAttribute('aria-label', t(soundBtn.dataset.i18nAria));
}

soundBtn.addEventListener('click', () => {
  state.soundOn = !state.soundOn;
  localStorage.setItem('slotlab.sound', state.soundOn ? 'on' : 'off');
  setMuted(!state.soundOn);
  if (state.soundOn) startMusic();
  else stopMusic();
  syncSoundButton();
});

setMuted(!state.soundOn);

// Browsers refuse audio until the player taps something; that first tap starts
// the music bed, if sound is on.
window.addEventListener('pointerdown', () => { if (state.soundOn) startMusic(); }, { passive: true, once: true });

// A hidden tab stops scheduling notes; coming back resumes them.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseMusic();
  else resumeMusic();
});
featureSkipBtn.addEventListener('click', () => { state.featureSkip = true; });
// Tapping the gate only shortens the intro; SKIP still means "end the feature".
featureGate.addEventListener('click', () => { gateSkip = true; });
buyBtn.addEventListener('click', (e) => { e.stopPropagation(); openBuyBonus(); });

for (const tab of document.querySelectorAll('.tabs button')) {
  tab.addEventListener('click', () => selectTab(tab.dataset.tab));
}

/**
 * Keep the stat boxes that are already on screen current, without redrawing
 * the panel. The Play tab and the odds card used to refresh only when you
 * switched tabs and came back, so a session of spins read 0 / 0.00% until
 * you left. This runs on the same tick as the balance meter.
 */
function refreshStats() {
  const set = (id, text) => {
    const el = document.getElementById(id);
    if (el && el.textContent !== text) el.textContent = text;
  };
  const rtp = state.sessionWagered > 0 ? state.sessionWon / state.sessionWagered : 0;
  const ret = `${(rtp * 100).toFixed(2)}%`;
  const biggest = fmt(Math.max(0, state.biggest));
  set('stSpins', fmt(state.sessionSpins));
  set('stReturn', ret);
  set('stBiggest', biggest);
  set('stBalance', fmt(Math.floor(state.balance)));
  set('stLabSession', ret);
  set('stLabSpins', String(state.sessionSpins));
  set('stLabBiggest', biggest);
}

setInterval(() => {
  updateControls();
  refreshStats();
  document.getElementById('balance').textContent = fmt(Math.floor(state.balance));
  const badge = state.mode === 'run' && state.run.active
    ? `${(runStats(state.run.build).rtp * 100).toFixed(2)}% RTP`
    : `${(THEORY.rtp * 100).toFixed(2)}% RTP`;
  document.getElementById('rtpBadge').textContent = badge;
}, 250);

document.getElementById('overlay').addEventListener('click', (e) => {
  // A draft must be resolved before play continues, so the backdrop cannot
  // dismiss it (that would leave the run stuck with no visible choices).
  if (e.target === overlay && !state.run.draft) overlay.classList.add('hidden');
});

helpBtn.addEventListener('click', openHelp);
tipLayer.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-tip]');
  if (btn) tipAction(btn.dataset.tip);
});
for (const btn of document.querySelectorAll('.lang-switch button')) {
  btn.addEventListener('click', () => setLang(btn.dataset.lang));
}
let resizeTimer = 0;
window.addEventListener('resize', () => {
  if (state.tipKind) showTip(state.tipKind);
  // Rotating the phone changes the reel height. Repaint the grid that is on
  // screen so the symbols do not keep the old pixel height.
  window.clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(() => {
    if (state.busy || !Array.isArray(state.lastGrid)) return;
    clearPaylines();
    state.lastGrid.forEach((symbols, i) => {
      if (reelStates[i]) paintGrid(reelStates[i], symbols);
    });
  }, 220);
});
panel.addEventListener('click', (e) => {
  if (e.target.closest('#startRunBtn')) { startRun(); return; }
  if (e.target.closest('#resumeRunBtn')) { resumeSavedRun(); return; }
  if (e.target.closest('#discardSaveBtn')) { discardSavedRun(); return; }
  if (e.target.closest('#abandonRunBtn')) { abandonRun(); return; }
  if (e.target.closest('#refillBtn')) { refillTokens(); return; }
  if (e.target.closest('#visitBtn')) { claimVisit(); return; }
  if (e.target.closest('[data-shop-buy]')) { shopBuy(e.target.closest('[data-shop-buy]').dataset.shopBuy); return; }
  if (e.target.closest('[data-shop-equip]')) { shopEquip(e.target.closest('[data-shop-equip]').dataset.shopEquip); }
});

renderPanel();
renderUnitFace();
updateHud();
say('boot');
bootProgress();
updateControls();
applyLanguage();
showBootTip();
rearmIdle();
document.addEventListener('pointerdown', rearmIdle, { passive: true });

export { state, renderPanel, renderRun, startRun, playRound, endRun, renderLab, renderGoals, track, bootProgress };
