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

const pine = (x, y, size) =>
  `<path d="M${x} ${y - size} l${size * 0.34} ${size * 0.5} h-${size * 0.14} l${size * 0.3} ${size * 0.5} h-${size} l${size * 0.3} -${size * 0.5} h-${size * 0.14} Z" fill="#93cfa4"/>`;

/** The far hills: soft and pale, so they sit behind everything, with pines a long way off. */
export function farHills() {
  return tile(
    900,
    300,
    `${pine(96, 142, 26)}${pine(122, 138, 34)}${pine(150, 146, 24)}
     ${pine(548, 118, 28)}${pine(580, 110, 38)}${pine(612, 118, 26)}${pine(800, 180, 24)}
     <path d="M0 190 Q120 90 240 170 T470 150 T700 175 T900 190 L900 300 L0 300 Z" fill="#b9e3c6"/>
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

// An oak's crown, as lumps: where each is, how big, and whether it catches the light.
const CROWN = [
  [-0.5, -0.98, 0.21, false],
  [0.52, -0.96, 0.21, false],
  [-0.33, -0.84, 0.27, false],
  [0.34, -0.86, 0.27, false],
  [0, -0.96, 0.35, false],
  [-0.22, -1.17, 0.25, true],
  [0.22, -1.19, 0.26, true],
  [0, -1.3, 0.2, true],
];

// An oak: a thick trunk that forks, under a wide crown of lumps. Unless it is to hold
// still, the crown sways from where the trunk forks, each oak in its own time.
function oak(x, y, size, sways, seconds) {
  const at = (across, up) => `${(x + across * size).toFixed(1)} ${(y + up * size).toFixed(1)}`;
  const lumps = (grow, fill) =>
    CROWN.map(
      ([across, up, r, lit]) =>
        `<circle cx="${(x + across * size).toFixed(1)}" cy="${(y + up * size).toFixed(1)}" r="${(r * size + grow).toFixed(1)}" fill="${fill ?? (lit ? '#5db56b' : '#3f9454')}"/>`,
    ).join('');
  const sway = sways
    ? `<animateTransform attributeName="transform" type="rotate" dur="${seconds}s" repeatCount="indefinite"
        calcMode="spline" keyTimes="0;0.5;1" keySplines=".4 0 .6 1;.4 0 .6 1"
        values="-1.6 ${at(0, -0.5)};1.6 ${at(0, -0.5)};-1.6 ${at(0, -0.5)}"/>`
    : '';
  return `<path d="M${at(-0.2, 0)} Q${at(-0.08, -0.22)} ${at(-0.1, -0.45)} L${at(-0.32, -0.7)} L${at(-0.2, -0.76)}
      L${at(-0.02, -0.54)} L${at(0.16, -0.78)} L${at(0.28, -0.7)} L${at(0.1, -0.44)} Q${at(0.08, -0.22)} ${at(0.22, 0)} Z"
      fill="#8a5a3c" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M${at(-0.03, -0.08)} q${size * 0.04} -${size * 0.1} 0 -${size * 0.2}" fill="none" stroke="#6f452c"
      stroke-width="2.5" stroke-linecap="round"/>
    <g>${sway}${lumps(3, INK)}${lumps(0)}
      <path d="M${at(-0.36, -1.22)} q${size * 0.12} -${size * 0.12} ${size * 0.28} -${size * 0.1}" fill="none"
        stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.3"/>
      <path d="M${at(-0.42, -0.8)} q${size * 0.16} ${size * 0.12} ${size * 0.36} ${size * 0.02} M${at(0.12, -0.78)} q${size * 0.14} ${size * 0.1} ${size * 0.3} 0"
        fill="none" stroke="#2f7d45" stroke-width="3" stroke-linecap="round"/>
    </g>`;
}

/**
 * The near hills, with oaks, smaller trees and bushes on them. The oaks sway, unless the
 * picture is to hold `still`.
 */
export function nearHills(still = false) {
  return tile(
    900,
    300,
    `<path d="M0 205 Q110 150 230 195 T480 180 T730 200 T900 205 L900 300 L0 300 Z" fill="#7fcf86"/>
     ${tree(262, 200, 44, '#58b368')}${oak(132, 202, 82, !still, 5.5)}
     ${tree(748, 206, 50)}${oak(600, 196, 104, !still, 7)}
     ${bush(396, 204, 34)}${bush(836, 212, 28)}${bush(40, 212, 24)}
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

const flag = (x, y, color = '#ffd43b') =>
  `<path d="M${x} ${y + 12} v-12" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
   <path class="flag" style="transform-origin: ${x}px ${y + 9}px" d="M${x} ${y} l26 9 l-26 9 Z" fill="${color}"
     stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;

// A ridge tent: two slopes of orange canvas and a dark way in.
const ridgeTent = () =>
  `<path d="M130 14 L246 186 L14 186 Z" fill="#ff8c5a" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
   <path d="M130 14 L186 186 L74 186 Z" fill="#ffb38a" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
   <path d="M130 70 L160 186 L100 186 Z" fill="#3b2a3d" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
   ${flag(130, 2)}`;

// A dome tent: blue, round, with seams from the top and an arch to crawl through.
const domeTent = () =>
  `<path d="M16 186 C16 84 70 40 130 40 C190 40 244 84 244 186 Z" fill="#4dabf7" stroke="${INK}" stroke-width="5"
     stroke-linejoin="round"/>
   <path d="M130 40 C98 84 86 132 84 186 L176 186 C174 132 162 84 130 40 Z" fill="#74c0fc"/>
   <path d="M130 40 C98 84 86 132 84 186 M130 40 C162 84 174 132 176 186" fill="none" stroke="${INK}" stroke-width="4"/>
   <path d="M102 186 C102 142 114 122 130 122 C146 122 158 142 158 186 Z" fill="#22304a" stroke="${INK}" stroke-width="5"
     stroke-linejoin="round"/>
   <path d="M40 120 Q52 78 86 58" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.35"/>
   ${flag(130, 28, '#ff8fa3')}`;

// A bell tent: a striped cone of a roof over striped walls, like a tent at a fair.
function bellTent() {
  const RED = '#ff6b6b';
  const CREAM = '#fff4e6';
  const rim = [20, 64, 108, 152, 196, 240];
  const top = [34, 72.4, 110.8, 149.2, 187.6, 226];
  const foot = [40, 76, 112, 148, 184, 220];
  const roof = rim
    .slice(1)
    .map((x, at) => `<path d="M130 22 L${rim[at]} 112 L${x} 112 Z" fill="${at % 2 === 0 ? RED : CREAM}"/>`)
    .join('');
  const walls = top
    .slice(1)
    .map(
      (x, at) =>
        `<path d="M${top[at]} 112 L${x} 112 L${foot[at + 1]} 186 L${foot[at]} 186 Z" fill="${at % 2 === 0 ? CREAM : RED}"/>`,
    )
    .join('');
  const frill = Array.from({ length: 10 }, (_, at) => `q11 16 22 0`).join(' ');
  return `${walls}
   <path d="M34 112 L226 112 L220 186 L40 186 Z" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
   <path d="M112 186 V152 Q130 128 148 152 V186 Z" fill="#3b2a3d" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
   ${roof}
   <path d="M130 22 L240 112 L20 112 Z" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
   <path d="M20 112 ${frill} Z" fill="#ffd43b" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
   ${flag(130, 10, '#4dabf7')}`;
}

const TENTS = { ridge: ridgeTent, dome: domeTent, bell: bellTent };

/** The camp's tent, of the kind the player pitched, with a flag that flaps. */
export function tent(kind = 'ridge') {
  return `<svg viewBox="0 0 260 200" aria-hidden="true">${(TENTS[kind] ?? ridgeTent)()}</svg>`;
}

/**
 * A cover for a rainy day: a striped sheet slung between two poles, wide enough for the
 * whole camp. It stretches to whatever room it is given, and its lines keep their weight.
 */
export function cover() {
  const line = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" vector-effect="non-scaling-stroke"`;
  const band = (from, to) =>
    `<path d="M${from} ${50 + sag(from)} L${to} ${50 + sag(to)} L${to + (to - 300) * 0.065} ${96 + sag(to) * 1.17} L${from + (from - 300) * 0.065} ${96 + sag(from) * 1.17} Z" fill="#96f2d7"/>`;
  return `<svg viewBox="0 0 600 300" preserveAspectRatio="none" aria-hidden="true">
    <path d="M24 50 L-8 292 M576 50 L608 292" fill="none" stroke="${INK}" stroke-width="3" vector-effect="non-scaling-stroke"/>
    <rect x="33" y="52" width="12" height="240" rx="5" fill="#a0694a" ${line}/>
    <rect x="555" y="52" width="12" height="240" rx="5" fill="#a0694a" ${line}/>
    <path d="M24 50 Q300 96 576 50 L594 96 Q300 150 6 96 Z" fill="#20c997" ${line}/>
    ${band(90, 150)}${band(210, 270)}${band(330, 390)}${band(450, 510)}
    <path d="M24 50 Q300 96 576 50 L594 96 Q300 150 6 96 Z" fill="none" ${line}/>
    <circle class="drip" cx="8" cy="102" r="4" fill="#dcefff"/>
    <circle class="drip late" cx="592" cy="102" r="4" fill="#dcefff"/>
  </svg>`;
}

// How far the sheet hangs down at a place along it: nothing at the poles, most in the middle.
function sag(x) {
  const along = (x - 24) / 552;
  return 46 * 2 * along * (1 - along);
}

/** An umbrella for the hero's hand, drawn on the same canvas as the arcade's avatars. */
export function umbrella() {
  return `<svg class="umbrella" viewBox="0 0 240 320" aria-hidden="true">${brolly}</svg>`;
}

// The umbrella's handle ends at the hand of a player standing at rest.
const ribs = [116, 146, 176, 206, 236].map((x) => `M176 -22 L${x} 40`).join(' ');
const brolly = `
    <path d="M176 36 V212 q0 16 -14 16" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
    <path d="M176 36 V212 q0 16 -14 16" fill="none" stroke="#ffd43b" stroke-width="4" stroke-linecap="round"/>
    <path d="M56 40 Q176 -84 296 40 Q266 24 236 40 Q206 24 176 40 Q146 24 116 40 Q86 24 56 40 Z" fill="#ff6b6b"
      stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <path d="${ribs}" fill="none" stroke="#e03131" stroke-width="3"/>
    <path d="M96 12 Q124 -22 160 -30" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.4"/>
    <circle cx="176" cy="-24" r="6" fill="#ffd43b" stroke="${INK}" stroke-width="4"/>`;

/**
 * The same umbrella for a hand to hold: upright, with the grip where 0,0 is, which is how
 * the arcade's moving player is handed things.
 */
export const umbrellaInHand = () => `<g transform="translate(-176 -216)">${brolly}</g>`;

/** A small bird, flying to the right, with a wing that beats. */
export function bird(color = '#4dabf7') {
  return `<svg viewBox="0 0 60 44" aria-hidden="true">
    <path d="M8 24 l-8 -6 l10 -1 Z" fill="${color}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <ellipse cx="28" cy="24" rx="19" ry="13" fill="${color}" stroke="${INK}" stroke-width="3"/>
    <path d="M46 20 l12 3 l-12 5 Z" fill="#ffa94d" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="38" cy="20" r="3" fill="${INK}"/>
    <ellipse cx="26" cy="30" rx="9" ry="5" fill="#fff" opacity="0.5"/>
    <path class="wing" style="transform-origin: 26px 22px" d="M16 22 Q18 2 36 6 Q31 15 36 24 Z" fill="${color}"
      stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  </svg>`;
}

// The line the arena is split along, from its top left corner to its bottom right, as shares
// of its size. The same turns cut the picture and the light that falls on the far half.
export const SEAM = [
  [0, 0],
  [20, 13],
  [15, 24],
  [42, 37],
  [36, 49],
  [63, 60],
  [57, 72],
  [84, 83],
  [79, 93],
  [100, 100],
];

// The small things a canvas is strewn with, each drawn on a 24 by 24 square.
const MOTIFS = {
  dot: (color) => `<circle cx="12" cy="12" r="9" fill="${color}"/>`,
  ring: (color) => `<ellipse cx="12" cy="12" rx="10" ry="6" fill="none" stroke="${color}" stroke-width="3"/>`,
  bubble: (color) =>
    `<circle cx="12" cy="12" r="9" fill="none" stroke="${color}" stroke-width="3"/><circle cx="8.5" cy="8.5" r="2.2" fill="${color}"/>`,
  shard: (color) => `<path d="M12 1 L20 14 L12 23 L4 14 Z" fill="${color}"/>`,
  leaf: (color) => `<path d="M3 20 Q3 5 21 3 Q21 19 3 20 Z" fill="${color}"/>`,
  tile: (color) => `<rect x="3" y="3" width="18" height="18" rx="3" fill="${color}"/>`,
  cloudlet: (color) => `<path d="M5 19 a5 5 0 0 1 1 -10 a6 6 0 0 1 11 -1 a5 5 0 0 1 1 11 Z" fill="${color}"/>`,
  drop: (color) => `<path d="M12 2 Q20 13 20 16 A8 8 0 0 1 4 16 Q4 13 12 2 Z" fill="${color}"/>`,
  hex: (color) => `<path d="M12 2 L21 7 V17 L12 22 L3 17 V7 Z" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round"/>`,
  seed: (color) => `<path d="M12 3 Q19 13 12 21 Q5 13 12 3 Z" fill="${color}"/>`,
  flame: (color) => `<path d="M12 1 C16 8 21 11 19 17 C17 23 7 23 5 17 C3 12 9 9 12 1 Z" fill="${color}"/>`,
  star: (color) => `<path d="M12 1 l3 7.5 l8 0.8 l-6 5.4 l1.8 7.8 l-6.8 -4.2 l-6.8 4.2 l1.8 -7.8 l-6 -5.4 l8 -0.8 Z" fill="${color}"/>`,
  petal: (color) => `<ellipse cx="12" cy="12" rx="5" ry="10" fill="${color}"/>`,
  flake: (color) =>
    `<path d="M12 2 V22 M2 12 H22 M5 5 L19 19 M19 5 L5 19" stroke="${color}" stroke-width="2.6" stroke-linecap="round"/>`,
};

// Each kind of critter's own canvas, for the far half of the arena: the color it is near
// the bolt and far from it, the color of its light, and what it is strewn with.
const CANVASES = {
  ladybug: { near: '#a3262f', far: '#3d0c14', light: '#ffa8a8', motif: 'dot', strewn: ['#1d2136'] },
  frog: { near: '#237a4b', far: '#0b2e22', light: '#b2f2bb', motif: 'ring', strewn: ['#8ce99a'] },
  starfish: { near: '#0f5c9c', far: '#06203f', light: '#ffd8a8', motif: 'bubble', strewn: ['#a5d8ff'] },
  rock: { near: '#56627a', far: '#1f2533', light: '#e9ecef', motif: 'shard', strewn: ['#adb5bd'] },
  tree: { near: '#2f7a42', far: '#0f2b1a', light: '#d8f5a2', motif: 'leaf', strewn: ['#8ce99a', '#ffc2d4'] },
  robot: { near: '#43358c', far: '#16123a', light: '#d0bfff', motif: 'tile', strewn: ['#9f8cf0', '#ffd43b'] },
  crystal: { near: '#8a2379', far: '#2a0a33', light: '#ffc4de', motif: 'shard', strewn: ['#ff9ecb', '#ffe0ee'] },
  cloud: { near: '#52688a', far: '#1c2740', light: '#e7f5ff', motif: 'cloudlet', strewn: ['#dbe4ff'] },
  drop: { near: '#1767b0', far: '#0a2548', light: '#a5d8ff', motif: 'drop', strewn: ['#74c0fc'] },
  bee: { near: '#b4700c', far: '#3d2306', light: '#ffe066', motif: 'hex', strewn: ['#ffd43b'] },
  octopus: { near: '#0c7887', far: '#062b36', light: '#99e9f2', motif: 'bubble', strewn: ['#66d9e8'] },
  melon: { near: '#a3243f', far: '#1f4d2a', light: '#ffc9c9', motif: 'seed', strewn: ['#1d2136'] },
  flame: { near: '#b8300c', far: '#3a0d05', light: '#ffd43b', motif: 'flame', strewn: ['#ff922b', '#ffd43b'] },
  mushroom: { near: '#74229a', far: '#250a36', light: '#eebefa', motif: 'dot', strewn: ['#fff4e6'] },
  moon: { near: '#22337f', far: '#0a0f33', light: '#fff3bf', motif: 'star', strewn: ['#ffe58f'] },
  snail: { near: '#6a23ad', far: '#1a0b3d', light: '#ff8be0', motif: 'tile', strewn: ['#ff8fa3', '#74c0fc', '#ffd43b', '#b197fc'] },
  sunflower: { near: '#b07d0c', far: '#4a3205', light: '#fff3bf', motif: 'petal', strewn: ['#ffd43b'] },
  snowman: { near: '#2f76ad', far: '#0d2a48', light: '#e7f5ff', motif: 'flake', strewn: ['#d0ebff'] },
  bat: { near: '#352d78', far: '#0c0a26', light: '#d0bfff', motif: 'star', strewn: ['#9aa0f0'] },
};

const PLAIN = { near: '#5f1f9c', far: '#1a0b3d', light: '#ffe066', motif: 'star', strewn: ['#ffe066'] };

/** A kind of critter's canvas: its light, and the things it is strewn with, one for each color. */
export function canvasOf(kind) {
  const { light, motif, strewn } = CANVASES[kind] ?? PLAIN;
  return {
    light,
    strewn: strewn.map((color) => `<svg viewBox="0 0 24 24" aria-hidden="true">${MOTIFS[motif](color)}</svg>`),
  };
}

/**
 * The arena, where a critter is captured: a dark place in two halves with a bolt of light
 * between them. The near half, below, is the hero's. The far half, above, is the critter's,
 * and is painted in that kind of critter's colors.
 */
export function arena(kind) {
  const { near, far, light } = CANVASES[kind] ?? PLAIN;
  const seam = SEAM.map(([x, y]) => `${x},${y}`).join(' ');
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="arena-near" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stop-color="#0a2748"/><stop offset="1" stop-color="#1c5aa6"/>
      </linearGradient>
      <linearGradient id="arena-far" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stop-color="${near}"/><stop offset="1" stop-color="${far}"/>
      </linearGradient>
    </defs>
    <polygon points="${seam} 0,100" fill="url(#arena-near)"/>
    <polygon points="${seam} 100,0" fill="url(#arena-far)"/>
    <polyline points="${seam}" fill="none" stroke="${light}" stroke-width="14" stroke-linejoin="round" opacity="0.3"
      vector-effect="non-scaling-stroke"/>
    <polyline class="bolt" points="${seam}" fill="none" stroke="${light}" stroke-width="5" stroke-linejoin="round"
      vector-effect="non-scaling-stroke"/>
  </svg>`;
}

/** Every kind of critter that has a canvas of its own. */
export const CANVASED = Object.keys(CANVASES);

/** A fork of lightning. */
export function bolt() {
  return `<svg viewBox="0 0 60 200" preserveAspectRatio="none" aria-hidden="true">
    <path d="M34 0 L8 92 L28 92 L12 200 L54 74 L32 74 L50 0 Z" fill="#fff9c4" stroke="#ffd43b" stroke-width="4"
      stroke-linejoin="round"/>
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
