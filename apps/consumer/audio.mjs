// ---------------------------------------------------------------------------
// Tiny Web-Audio synth. No assets, no deps, all generated.
// ---------------------------------------------------------------------------

let ctx = null;
let muted = false;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, gain, type = 'sine') {
  if (muted) return;
  const c = ac();
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  const t0 = c.currentTime + start;
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

export function setMuted(m) {
  muted = m;
  if (m) quietMusic();
  else if (musicWanted) startMusic();
}
export function isMuted() { return muted; }

export function spinSound() {
  tone(110, 0, 0.32, 0.045, 'triangle');
  tone(165, 0.04, 0.27, 0.035, 'sine');
  tone(220, 0.09, 0.22, 0.025, 'triangle');
}

/** A quiet, ascending reel-stop chime; the final symbol is already decided. */
export function reelStopSound(index, symbol = '') {
  const notes = [262, 330, 392, 494, 587];
  const freq = notes[index % notes.length];
  tone(freq, 0, 0.075, 0.028, 'sine');
  if (symbol === 'SCATTER') tone(freq * 2, 0.018, 0.11, 0.018, 'triangle');
}

export function upgradeSound(tag = 'core') {
  const root = ({ high: 392, wild: 440, feature: 494, low: 330, core: 370 })[tag] ?? 370;
  [1, 1.25, 1.5].forEach((ratio, i) => tone(root * ratio, i * 0.055, 0.2, 0.045, 'triangle'));
}

export function missionEventSound(multiplier) {
  if (multiplier <= 1) return;
  const notes = multiplier >= 3 ? [392, 523, 659, 988] : [440, 554, 740];
  notes.forEach((freq, i) => tone(freq, i * 0.065, 0.2, 0.045, 'triangle'));
}

export function actClearSound() {
  [392, 494, 587, 784].forEach((freq, i) => tone(freq, i * 0.075, 0.22, 0.055, 'triangle')); 
  tone(196, 0.08, 0.34, 0.035, 'sine');
}

export function actFailSound() {
  tone(220, 0, 0.22, 0.045, 'triangle');
  tone(185, 0.14, 0.28, 0.04, 'triangle');
  tone(147, 0.32, 0.38, 0.035, 'sine');
}

export function runCompleteSound() {
  [392, 494, 587, 784, 988].forEach((freq, i) => tone(freq, i * 0.09, 0.36, 0.065, 'triangle'));
  [196, 247, 294].forEach((freq, i) => tone(freq, 0.38 + i * 0.08, 0.46, 0.035, 'sine'));
}

export function winSound(multipleOfBet) {
  if (multipleOfBet >= 20) {
    tone(523, 0, 0.12, 0.12);
    tone(659, 0.07, 0.12, 0.12);
    tone(784, 0.14, 0.22, 0.14);
    tone(1047, 0.21, 0.4, 0.14);
    tone(1319, 0.28, 0.7, 0.1);
  } else {
    tone(523, 0, 0.09, 0.07);
    tone(659, 0.07, 0.09, 0.07);
    tone(784, 0.14, 0.2, 0.08);
  }
}

export function bigWinSound() {
  [523, 659, 784, 1047, 1319, 1568, 2093].forEach((f, i) => tone(f, i * 0.11, 0.3, 0.12));
}

export function scatterSound() {
  tone(880, 0, 0.1, 0.1);
  tone(1109, 0.08, 0.1, 0.1);
}

/** A short, rising vault-unlock sting when the real free-spin feature lands. */
export function featureUnlockSound() {
  [330, 440, 554, 659, 880].forEach((freq, i) => tone(freq, i * 0.085, 0.28, 0.055, 'triangle'));
  tone(220, 0.12, 0.5, 0.035, 'sine');
}

/** Soft click as each winning payline is revealed. */
export function lineTickSound() {
  tone(1320, 0, 0.045, 0.035, 'square');
}

/**
 * The fifth reel is slowing because the feature is genuinely landing.
 * Three low pulses, rising — tension, not a melody.
 */
export function anticipationSound() {
  tone(110, 0, 0.16, 0.09, 'sawtooth');
  tone(131, 0.22, 0.16, 0.09, 'sawtooth');
  tone(165, 0.44, 0.26, 0.1, 'sawtooth');
}

/** Win stings scaled to the presentation tier. */
export function tierSound(tier) {
  if (tier === 'legendary') {
    [523, 659, 784, 1047, 1319, 1568, 2093, 2637].forEach((f, i) => tone(f, i * 0.09, 0.42, 0.13));
    [130, 196, 262].forEach((f, i) => tone(f, 0.5 + i * 0.16, 0.5, 0.08, 'triangle'));
  } else if (tier === 'mega') {
    [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.1, 0.34, 0.12));
  } else if (tier === 'big') {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.26, 0.11));
  } else {
    tone(523, 0, 0.08, 0.06);
    tone(659, 0.07, 0.14, 0.07);
  }
}

/** Coin scatter for the burst. Cheap, quiet, layered. */
export function coinSound() {
  tone(1760, 0, 0.06, 0.03, 'square');
  tone(2093, 0.04, 0.06, 0.025, 'square');
}

// ---------------------------------------------------------------------------
// Impact for the big tiers: a sub thump under the feet, a short air sweep, and
// a shower of coins. Layered on top of tierSound(), never instead of it.
// ---------------------------------------------------------------------------

let noiseBuffer = null;

function noiseBurst(gain) {
  if (muted) return;
  const c = ac();
  if (!noiseBuffer) {
    const length = Math.floor(c.sampleRate * 0.5);
    noiseBuffer = c.createBuffer(1, length, c.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  }
  const src = c.createBufferSource();
  src.buffer = noiseBuffer;
  const band = c.createBiquadFilter();
  band.type = 'bandpass';
  band.Q.value = 0.9;
  const g = c.createGain();
  const now = c.currentTime;
  band.frequency.setValueAtTime(320, now);
  band.frequency.exponentialRampToValueAtTime(2600, now + 0.32);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(gain, now + 0.06);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
  src.connect(band).connect(g).connect(c.destination);
  src.start(now);
  src.stop(now + 0.5);
}

function thump(gain) {
  if (muted) return;
  const c = ac();
  const o = c.createOscillator();
  const g = c.createGain();
  const now = c.currentTime;
  o.type = 'sine';
  o.frequency.setValueAtTime(72, now);
  o.frequency.exponentialRampToValueAtTime(42, now + 0.28);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(gain, now + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
  o.connect(g).connect(c.destination);
  o.start(now);
  o.stop(now + 0.4);
}

/** Many short, detuned ticks: the sound of a table full of coins. */
function coinShower(count, spread) {
  if (muted) return;
  for (let i = 0; i < count; i++) {
    const freq = 1500 + Math.random() * 1800;
    tone(freq, i * (spread / count) + Math.random() * 0.02, 0.09, 0.018, i % 2 ? 'triangle' : 'square');
  }
}

/**
 * The celebration that runs under a tiered win. It escalates with the tier and
 * stays layered under the melody, so the melody still reads as the tune.
 */
export function impactSound(tier) {
  if (muted) return;
  if (tier === 'legendary') {
    thump(0.2);
    noiseBurst(0.11);
    coinShower(16, 0.9);
    [65, 98, 131].forEach((freq, i) => tone(freq, 0.28 + i * 0.1, 0.5, 0.06, 'triangle'));
  } else if (tier === 'mega') {
    thump(0.15);
    noiseBurst(0.08);
    coinShower(9, 0.55);
  } else if (tier === 'big') {
    thump(0.1);
    coinShower(4, 0.3);
  }
}

// ---------------------------------------------------------------------------
// Background music: a slow, original "vault" bed, synthesised on the fly.
//
// Two detuned saws hold a low pad, a sine pulse keeps time, and a sparse
// triangle motif wanders over the chord. Nothing is sampled and nothing is
// downloaded. Browsers only allow audio after a real tap, so the game calls
// startMusic() on the first gesture; hidden tabs pause the scheduler so a phone
// in a pocket does not burn battery.
// ---------------------------------------------------------------------------

const MUSIC_LEVEL = 0.5;
const MUSIC_BPM = 84;
const MUSIC_BEAT = 60 / MUSIC_BPM;
const MUSIC_STEP = MUSIC_BEAT / 2;
const MUSIC_BAR = 8;
const MUSIC_PAD = [
  [220.0, 261.63, 329.63], // A minor
  [174.61, 220.0, 261.63], // F
  [130.81, 196.0, 261.63], // C
  [196.0, 246.94, 293.66], // G
];
const MUSIC_MOTIF = [0, 2, 1, 2, 0, 1, 2, 1];

let musicWanted = false;
let musicTimer = 0;
let musicStep = 0;
let musicNext = 0;
let musicBus = null;

function bus() {
  const c = ac();
  if (!musicBus) {
    musicBus = c.createGain();
    musicBus.gain.value = 0;
    musicBus.connect(c.destination);
  }
  return musicBus;
}

function padVoice(freq, when, dur) {
  const c = ac();
  const g = c.createGain();
  const low = c.createBiquadFilter();
  low.type = 'lowpass';
  low.frequency.value = 620;
  low.Q.value = 0.7;
  for (const detune of [-6, 6]) {
    const o = c.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = freq;
    o.detune.value = detune;
    o.connect(low);
    o.start(when);
    o.stop(when + dur + 0.1);
  }
  low.connect(g).connect(bus());
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(0.014, when + 0.6);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
}

function bassVoice(freq, when, dur) {
  const c = ac();
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(freq, when);
  o.frequency.exponentialRampToValueAtTime(freq * 0.82, when + dur);
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(0.05, when + 0.04);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  o.connect(g).connect(bus());
  o.start(when);
  o.stop(when + dur + 0.05);
}

function pluckVoice(freq, when) {
  const c = ac();
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'triangle';
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(0.012, when + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, when + 0.42);
  o.connect(g).connect(bus());
  o.start(when);
  o.stop(when + 0.46);
}

function scheduleStep(step, when) {
  const bar = Math.floor(step / MUSIC_BAR) % MUSIC_PAD.length;
  const chord = MUSIC_PAD[bar];
  const inBar = step % MUSIC_BAR;
  if (inBar === 0) {
    for (const freq of chord) padVoice(freq, when, MUSIC_BEAT * 3.6);
  }
  if (inBar === 0 || inBar === 4) bassVoice(chord[0] / 2, when, MUSIC_BEAT * 0.9);
  if (inBar === 2 || inBar === 6) {
    pluckVoice(chord[MUSIC_MOTIF[inBar]] * 2, when);
  }
}

function musicTick() {
  const c = ac();
  while (musicNext < c.currentTime + 0.9) {
    scheduleStep(musicStep, musicNext);
    musicStep = (musicStep + 1) % (MUSIC_BAR * MUSIC_PAD.length);
    musicNext += MUSIC_STEP;
  }
}

/** Start (or un-mute) the bed. Safe to call repeatedly. */
export function startMusic() {
  musicWanted = true;
  if (muted) return;
  const c = ac();
  const g = bus();
  if (!musicTimer) {
    if (musicNext < c.currentTime) musicNext = c.currentTime + 0.12;
    musicTimer = window.setInterval(musicTick, 200);
    musicTick();
  }
  g.gain.cancelScheduledValues(c.currentTime);
  g.gain.setValueAtTime(g.gain.value, c.currentTime);
  g.gain.linearRampToValueAtTime(MUSIC_LEVEL, c.currentTime + 1.4);
}

function quietMusic() {
  if (musicTimer) {
    window.clearInterval(musicTimer);
    musicTimer = 0;
  }
  if (!musicBus) return;
  const c = ac();
  musicBus.gain.cancelScheduledValues(c.currentTime);
  musicBus.gain.setValueAtTime(musicBus.gain.value, c.currentTime);
  musicBus.gain.linearRampToValueAtTime(0.0001, c.currentTime + 0.5);
}

/** The player turned music off; remember that and fade out. */
export function stopMusic() {
  musicWanted = false;
  quietMusic();
}

/** Tab hidden: stop scheduling, but keep the preference. */
export function pauseMusic() {
  if (musicTimer) {
    window.clearInterval(musicTimer);
    musicTimer = 0;
  }
  musicNext = 0;
  if (!musicBus) return;
  const c = ac();
  musicBus.gain.cancelScheduledValues(c.currentTime);
  musicBus.gain.setValueAtTime(musicBus.gain.value, c.currentTime);
  musicBus.gain.linearRampToValueAtTime(0.0001, c.currentTime + 0.4);
}

export function resumeMusic() {
  if (musicWanted && !muted) startMusic();
}

/** Duck the bed under a win sting, then let it breathe back in. */
export function duckMusic(level = 0.32, holdMs = 900) {
  if (!musicBus || muted) return;
  const c = ac();
  const now = c.currentTime;
  musicBus.gain.cancelScheduledValues(now);
  musicBus.gain.setValueAtTime(musicBus.gain.value, now);
  musicBus.gain.linearRampToValueAtTime(MUSIC_LEVEL * level, now + 0.12);
  musicBus.gain.linearRampToValueAtTime(MUSIC_LEVEL, now + holdMs / 1000 + 0.5);
}
