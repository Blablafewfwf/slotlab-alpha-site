// ---------------------------------------------------------------------------
// Onboarding: the three-step first-run tutorial.
//
// Pure state transitions only. No DOM, no storage, no timers, no randomness —
// so the whole flow can be tested exactly, and the app decides how a tip looks.
//
// Steps:
//   0  not started      -> welcome card
//   1  welcoming done   -> "press SPIN" tip, waiting for the first spin
//   2  first spin done  -> explain win/loss + bet, then count to three spins
//   3  three spins done -> "that is the basics" card, waiting for dismissal
//
// The help button is separate: it is always available and never changes this
// state. Auto-spin is treated as "skip the tips" because the player has chosen
// to hand the reels over.
// ---------------------------------------------------------------------------

export const TUTORIAL_KEY = 'slotlab.tutorial';
export const SPINS_TO_FINISH = 3;

export function emptyTutorial() {
  return { v: 1, done: false, step: 0, spins: 0 };
}

const VALID_STEPS = new Set([0, 1, 2, 3]);

/**
 * Repair anything that is not the shape above. A corrupt save must never be
 * able to trap a player in a modal or re-run the tutorial forever.
 */
export function normaliseTutorial(raw) {
  if (!raw || typeof raw !== 'object') return emptyTutorial();
  const done = raw.done === true;
  const step = done ? 3 : (VALID_STEPS.has(raw.step) ? raw.step : 0);
  const rawSpins = Number.isFinite(raw.spins) ? Math.floor(raw.spins) : 0;
  const spins = Math.min(SPINS_TO_FINISH, Math.max(0, rawSpins));
  return { v: 1, done, step, spins };
}

export function parseTutorial(text) {
  if (typeof text !== 'string' || text.trim() === '') return emptyTutorial();
  try {
    return normaliseTutorial(JSON.parse(text));
  } catch {
    return emptyTutorial();
  }
}

/** Which tip (if any) should be on screen at boot. */
export function bootTip(state) {
  if (state.done) return null;
  if (state.step === 0) return 'welcome';
  if (state.step === 1) return 'spin';
  if (state.step === 3) return 'done';
  return null;
}

/**
 * Apply one event. Returns the next state and the tip to show (or null).
 * Events: welcomeStart, welcomeSkip, spinStart, spinEnd {won}, tipDismiss.
 */
export function tutorialEvent(state, event, info = {}) {
  const next = { ...state };
  let show = null;

  switch (event) {
    case 'welcomeStart':
      if (!next.done) {
        next.step = 1;
        next.spins = 0;
        show = 'spin';
      }
      break;

    case 'welcomeSkip':
      next.done = true;
      next.step = 3;
      break;

    case 'spinStart':
      // The tip is hidden by the app; the state does not move.
      break;

    case 'spinEnd':
      if (next.done) break;
      if (next.step === 1) {
        next.spins = 1;
        next.step = 2;
        show = info.won ? 'firstWin' : 'firstLoss';
      } else if (next.step === 2) {
        next.spins = Math.min(SPINS_TO_FINISH, next.spins + 1);
        if (next.spins >= SPINS_TO_FINISH) {
          next.step = 3;
          show = 'done';
        }
      }
      break;

    case 'tipDismiss':
      if (next.step === 3) {
        next.done = true;
      }
      break;

    default:
      break;
  }

  if (!VALID_STEPS.has(next.step)) next.step = 3;
  return { state: next, show };
}
