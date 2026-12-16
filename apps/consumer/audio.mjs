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
export function reelStopSound(index) {
  const notes = [262, 330, 392, 494, 587];
  tone(notes[index % notes.length], 0, 0.075, 0.028, 'sine');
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

/**
 * The Vault Multiplier landing on a paid spin. It has to sound like money
 * being stacked, not like another UI blip, and it has to get bigger with the
 * number: x2 is a short two-note lift, x10 is a cascade.
 */
export function vaultMultiplierSound(multiplier) {
  if (multiplier <= 1) return;
  const steps = multiplier >= 10 ? 6 : multiplier >= 5 ? 5 : multiplier >= 3 ? 4 : 3;
  const base = [523, 659, 784, 988, 1175, 1397];
  for (let i = 0; i < steps; i++) {
    tone(base[i % base.length], i * 0.055, 0.18, 0.05, 'triangle');
    // a coin edge on each note, so it reads as tokens rather than a melody
    tone(base[i % base.length] * 2, i * 0.055 + 0.01, 0.07, 0.018, 'sine');
  }
  // the slam: the number landing
  tone(98, steps * 0.055, 0.28, 0.075, 'sine');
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

/**
 * A reel landing on a SCATTER, and the sound the rest of the spin is built on.
 *
 * It is deliberately not the ordinary reel chime: a bell with a body under it.
 * The pitch climbs a bright arpeggio with every scatter already on the grid
 * (A5, C#6, E6, A6, C7), so the third and fourth scatter are the *same sound,
 * higher*, which is what makes the last reels feel like they are being pulled
 * toward the feature rather than just stopping.
 */
export function scatterStopSound(step = 1) {
  const notes = [880, 1109, 1319, 1760, 2093];
  const freq = notes[Math.min(notes.length, Math.max(1, step)) - 1];
  tone(freq, 0, 0.16, 0.085, 'triangle');
  tone(freq * 1.5, 0.02, 0.24, 0.03, 'sine');
  tone(freq * 2, 0.05, 0.1, 0.018, 'sine');
  // a low body, so the bell has weight instead of sounding like a UI beep
  tone(freq / 4, 0, 0.24, 0.045, 'sine');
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
 * The wait while the last reel is slowed because the feature is genuinely
 * landing. It is the scatter bell's own notes, stretched into a pulse train
 * that climbs for ~2.1 s and lands one bright note as the reel arrives, plus
 * sub heartbeats for weight. Suspense, not a melody: the same sound rising,
 * so the trigger feels earned rather than accompanied.
 */
export function anticipationSound() {
  const steps = [262, 294, 330, 370, 415, 466, 523, 587, 659, 740, 831, 932, 1047];
  steps.forEach((freq, i) => {
    const when = 0.02 + i * 0.17;
    tone(freq, when, 0.12, 0.03, 'triangle');
    // The top of the climb gets a bright octave, so the last second reads as
    // "something is about to happen" rather than a metronome.
    if (i >= 8) tone(freq * 2, when + 0.01, 0.06, 0.016, 'sine');
  });
  for (let i = 0; i < 8; i++) tone(74, 0.02 + i * 0.28, 0.14, 0.045, 'sine');
  // The arrival, timed to the slow reel's landing.
  tone(1568, 0.02 + steps.length * 0.17, 0.24, 0.05, 'triangle');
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
  const src = c.createBufferSource();
  src.buffer = noiseFor(c);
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
// Background music: two original beds, synthesised on the fly.
//
// `vault` is the floor music — a slow pad, a sine pulse and a sparse motif.
// `surge` only plays inside the free-spin feature: faster, an eighth-note bass
// pulse, a kick, a hat and a bright arpeggio, and no slow pad to blur it. The
// point is that the bonus round sounds like a different room, not the same room
// turned up. Nothing is sampled and nothing is downloaded. Browsers only allow
// audio after a real tap, so the game calls startMusic() on the first gesture;
// hidden tabs pause the scheduler so a phone in a pocket does not burn battery.
// ---------------------------------------------------------------------------

const MUSIC_LEVEL = 1;

const BEDS = Object.freeze({
  vault: {
    // 92, not 84: the floor bed was a wash with no pulse. The extra 8 BPM plus
    // a soft kick and a shaker give it a groove without turning it into the
    // feature bed - the feature still has to feel like a different room.
    bpm: 92,
    steps: 8,
    level: 1,
    pad: [
      [220.0, 261.63, 329.63], // A minor
      [174.61, 220.0, 261.63], // F
      [130.81, 196.0, 261.63], // C
      [196.0, 246.94, 293.66], // G
    ],
    motif: [0, 2, 1, 2, 0, 1, 2, 1],
  },
  surge: {
    bpm: 126,
    steps: 16,
    level: 1.18,
    // The same progression an octave up: brighter, and short stabs instead of
    // a held pad, so the 126 BPM pulse stays readable.
    pad: [
      [440.0, 523.25, 659.25], // A minor
      [349.23, 440.0, 523.25], // F
      [523.25, 659.25, 783.99], // C
      [392.0, 493.88, 587.33], // G
    ],
    motif: [0, 1, 2, 1, 0, 2, 1, 2, 0, 1, 2, 1, 2, 0, 1, 2],
  },
});

let musicWanted = false;
let musicTimer = 0;
let musicStep = 0;
let musicNext = 0;
let musicBus = null;
let bedGain = null;
let musicMode = 'vault';
let featureEnergy = 0;

/** The bed level: mode loudness times the in-feature energy ramp. */
function bedLevel() {
  const bed = BEDS[musicMode];
  if (musicMode !== 'surge') return bed.level;
  return bed.level * (0.86 + 0.26 * featureEnergy);
}

function bus() {
  const c = ac();
  if (!musicBus) {
    musicBus = c.createGain();
    musicBus.gain.value = 0;
    musicBus.connect(c.destination);
  }
  return musicBus;
}

/**
 * Voices go through their own gain before the master bus, so the bed can be
 * swapped (fade out, change tempo, fade in) without touching mute or ducking.
 */
function bed() {
  const c = ac();
  if (!bedGain) {
    bedGain = c.createGain();
    bedGain.gain.value = bedLevel();
    bedGain.connect(bus());
  }
  return bedGain;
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
  low.connect(g).connect(bed());
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(0.024, when + 0.6);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
}

function bassVoice(freq, when, dur, gain = 0.075) {
  const c = ac();
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(freq, when);
  o.frequency.exponentialRampToValueAtTime(freq * 0.82, when + dur);
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(gain, when + 0.04);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  o.connect(g).connect(bed());
  o.start(when);
  o.stop(when + dur + 0.05);
}

function pluckVoice(freq, when, dur = 0.42, gain = 0.02) {
  const c = ac();
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'triangle';
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(gain, when + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  o.connect(g).connect(bed());
  o.start(when);
  o.stop(when + dur + 0.04);
}

/** Kick: a short pitch drop. The surge bed leans on it for pulse. */
function kickVoice(when, gain = 0.06) {
  const c = ac();
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(118, when);
  o.frequency.exponentialRampToValueAtTime(46, when + 0.11);
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(gain, when + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, when + 0.17);
  o.connect(g).connect(bed());
  o.start(when);
  o.stop(when + 0.2);
}

function noiseFor(c) {
  if (!noiseBuffer) {
    const length = Math.floor(c.sampleRate * 0.5);
    noiseBuffer = c.createBuffer(1, length, c.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  }
  return noiseBuffer;
}

/** Hat: a sliver of filtered noise on the off-beats. */
function hatVoice(when, gain = 0.014) {
  const c = ac();
  const src = c.createBufferSource();
  src.buffer = noiseFor(c);
  const band = c.createBiquadFilter();
  band.type = 'highpass';
  band.frequency.value = 7200;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(gain, when + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, when + 0.05);
  src.connect(band).connect(g).connect(bed());
  src.start(when);
  src.stop(when + 0.07);
}

function scheduleStep(step, when) {
  const bedConfig = BEDS[musicMode];
  const bar = Math.floor(step / bedConfig.steps) % bedConfig.pad.length;
  const chord = bedConfig.pad[bar];
  const inBar = step % bedConfig.steps;
  const beat = 60 / bedConfig.bpm;

  if (musicMode === 'vault') {
    if (inBar === 0) {
      for (const freq of chord) padVoice(freq, when, beat * 3.6);
    }
    // A soft heartbeat on the beat and a shaker between them. The floor bed
    // used to float with no pulse at all - that is exactly what "no energy"
    // sounds like. It stays lighter than the feature: two kicks, not four.
    if (inBar === 0 || inBar === 4) {
      kickVoice(when, 0.03);
      bassVoice(chord[0] / 2, when, beat * 0.9);
    }
    if (inBar === 2 || inBar === 6) hatVoice(when, 0.008);
    if (inBar === 1 || inBar === 5) pluckVoice(chord[bedConfig.motif[inBar]] * 2, when);
    return;
  }

  // surge: quarter-note kick, off-beat hat, an eighth-note bass and a bright
  // arpeggio. Deliberately no slow pad — it would blur the pulse.
  if (inBar % 2 === 0) {
    kickVoice(when, inBar % 8 === 0 ? 0.075 : 0.05);
    bassVoice(chord[0] / 2, when, beat * 0.5, 0.055);
  } else {
    hatVoice(when);
  }
  pluckVoice(chord[bedConfig.motif[inBar]] * 2, when, 0.15, 0.013);
}

function musicTick() {
  const c = ac();
  const bedConfig = BEDS[musicMode];
  const stepLength = 30 / bedConfig.bpm;
  while (musicNext < c.currentTime + 0.9) {
    scheduleStep(musicStep, musicNext);
    musicStep = (musicStep + 1) % (bedConfig.steps * bedConfig.pad.length);
    musicNext += stepLength;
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

/**
 * Swap the bed. The feature calls this on the way in and on the way out: the
 * old bed fades, the phrase restarts so the tempo change lands on a downbeat,
 * and the new bed fades in. Repeating the same mode is a no-op.
 */
export function setMusicMode(mode) {
  const next = BEDS[mode] ? mode : 'vault';
  if (next === musicMode) return;
  musicMode = next;
  if (next !== 'surge') featureEnergy = 0;
  const c = ac();
  const g = bed();
  g.gain.cancelScheduledValues(c.currentTime);
  g.gain.setValueAtTime(g.gain.value, c.currentTime);
  g.gain.linearRampToValueAtTime(0.0001, c.currentTime + 0.2);
  musicStep = 0;
  musicNext = c.currentTime + 0.24;
  g.gain.linearRampToValueAtTime(bedLevel(), c.currentTime + 0.24 + 0.45);
}

/**
 * Inside the feature the bed tightens as the spins run: 0 at the first spin,
 * 1 at the last. It is a volume and density shift, never a pitch trick, so the
 * tune stays the same tune the whole way through.
 */
export function setFeatureEnergy(level) {
  featureEnergy = Math.max(0, Math.min(1, level));
  if (!bedGain) return;
  const c = ac();
  bedGain.gain.cancelScheduledValues(c.currentTime);
  bedGain.gain.setValueAtTime(bedGain.gain.value, c.currentTime);
  bedGain.gain.linearRampToValueAtTime(bedLevel(), c.currentTime + 0.7);
}

/** The vault door slamming: sub thump, a scrape of metal, a low swell. */
export function vaultDoorSound() {
  if (muted) return;
  thump(0.24);
  noiseBurst(0.1);
  tone(66, 0, 0.55, 0.055, 'sawtooth');
  tone(99, 0.07, 0.42, 0.035, 'triangle');
}

/** The feature closing: a short descending resolve, so the floor bed can return. */
export function featureDoneSound() {
  if (muted) return;
  [659, 523, 440, 330].forEach((freq, i) => tone(freq, i * 0.1, 0.34, 0.1, 'triangle'));
  tone(220, 0.1, 0.5, 0.06, 'sine');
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
