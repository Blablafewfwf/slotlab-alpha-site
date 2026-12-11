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

export function setMuted(m) { muted = m; }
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
