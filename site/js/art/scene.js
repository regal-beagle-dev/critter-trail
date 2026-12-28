// The places: a meadow to walk through, the camp to come home to, and the sky over both.
//
// The meadow is three strips that repeat sideways, the far hills, the near hills and the
// ground, each as wide as it is drawn. Moved at different speeds they make the walk: the
// far hills barely shift, and the grass at the hero's feet slides by.

const INK = '#1d2136';

const tile = (width, height, inside) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" preserveAspectRatio="none">${inside}</svg>`;

/** A picture as an address a style sheet can use for a background. */
export const asBackground = (picture) => `url("data:image/svg+xml,${encodeURIComponent(picture)}")`;

/** The far hills: soft and pale, so they sit behind everything. */
export function farHills() {
  return tile(
    900,
    300,
    `<path d="M0 190 Q120 90 240 170 T470 150 T700 175 T900 190 L900 300 L0 300 Z" fill="#b9e3c6"/>
     <path d="M0 220 Q150 150 300 205 T600 195 T900 220 L900 300 L0 300 Z" fill="#a5d9b3"/>`,
  );
}

const tree = (x, y, size, leaf = '#4fa860', dark = '#3d8f4f') =>
  `<rect x="${x - size * 0.1}" y="${y - size * 0.55}" width="${size * 0.2}" height="${size * 0.6}" rx="${size * 0.06}" fill="#8a5a3c" stroke="${INK}" stroke-width="3"/>
   <circle cx="${x}" cy="${y - size * 0.95}" r="${size * 0.52}" fill="${leaf}" stroke="${INK}" stroke-width="3"/>
   <circle cx="${x - size * 0.18}" cy="${y - size * 1.08}" r="${size * 0.14}" fill="#fff" opacity="0.25"/>
   <path d="M${x - size * 0.3} ${y - size * 0.7} q${size * 0.3} ${size * 0.22} ${size * 0.62} ${size * 0.02}" fill="none" stroke="${dark}" stroke-width="3" stroke-linecap="round"/>`;

const bush = (x, y, size) =>
  `<path d="M${x - size} ${y} a${size * 0.5} ${size * 0.5} 0 0 1 ${size * 0.7} -${size * 0.45}
     a${size * 0.55} ${size * 0.55} 0 0 1 ${size * 0.9} 0 a${size * 0.45} ${size * 0.45} 0 0 1 ${size * 0.5} ${size * 0.45} Z"
     fill="#5fb86b" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;

/** The near hills, with a few trees and bushes on them. */
export function nearHills() {
  return tile(
    900,
    300,
    `<path d="M0 205 Q110 150 230 195 T480 180 T730 200 T900 205 L900 300 L0 300 Z" fill="#7fcf86"/>
     ${tree(120, 200, 70)}${tree(590, 192, 86, '#58b368')}${tree(660, 204, 54)}
     ${bush(330, 204, 34)}${bush(820, 212, 28)}
     <path d="M0 232 Q200 205 420 228 T900 232 L900 300 L0 300 Z" fill="#6cc474"/>`,
  );
}

const flower = (x, y, petal) =>
  `<path d="M${x} ${y} v-16" stroke="#2f7d45" stroke-width="3" stroke-linecap="round"/>
   ${[0, 72, 144, 216, 288]
     .map(
       (turn) =>
         `<circle cx="${x + 6 * Math.cos((turn * Math.PI) / 180)}" cy="${y - 20 + 6 * Math.sin((turn * Math.PI) / 180)}" r="4.5" fill="${petal}" stroke="${INK}" stroke-width="1.5"/>`,
     )
     .join('')}
   <circle cx="${x}" cy="${y - 20}" r="3.5" fill="#ffd43b" stroke="${INK}" stroke-width="1.5"/>`;

const tuft = (x, y) =>
  `<path d="M${x - 8} ${y} q2 -14 5 -1 q3 -18 6 0 q4 -12 6 1" fill="none" stroke="#2f8f4a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;

/** The ground: grass with a path along it, tufts and a few flowers. */
export function ground() {
  return tile(
    900,
    170,
    `<path d="M0 20 Q225 0 450 20 T900 20 L900 170 L0 170 Z" fill="#58b85e"/>
     <path d="M0 66 Q225 48 450 66 T900 66 L900 132 Q675 150 450 132 T0 132 Z" fill="#e9c98f"/>
     <path d="M0 66 Q225 48 450 66 T900 66" fill="none" stroke="#c9a567" stroke-width="4"/>
     <path d="M0 132 Q225 150 450 132 T900 132" fill="none" stroke="#c9a567" stroke-width="4"/>
     <ellipse cx="180" cy="102" rx="14" ry="6" fill="#d6b377"/><ellipse cx="560" cy="92" rx="18" ry="7" fill="#d6b377"/>
     <ellipse cx="760" cy="112" rx="11" ry="5" fill="#d6b377"/>
     ${tuft(60, 44)}${tuft(300, 36)}${tuft(520, 46)}${tuft(790, 40)}${tuft(140, 160)}${tuft(640, 164)}
     ${flower(230, 46, '#ff8fa3')}${flower(430, 40, '#fff')}${flower(700, 48, '#b197fc')}${flower(380, 166, '#ffa94d')}${flower(850, 162, '#ff8fa3')}`,
  );
}

/** A cloud, for the sky. */
export function cloud() {
  return `<svg viewBox="0 0 200 90" aria-hidden="true">
    <path d="M40 78 a30 30 0 0 1 6 -59 a40 40 0 0 1 74 -6 a32 32 0 0 1 44 34 a22 22 0 0 1 -6 31 Z"
      fill="#fff" stroke="#d5e6f7" stroke-width="4" stroke-linejoin="round"/>
  </svg>`;
}

/** The sun, with rays that turn slowly. */
export function sun() {
  const rays = Array.from({ length: 12 }, (_, at) => {
    const turn = (at * Math.PI) / 6;
    return `<path d="M${100 + 58 * Math.cos(turn)} ${100 + 58 * Math.sin(turn)} L${100 + 80 * Math.cos(turn)} ${100 + 80 * Math.sin(turn)}" stroke="#ffd43b" stroke-width="9" stroke-linecap="round"/>`;
  }).join('');
  return `<svg viewBox="0 0 200 200" aria-hidden="true">
    <g class="rays">${rays}</g>
    <circle cx="100" cy="100" r="46" fill="#ffe066" stroke="#f5b82e" stroke-width="5"/>
  </svg>`;
}

/** The moon: a crescent with a soft ring of light around it. */
export function moon() {
  return `<svg viewBox="0 0 200 200" aria-hidden="true">
    <mask id="moon-bite">
      <rect width="200" height="200" fill="#fff"/>
      <circle cx="128" cy="82" r="50" fill="#000"/>
    </mask>
    <circle class="ring" cx="100" cy="100" r="94" fill="#fff8d6" opacity="0.1"/>
    <circle class="ring" cx="100" cy="100" r="76" fill="#fff8d6" opacity="0.12"/>
    <circle cx="100" cy="100" r="58" fill="#fff3bf" mask="url(#moon-bite)"/>
    <circle cx="70" cy="112" r="7" fill="#f1e3a4" mask="url(#moon-bite)"/>
    <circle cx="86" cy="138" r="5" fill="#f1e3a4"/>
  </svg>`;
}

/** A butterfly, seen from above, with wings that flap. */
export function butterfly(color) {
  const wing = (side) =>
    `<g class="wing" style="transform-origin: 30px 26px">
      <path d="M30 24 C${30 + side * 12} 2 ${30 + side * 30} 6 ${30 + side * 25} 22 C${30 + side * 22} 30 ${30 + side * 10} 30 30 26 Z"
        fill="${color}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M30 27 C${30 + side * 10} 46 ${30 + side * 22} 44 ${30 + side * 20} 35 C${30 + side * 18} 29 ${30 + side * 8} 27 30 27 Z"
        fill="${color}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="${30 + side * 17}" cy="17" r="3.5" fill="#fff" opacity="0.7"/>
    </g>`;
  return `<svg viewBox="0 0 60 50" aria-hidden="true">${wing(-1)}${wing(1)}
    <path d="M30 14 V38" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
  </svg>`;
}

/** A sheet of falling rain, drawn once and repeated. It leans the way it falls: 1 across, 3 down. */
export function rain() {
  const drops = [
    [14, 6],
    [58, 30],
    [100, 14],
    [34, 76],
    [84, 92],
  ]
    .map(
      ([x, y]) =>
        `<path d="M${x} ${y} l-4 12" stroke="#dcefff" stroke-width="1.8" stroke-linecap="round"/>`,
    )
    .join('');
  return tile(120, 120, drops);
}

/** The camp's tent, with a flag that flaps. */
export function tent() {
  return `<svg viewBox="0 0 260 200" aria-hidden="true">
    <path d="M130 14 L246 186 L14 186 Z" fill="#ff8c5a" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M130 14 L186 186 L74 186 Z" fill="#ffb38a" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M130 70 L160 186 L100 186 Z" fill="#3b2a3d" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M130 14 v-12" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <path class="flag" style="transform-origin: 130px 11px" d="M130 2 l26 9 l-26 9 Z" fill="#ffd43b"
      stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  </svg>`;
}

// A flame is one shape that leans left, stands tall, and sinks, over and over. The three
// are drawn with the same turns in the same order, so one can melt into the next.
const FLAME = [
  'M60 98 C38 98 26 80 34 60 C40 44 52 38 54 10 C66 30 90 44 88 68 C87 86 78 98 60 98 Z',
  'M60 98 C40 98 30 82 36 62 C42 46 58 36 64 6 C70 30 86 46 86 66 C86 84 78 98 60 98 Z',
  'M60 98 C36 98 24 78 32 58 C38 44 48 40 50 18 C64 34 92 42 90 68 C89 86 80 98 60 98 Z',
];

// One tongue of the fire. Each starts on a different shape and takes its own time, so the
// fire never quite repeats.
function flame(fill, size, first, seconds, outline = '') {
  const shapes = [0, 1, 2, 3].map((at) => FLAME[(first + at) % FLAME.length]);
  return `<path d="${shapes[0]}" fill="${fill}" ${outline}
    transform="translate(60 98) scale(${size}) translate(-60 -98)">
    <animate attributeName="d" dur="${seconds}s" repeatCount="indefinite" calcMode="spline"
      keyTimes="0;0.33;0.66;1" keySplines=".4 0 .6 1;.4 0 .6 1;.4 0 .6 1" values="${shapes.join(';')}"/>
  </path>`;
}

const EMBERS = [
  [46, 2.6, -18, 0],
  [58, 2.1, 10, -0.7],
  [70, 2.4, 22, -1.5],
  [64, 1.8, -8, -2.1],
  [52, 2.2, 14, -2.8],
  [74, 1.9, -20, -3.4],
];

const stone = (x, y, size = 1) =>
  `<ellipse cx="${x}" cy="${y}" rx="${10 * size}" ry="${7 * size}" fill="#a7afbd" stroke="${INK}" stroke-width="3.5"/>
   <path d="M${x - 5 * size} ${y - 2.5 * size} q${4 * size} -${3 * size} ${8 * size} -1" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0.5"/>`;

const log = (turn, fill) =>
  `<g transform="rotate(${turn} 60 98)">
    <rect x="14" y="90" width="92" height="16" rx="8" fill="${fill}" stroke="${INK}" stroke-width="4"/>
    <ellipse cx="${turn > 0 ? 100 : 20}" cy="98" rx="4" ry="5.5" fill="#e0b184" stroke="${INK}" stroke-width="2.5"/>
  </g>`;

/**
 * The campfire: logs in a ring of stones, flames that change shape, embers that float up,
 * a wisp of smoke and a glow.
 */
export function campfire() {
  const embers = EMBERS.map(
    ([x, lasts, drift, late]) =>
      `<circle class="ember" cx="${x}" cy="62" r="2.6" fill="#ffd43b"
        style="--drift: ${drift}px; animation-duration: ${lasts}s; animation-delay: ${late}s"/>`,
  ).join('');
  const smoke = [0, -1.6, -3.2]
    .map(
      (late, at) =>
        `<circle class="smoke" cx="${56 + at * 5}" cy="14" r="9" fill="#fff" style="animation-delay: ${late}s"/>`,
    )
    .join('');
  return `<svg viewBox="0 0 120 120" aria-hidden="true">
    <defs>
      <radialGradient id="fire-glow">
        <stop offset="0" stop-color="#ffd27a" stop-opacity="0.75"/>
        <stop offset="1" stop-color="#ffd27a" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <circle class="glow" cx="60" cy="74" r="74" fill="url(#fire-glow)"/>
    <ellipse cx="60" cy="110" rx="50" ry="8" fill="${INK}" opacity="0.18"/>
    ${stone(26, 100, 0.8)}${stone(94, 100, 0.8)}
    ${smoke}
    ${log(11, '#8a5a3c')}
    <g class="flames" style="transform-origin: 60px 98px">
      ${flame('#f76707', 1, 0, 1.3, `stroke="${INK}" stroke-width="4" stroke-linejoin="round"`)}
      ${flame('#ff922b', 0.8, 1, 0.9)}
      ${flame('#ffd43b', 0.56, 2, 0.7)}
      ${flame('#fff3bf', 0.3, 0, 0.55)}
    </g>
    ${log(-11, '#a0694a')}
    <ellipse class="coals" cx="60" cy="97" rx="20" ry="4.5" fill="#ff6b35"/>
    ${stone(16, 110)}${stone(38, 115)}${stone(60, 117)}${stone(82, 115)}${stone(104, 110)}
    ${embers}
  </svg>`;
}
