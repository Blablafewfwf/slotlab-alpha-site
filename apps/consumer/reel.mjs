// ---------------------------------------------------------------------------
// Reel animation: a column of cells in a tall strip that translates down.
// Vanilla JS, no deps, no animation libs.
//
// The strip is built with the final 3 symbols at the top and random filler after.
// It begins scrolled down the strip, then translates back to zero so symbols move
// down through the window and the already-decided result settles into view.
// ---------------------------------------------------------------------------

export const REEL_COUNT = 5;
export const REEL_ROWS = 3;
const FILLER = 8; // extra filler cells beyond the visible 3

/**
 * How many scatters each reel is showing, for the stop sound. Counts the whole
 * column, not the middle cell: a scatter in the top or bottom row is still a
 * scatter and must ring like one.
 */
export function scatterCountPerColumn(grid, scatter = 'SCATTER') {
  return grid.map((col) => col.filter((s) => s === scatter).length);
}

export function glyphFor(sym) {
  switch (sym) {
    case '10': return '10';
    case 'J': return 'J';
    case 'Q': return 'Q';
    case 'K': return 'K';
    case 'A': return 'A';
    case 'GEM': return '◆';
    case 'CROWN': return '♛';
    case 'SEVEN': return '7';
    case 'WILD': return 'WILD';
    case 'SCATTER': return '✦';
    default: return '10';
  }
}

/** Render an original local symbol asset, keeping text labels in the UI layer. */
export function symbolMarkupFor(sym) {
  const files = {
    GEM: 'symbol-gem.webp',
    CROWN: 'symbol-crown.webp',
    SCATTER: 'symbol-scatter.webp',
    WILD: 'symbol-wild.webp',
    SEVEN: 'symbol-7.webp',
    A: 'symbol-a.webp',
    K: 'symbol-k.webp',
    Q: 'symbol-q.webp',
    J: 'symbol-j.webp',
    10: 'symbol-10.webp',
  };
  const file = files[sym];
  if (!file) return `<span class="glyph">${glyphFor(sym)}</span>`;
  const label = sym === 'WILD' ? '<b class="symbol-label">WILD</b>' : '';
  // WebP at 256px: the art is drawn at ~44-70px, so this keeps it crisp on
  // retina screens while staying ~20 KB instead of ~300 KB.
  return `<span class="glyph glyph-art" data-art-symbol="${sym}"><img class="symbol-img" src="assets/${file}" alt="" width="256" height="256" decoding="async" draggable="false">${label}</span>`;
}

export function randomSymbol() {
  const pool = ['10', 'J', 'Q', 'K', 'A', 'GEM', 'CROWN', 'SEVEN', 'WILD', 'SCATTER'];
  return pool[Math.floor(Math.random() * pool.length)];
}

export function createReel(reelEl) {
  const strip = reelEl.querySelector('.strip');
  if (!strip) throw new Error('reel element must contain a .strip child');
  const cells = [];
  for (let row = 0; row < REEL_ROWS; row++) {
    const c = document.createElement('div');
    c.className = 'cell';
    c.dataset.row = String(row);
    strip.appendChild(c);
    cells.push(c);
  }
  for (let i = 0; i < FILLER; i++) {
    const f = document.createElement('div');
    f.className = 'cell';
    f.dataset.row = String(REEL_ROWS + i);
    strip.appendChild(f);
  }
  const state = { reel: reelEl, strip, cells };
  state.cellPx = () => reelEl.clientHeight / REEL_ROWS;
  return state;
}

function renderCells(reelState, symbols) {
  const { strip, cells } = reelState;
  strip.replaceChildren();
  for (let row = 0; row < REEL_ROWS; row++) {
    const s = symbols[row] ?? '10';
    const c = document.createElement('div');
    c.className = 'cell';
    c.dataset.row = String(row);
    c.dataset.sym = s;
    c.innerHTML = symbolMarkupFor(s);
    cells[row].classList.add('cell-' + s.toLowerCase());
    cells[row].dataset.sym = s;
    cells[row].innerHTML = c.innerHTML;
    cells[row].style.height = `${reelState.cellPx()}px`;
    cells[row].classList.toggle('hit', false);
    cells[row].classList.toggle('hit-scatter', false);
    strip.appendChild(cells[row]);
  }
}

/**
 * Draw a static grid without animating. The machine is never blank: this paints
 * the reels at rest on load, so the first thing you see is a slot machine.
 */
export function paintGrid(reelState, symbols) {
  renderCells(reelState, symbols);
  reelState.reel.classList.remove('spinning');
  reelState.strip.style.transition = 'none';
  reelState.strip.style.transform = 'translateY(0px)';
}

/** A decorative grid for the machine at rest. Not a paid outcome. */
export function decorativeGrid() {
  return [randomSymbol(), randomSymbol(), randomSymbol()];
}

export function spinReel(reelState, finalSymbols, { duration = 620, delay = 0, onStop = null } = {}) {
  const { reel, strip, cells } = reelState;
  reel.classList.add('spinning');

  // Put the true result at the top of the strip, with random filler after it.
  // Starting offset hides the result; translating back to 0 makes symbols travel
  // down through the window and lets the actual result settle into view.
  const seq = [...finalSymbols];
  for (let i = 0; i < REEL_ROWS + FILLER; i++) seq.push(randomSymbol());

  strip.replaceChildren();
  seq.forEach((s) => {
    const c = document.createElement('div');
    c.className = 'cell';
    c.dataset.row = String(strip.children.length);
    c.dataset.sym = s;
    c.innerHTML = symbolMarkupFor(s);
    strip.appendChild(c);
  });

  const cellPx = reelState.cellPx();
  const travel = (REEL_ROWS + FILLER) * cellPx;
  strip.style.transition = 'none';
  strip.style.transform = `translateY(-${travel}px)`;
  void strip.offsetHeight;
  strip.style.transition = `transform ${duration}ms cubic-bezier(.12,.7,.24,1) ${delay}ms`;
  strip.style.transform = 'translateY(0px)';

  return new Promise((resolve) => {
    setTimeout(() => {
      renderCells(reelState, finalSymbols);
      reel.classList.remove('spinning');
      strip.style.transition = 'none';
      strip.style.transform = 'translateY(0px)';
      // A 40 ms settle: the reel lands instead of stopping dead. Motion only;
      // reduced-motion users never see it because the CSS is switched off.
      reel.classList.add('settled');
      setTimeout(() => reel.classList.remove('settled'), 200);
      onStop?.();
      resolve();
    }, delay + duration + 40);
  });
}

/**
 * Spin every reel. `slowLast` stretches the final reel and delays its landing —
 * used only when the result already contains the thing the player is hoping for
 * (a real feature trigger), never to fake a near-miss.
 */
export async function spinAll(reels, grids, { duration = 620, stagger = 80, slowLast = 0, onReelStop = null } = {}) {
  const states = reels.map((el) => createReel(el));
  const promises = states.map((st, i) => {
    const last = i === reels.length - 1;
    const d = duration - i * stagger * 0.4 + (last ? slowLast : 0);
    const delay = i * stagger + (last ? slowLast * 0.4 : 0);
    const onStop = onReelStop ? () => onReelStop(i, grids[i]?.[1]) : null;
    return spinReel(st, grids[i], { duration: d, delay, onStop }).then(() => st);
  });
  await Promise.all(promises);
  return states;
}
