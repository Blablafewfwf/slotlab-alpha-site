// ---------------------------------------------------------------------------
// Unit 7's face, as inline SVG.
//
// One layered drawing, no image files: the flame, the crown, the face and the
// eyes are separate groups, so the UI can swap an expression (or an eye
// colour) without loading anything. It is deliberately the same character as
// the standalone preview in dev/, simplified for a 34 px bar.
//
// The maths never imports this. It is presentation only.
// ---------------------------------------------------------------------------

/** Eye colours. Teal is the default and is always owned. The rest are shop stock. */
export const EYE_COLORS = Object.freeze({
  teal: { i18n: 'shop.eye.teal', fill: '#3fe6c8', price: 0 },
  ice: { i18n: 'shop.eye.ice', fill: '#9fe9ff', price: 500 },
  violet: { i18n: 'shop.eye.violet', fill: '#b48cff', price: 800 },
  amber: { i18n: 'shop.eye.amber', fill: '#ffb020', price: 1200 },
});

export const DEFAULT_EYES = 'teal';

/** The iris colour for an id, falling back to the default. */
export function irisFor(id) {
  return EYE_COLORS[id]?.fill ?? EYE_COLORS[DEFAULT_EYES].fill;
}

/**
 * The mascot markup.
 * @param {{ eyes?: string, className?: string }} opts
 */
export function mascotSVG({ eyes = DEFAULT_EYES, className = '' } = {}) {
  const iris = irisFor(eyes);
  const cls = ['u7', className].filter(Boolean).join(' ');
  return `<svg class="${cls}" viewBox="0 0 120 120" role="img" aria-label="Unit 7" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="u7-flame" x1="0" y1="0" x2=".35" y2="1">
      <stop offset="0%" stop-color="#8ff7ff"/>
      <stop offset="40%" stop-color="#3fd6e8"/>
      <stop offset="72%" stop-color="#4f8ef0"/>
      <stop offset="100%" stop-color="#6c56c9"/>
    </linearGradient>
    <radialGradient id="u7-core">
      <stop offset="0%" stop-color="#e8fffb" stop-opacity=".92"/>
      <stop offset="55%" stop-color="#b9fff2" stop-opacity=".42"/>
      <stop offset="100%" stop-color="#3fe6c8" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="u7-face" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#9ff4ff"/>
      <stop offset="60%" stop-color="#54d0f7"/>
      <stop offset="100%" stop-color="#2f8fe0"/>
    </linearGradient>
    <linearGradient id="u7-gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ffe9b5"/>
      <stop offset="55%" stop-color="#e0b25c"/>
      <stop offset="100%" stop-color="#a97c2e"/>
    </linearGradient>
    <linearGradient id="u7-gem" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#e6d3ff"/>
      <stop offset="50%" stop-color="#a97bff"/>
      <stop offset="100%" stop-color="#6a3fd0"/>
    </linearGradient>
  </defs>

  <g class="u7-ring">
    <ellipse cx="60" cy="76" rx="43" ry="9.5" fill="none" stroke="#f0c46a" stroke-width="1.4" opacity=".38"/>
    <circle cx="103" cy="76" r="2" fill="#ffe9a8" opacity=".85"/>
  </g>

  <g class="u7-body">
    <path class="u7-lick-l" d="M 38 60 C 27 57 20 66 22 77 C 30 77 37 69 38 60 Z" fill="url(#u7-flame)"/>
    <path class="u7-lick-r" d="M 82 60 C 93 57 100 66 98 77 C 90 77 83 69 82 60 Z" fill="url(#u7-flame)"/>
    <path class="u7-flame" d="M 60 14 C 71 28 85 42 85 63 C 85 85 74 101 60 101 C 46 101 35 85 35 63 C 35 42 49 28 60 14 Z"
          fill="url(#u7-flame)"/>
    <path d="M 60 32 C 69 43 76 54 76 66 C 76 81 69 91 60 91 C 51 91 44 81 44 66 C 44 54 51 43 60 32 Z"
          fill="url(#u7-core)" opacity=".85"/>

    <g class="u7-head">
      <ellipse cx="60" cy="58" rx="22" ry="20" fill="url(#u7-face)"/>
      <ellipse cx="60" cy="58" rx="22" ry="20" fill="none" stroke="#1d5fa8" stroke-width=".8" opacity=".45"/>

      <g class="u7-crown">
        <path d="M 41 42 L 45 29 L 53 35 L 60 23 L 67 35 L 75 29 L 79 42 Z" fill="url(#u7-gold)"
              stroke="url(#u7-gold)" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M 41 42 L 79 42 L 77 45.5 L 43 45.5 Z" fill="#b8842f"/>
        <path class="u7-gem" d="M 60 25 L 64.5 31 L 60 37 L 55.5 31 Z" fill="url(#u7-gem)"/>
      </g>

      <g class="u7-brows" fill="none" stroke="#33518a" stroke-width="2.4" stroke-linecap="round">
        <path class="u7-brow-l" d="M 45.5 47.5 Q 51 44.8 56.5 47.2"/>
        <path class="u7-brow-r" d="M 74.5 47.5 Q 69 44.8 63.5 47.2"/>
      </g>

      <g class="u7-look">
        <g class="u7-eyes">
          <ellipse cx="51" cy="58" rx="5.9" ry="6.3" fill="#fffaf0" stroke="#1e3a6a" stroke-width="1"/>
          <ellipse cx="69" cy="58" rx="5.9" ry="6.3" fill="#fffaf0" stroke="#1e3a6a" stroke-width="1"/>
          <ellipse class="u7-iris" cx="51" cy="58.4" rx="4.5" ry="5.2" fill="${iris}"/>
          <ellipse class="u7-iris" cx="69" cy="58.4" rx="4.5" ry="5.2" fill="${iris}"/>
          <ellipse cx="51" cy="58.8" rx="2.7" ry="3.9" fill="#2a1405"/>
          <ellipse cx="69" cy="58.8" rx="2.7" ry="3.9" fill="#2a1405"/>
          <circle cx="49.3" cy="54.9" r="2" fill="#fff"/>
          <circle cx="67.3" cy="54.9" r="2" fill="#fff"/>
        </g>
        <g class="u7-eyes-happy" fill="none" stroke="#1e3a6a" stroke-width="2.6" stroke-linecap="round">
          <path d="M 47 60 Q 51 55 55 60"/>
          <path d="M 65 60 Q 69 55 73 60"/>
        </g>
        <g class="u7-eyes-sad" fill="none" stroke="#1e3a6a" stroke-width="2.6" stroke-linecap="round">
          <path d="M 47 57 Q 51 61.5 55 57"/>
          <path d="M 65 57 Q 69 61.5 73 57"/>
        </g>
      </g>

      <g class="u7-mouth">
        <path d="M 54.5 67 Q 60 73 65.5 67 Q 60 68.8 54.5 67 Z" fill="#3a1a4e"/>
        <path d="M 57 70 Q 60 72.4 63 70 Q 60 71.6 57 70 Z" fill="#d98ad8"/>
      </g>
    </g>
  </g>
</svg>`;
}
