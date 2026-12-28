// The critters, drawn. Each is an SVG picture on a 200 by 200 square, standing on the bottom
// edge, with a face that shows its mood: grumpy, warming, happy, or full of joy.
//
// The parts that move have class names the style sheet animates: the body bobs over its
// shadow, the eyes blink, and each critter has something of its own that waves, rustles,
// hovers or glows.

const INK = '#1d2136';

export const MOODS = ['grumpy', 'warming', 'happy', 'joy'];

// One eye: a white with a pupil that looks down when grumpy, and a glint. Joy shuts it into
// a smile of its own.
function eye(x, y, size, mood, outline = INK) {
  if (mood === 'joy') {
    return `<path class="eye" d="M${x - size} ${y + 2} Q${x} ${y - size * 1.2} ${x + size} ${y + 2}"
      fill="none" stroke="${outline === INK ? INK : '#fff'}" stroke-width="5" stroke-linecap="round"/>`;
  }
  const look = mood === 'grumpy' ? 3 : 0;
  return `<g class="eye">
    <ellipse cx="${x}" cy="${y}" rx="${size}" ry="${size * 1.12}" fill="#fff" stroke="${outline}" stroke-width="4"/>
    <circle cx="${x}" cy="${y + 1 + look}" r="${size * 0.52}" fill="${INK}"/>
    <circle cx="${x - size * 0.22}" cy="${y - size * 0.25 + look}" r="${size * 0.2}" fill="#fff"/>
  </g>`;
}

// Brows only show when there is something to frown about.
function brows(x, y, gap, size, mood, color = INK) {
  if (mood !== 'grumpy') return '';
  const brow = (side) => {
    const out = x + side * (gap + size * 1.1);
    const inner = x + side * (gap - size * 0.9);
    return `<path d="M${out} ${y - size * 1.9} L${inner} ${y - size * 1.05}" stroke="${color}"
      stroke-width="6" stroke-linecap="round"/>`;
  };
  return brow(-1) + brow(1);
}

// A mouth as wide as `width`: a frown, a flat line that has started to lift, a smile, or an
// open laugh with a tongue in it.
function mouth(x, y, width, mood, color = INK) {
  const half = width / 2;
  if (mood === 'grumpy') {
    return `<path d="M${x - half} ${y + 6} Q${x} ${y - 8} ${x + half} ${y + 6}" fill="none"
      stroke="${color}" stroke-width="5" stroke-linecap="round"/>`;
  }
  if (mood === 'warming') {
    return `<path d="M${x - half * 0.8} ${y} Q${x} ${y + 5} ${x + half * 0.8} ${y}" fill="none"
      stroke="${color}" stroke-width="5" stroke-linecap="round"/>`;
  }
  if (mood === 'happy') {
    return `<path d="M${x - half} ${y - 3} Q${x} ${y + 14} ${x + half} ${y - 3}" fill="none"
      stroke="${color}" stroke-width="5" stroke-linecap="round"/>`;
  }
  return `<path d="M${x - half} ${y - 4} Q${x} ${y + 24} ${x + half} ${y - 4} Z" fill="#7a1f2b"
      stroke="${color}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M${x - half * 0.45} ${y + 7} Q${x} ${y + 2} ${x + half * 0.45} ${y + 7}
      Q${x} ${y + 15} ${x - half * 0.45} ${y + 7} Z" fill="#ff8fa3"/>`;
}

function blush(x, y, gap, mood, color = '#ff8fa3') {
  const strength = { grumpy: 0, warming: 0.35, happy: 0.7, joy: 0.9 }[mood];
  if (!strength) return '';
  return [-1, 1]
    .map(
      (side) =>
        `<ellipse cx="${x + side * gap}" cy="${y}" rx="9" ry="6" fill="${color}" opacity="${strength}"/>`,
    )
    .join('');
}

// A ladybug, sitting up: a red shell with seven spots, and a dark head with feelers.
function ladybug(mood) {
  const spots = [
    [100, 112, 9],
    [72, 122, 8],
    [128, 122, 8],
    [82, 150, 7],
    [118, 150, 7],
    [58, 146, 6],
    [142, 146, 6],
  ]
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/>`)
    .join('');
  const feeler = (side) =>
    `<g class="wave" style="transform-origin: ${100 + side * 14}px 52px">
      <path d="M${100 + side * 14} 52 Q${100 + side * 30} 22 ${100 + side * 44} 26" fill="none"
        stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="${100 + side * 46}" cy="26" r="7" fill="${INK}"/>
    </g>`;
  const feet = [-1, 1]
    .map((side) =>
      [40, 60].map(
        (out, at) =>
          `<ellipse cx="${100 + side * out}" cy="${180 - at * 3}" rx="9" ry="6" fill="${INK}"/>`,
      ),
    )
    .flat()
    .join('');
  return `${feet}
    <path d="M36 138 A64 62 0 0 1 164 138 Q164 182 100 182 Q36 182 36 138 Z" fill="#e5484d"
      stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M100 92 L100 182" stroke="${INK}" stroke-width="4"/>
    <path d="M56 104 Q72 86 96 84" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"
      opacity="0.45"/>
    ${spots}
    ${feeler(-1)}${feeler(1)}
    <path d="M58 92 A42 40 0 0 1 142 92 Q142 104 100 104 Q58 104 58 92 Z" fill="#2b2f45"
      stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    ${blush(100, 88, 31, mood)}
    ${eye(84, 74, 11, mood, '#12141f')}${eye(116, 74, 11, mood, '#12141f')}
    ${brows(100, 74, 16, 11, mood, '#fff')}
    ${mouth(100, 91, 22, mood, '#fff')}`;
}

// A frog, squatting: wide and green, with eyes on top of its head and a mouth from ear to
// ear, if frogs had ears.
function frog(mood) {
  const foot = (side) =>
    `<path d="M${100 + side * 30} 176 q${side * -14} 14 ${side * 6} 12 q${side * 8} 2 ${side * 14} -2
      q${side * 10} 2 ${side * 14} -6 q${side * -6} -12 ${side * -34} -4 Z" fill="#4ca94a"
      stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>`;
  const leg = (side) =>
    `<ellipse cx="${100 + side * 62}" cy="152" rx="20" ry="28" fill="#4ca94a" stroke="${INK}"
      stroke-width="5" transform="rotate(${side * -18} ${100 + side * 62} 152)"/>`;
  const bump = (side) =>
    `<circle cx="${100 + side * 33}" cy="74" r="27" fill="#5fbf5a" stroke="${INK}" stroke-width="5"/>`;
  return `${leg(-1)}${leg(1)}
    ${bump(-1)}${bump(1)}
    <ellipse cx="100" cy="128" rx="68" ry="54" fill="#5fbf5a" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="100" cy="148" rx="42" ry="30" fill="#d7f5b1"/>
    <path d="M52 100 Q70 84 92 86" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"
      opacity="0.4"/>
    ${foot(-1)}${foot(1)}
    ${blush(100, 120, 48, mood)}
    ${eye(67, 72, 15, mood)}${eye(133, 72, 15, mood)}
    ${brows(100, 72, 33, 15, mood)}
    ${mouth(100, 116, 70, mood)}`;
}

// A starfish, standing on two of its five arms, with the face in the middle.
function starfish(mood) {
  const arms = Array.from({ length: 10 }, (_, at) => {
    const reach = at % 2 === 0 ? 74 : 34;
    const turn = (Math.PI / 5) * at - Math.PI / 2;
    return `${(100 + reach * Math.cos(turn)).toFixed(1)},${(104 + reach * Math.sin(turn)).toFixed(1)}`;
  }).join(' ');
  const dots = [
    [100, 52],
    [146, 88],
    [54, 88],
    [128, 142],
    [72, 142],
  ]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#ffd59a"/>`)
    .join('');
  return `<g class="wave" style="transform-origin: 100px 110px">
      <polygon points="${arms}" fill="${INK}" stroke="${INK}" stroke-width="34" stroke-linejoin="round"/>
      <polygon points="${arms}" fill="#ff9f43" stroke="#ff9f43" stroke-width="24" stroke-linejoin="round"/>
      <path d="M70 70 Q84 62 96 66" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"
        opacity="0.45"/>
      ${dots}
    </g>
    ${blush(100, 118, 30, mood, '#ff6b81')}
    ${eye(86, 100, 11, mood)}${eye(114, 100, 11, mood)}
    ${brows(100, 100, 14, 11, mood)}
    ${mouth(100, 120, 26, mood)}`;
}

// A boulder with a face: moss for hair, a sprout on top, two stone fists, and a pair of
// pebbles that hover beside it for no reason anyone can explain.
function rock(mood) {
  const STONE = '#a7afbd';
  const boulder = '46,176 34,130 50,84 88,58 136,62 164,98 168,148 150,178';
  const fist = (side) => {
    const x = side < 0 ? 28 : 174;
    return `<g class="wave" style="transform-origin: ${100 + side * 62}px 132px">
      <path d="M${x - 12 * side} 138 l${8 * side} -14 l${16 * side} 2 l${6 * side} 14 l${-8 * side} 12 l${-16 * side} 0 Z"
        fill="#97a0b0" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    </g>`;
  };
  const foot = (side) =>
    `<path d="M${100 + side * 46} 174 l${-22 * side} -4 l${-12 * side} 10 l${4 * side} 8 l${32 * side} 0 Z"
      fill="#8b94a6" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
  const pebble = (x, y, late) =>
    `<path class="float" style="animation-delay: ${late}s" d="M${x} ${y} l8 -8 l10 4 l0 10 l-10 6 Z"
      fill="#c3cad6" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
  return `${pebble(170, 58, 0)}${pebble(12, 86, -1.1)}
    <polygon points="${boulder}" fill="${INK}" stroke="${INK}" stroke-width="24" stroke-linejoin="round"/>
    <polygon points="${boulder}" fill="${STONE}" stroke="${STONE}" stroke-width="14" stroke-linejoin="round"/>
    <polygon points="50,84 88,58 98,96 60,112" fill="#c3cad6"/>
    <polygon points="164,98 168,148 150,178 126,150 138,104" fill="#8791a3"/>
    <polygon points="46,176 150,178 126,150 70,152" fill="#96a0b1"/>
    <path d="M142 72 l-8 14 l8 8 l-6 12" fill="none" stroke="#6b7385" stroke-width="3"
      stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M44 96 Q40 80 52 78 L88 52 Q96 48 104 50 L138 56 Q150 58 156 68 L170 96 Q164 106 156 96
      Q150 108 140 95 Q132 110 120 95 Q110 108 100 93 Q90 106 80 95 Q70 110 62 97 Q54 108 44 96 Z"
      fill="#5fbf5a" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M62 80 Q76 66 92 62" fill="none" stroke="#b9f0a0" stroke-width="5" stroke-linecap="round"
      opacity="0.7"/>
    <g class="wave" style="transform-origin: 112px 54px">
      <path d="M112 56 Q110 42 116 32" fill="none" stroke="#2f8f4a" stroke-width="5" stroke-linecap="round"/>
      <path d="M116 32 q-14 -8 -18 4 q10 6 18 -4 Z" fill="#8fe08a" stroke="${INK}" stroke-width="3.5"
        stroke-linejoin="round"/>
      <path d="M116 32 q12 -12 20 -2 q-8 10 -20 2 Z" fill="#8fe08a" stroke="${INK}" stroke-width="3.5"
        stroke-linejoin="round"/>
    </g>
    ${foot(-1)}${foot(1)}${fist(-1)}${fist(1)}
    ${blush(103, 140, 34, mood)}
    ${eye(86, 124, 11, mood)}${eye(120, 124, 11, mood)}
    ${brows(103, 124, 17, 11, mood)}
    ${mouth(103, 150, 30, mood)}`;
}

// A little tree that walks: a trunk on two roots, branches for arms, and a crown of leaves
// that comes into blossom as it cheers up.
function tree(mood) {
  const BARK = '#a0694a';
  const crown = [
    [100, 52, 40],
    [64, 72, 28],
    [136, 72, 28],
    [80, 36, 24],
    [122, 34, 24],
  ];
  const leaves = (grow, fill) =>
    crown
      .map(([x, y, r], at) => `<circle cx="${x}" cy="${y}" r="${r + grow}" fill="${fill ?? (at > 2 ? '#6cc474' : '#4fa860')}"/>`)
      .join('');
  const arm = (side) => {
    const reach = `M${100 + side * 30} 132 Q${100 + side * 52} 130 ${100 + side * 62} 110`;
    return `<g class="wave" style="transform-origin: ${100 + side * 30}px 132px">
      <path d="${reach}" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>
      <path d="${reach}" fill="none" stroke="${BARK}" stroke-width="7" stroke-linecap="round"/>
      <circle cx="${100 + side * 66}" cy="101" r="14" fill="#5fbf5a" stroke="${INK}" stroke-width="4.5"/>
      <circle cx="${100 + side * 66 - 4}" cy="96" r="4" fill="#fff" opacity="0.3"/>
    </g>`;
  };
  const blossom = ([x, y]) =>
    `<g>${[0, 72, 144, 216, 288]
      .map((turn) => {
        const at = (turn * Math.PI) / 180;
        return `<circle cx="${(x + 5 * Math.cos(at)).toFixed(1)}" cy="${(y + 5 * Math.sin(at)).toFixed(1)}" r="4.2" fill="#ffc2d4" stroke="${INK}" stroke-width="1.5"/>`;
      })
      .join('')}<circle cx="${x}" cy="${y}" r="3" fill="#ffd43b"/></g>`;
  const blossoms = [
    [72, 66],
    [128, 60],
    [100, 30],
    [58, 84],
    [142, 86],
  ].slice(0, { grumpy: 0, warming: 1, happy: 3, joy: 5 }[mood]);
  return `${arm(-1)}${arm(1)}
    <path d="M66 80 Q64 140 56 170 Q44 178 34 186 L82 186 Q92 176 100 186 Q108 176 118 186 L166 186
      Q156 178 144 170 Q136 140 134 80 Z" fill="${BARK}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M76 168 q5 -12 0 -24 M124 172 q-6 -10 -1 -22 M92 176 q2 -6 0 -10" fill="none" stroke="#7a4a30"
      stroke-width="3" stroke-linecap="round"/>
    <g class="rustle" style="transform-origin: 100px 96px">
      ${leaves(5, INK)}${leaves(0)}
      <path d="M72 40 Q84 24 104 22" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"
        opacity="0.35"/>
      <path d="M78 82 q14 10 30 2 M118 70 q12 6 24 -2" fill="none" stroke="#3d8f4f" stroke-width="3"
        stroke-linecap="round"/>
      ${blossoms.map(blossom).join('')}
    </g>
    ${blush(100, 142, 24, mood)}
    ${eye(87, 126, 10, mood)}${eye(113, 126, 10, mood)}
    ${brows(100, 126, 13, 10, mood)}
    ${mouth(100, 150, 24, mood)}`;
}

// A small robot: a square head with a light on top, a face on its screen, and a heart on
// its chest that lights up when it is happy.
function robot(mood) {
  const METAL = '#9f8cf0';
  const PALE = '#d6cffa';
  const SCREEN = '#2b2550';
  const arm = (side) => {
    const reach = `M${100 + side * 42} 130 Q${100 + side * 62} 134 ${100 + side * 66} 152`;
    return `<g class="wave" style="transform-origin: ${100 + side * 42}px 130px">
      <path d="${reach}" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>
      <path d="${reach}" fill="none" stroke="${PALE}" stroke-width="7" stroke-linecap="round"/>
      <circle cx="${100 + side * 67}" cy="158" r="10" fill="#ffd43b" stroke="${INK}" stroke-width="4.5"/>
    </g>`;
  };
  const leg = (side) =>
    `<rect x="${100 + side * 19 - 7}" y="160" width="14" height="20" fill="${PALE}" stroke="${INK}" stroke-width="4.5"/>
     <rect x="${100 + side * 21 - 17}" y="174" width="34" height="14" rx="7" fill="#6d5bd0" stroke="${INK}" stroke-width="5"/>`;
  const bolt = (side) =>
    `<rect x="${100 + side * 56 - 6}" y="60" width="12" height="24" rx="5" fill="#ffd43b" stroke="${INK}" stroke-width="4.5"/>`;
  const lit = { grumpy: '#5a5380', warming: '#c77f9c', happy: '#ff6b9a', joy: '#ff6b9a' }[mood];
  const beating = mood === 'happy' || mood === 'joy' ? ' class="glow"' : '';
  return `${leg(-1)}${leg(1)}${arm(-1)}${arm(1)}
    <rect x="58" y="112" width="84" height="56" rx="16" fill="${METAL}" stroke="${INK}" stroke-width="5"/>
    <rect x="74" y="124" width="52" height="32" rx="8" fill="${SCREEN}" stroke="${INK}" stroke-width="4"/>
    <path${beating} d="M100 150 C90 143 88 136 92 132 C96 129 99 131 100 134 C101 131 104 129 108 132
      C112 136 110 143 100 150 Z" fill="${lit}"/>
    <rect x="90" y="100" width="20" height="16" fill="${PALE}" stroke="${INK}" stroke-width="4.5"/>
    <g class="wave" style="transform-origin: 100px 36px">
      <path d="M100 38 V20" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="100" cy="14" r="8" fill="#ffe3e3" stroke="${INK}" stroke-width="4.5"/>
      <circle class="glow" cx="100" cy="14" r="5.5" fill="${mood === 'grumpy' ? '#fa5252' : '#51cf66'}"/>
    </g>
    ${bolt(-1)}${bolt(1)}
    <rect x="48" y="36" width="104" height="72" rx="20" fill="#b6a6ff" stroke="${INK}" stroke-width="5"/>
    <path d="M60 52 Q64 44 78 42" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.5"/>
    <rect x="60" y="48" width="80" height="52" rx="14" fill="${SCREEN}"/>
    ${blush(100, 84, 30, mood)}
    ${eye(84, 70, 10, mood, '#12141f')}${eye(116, 70, 10, mood, '#12141f')}
    ${brows(100, 70, 16, 10, mood, '#fff')}
    ${mouth(100, 88, 22, mood, '#fff')}`;
}

// A crystal that stands on its point-less end: pink, cut in flat faces, with a small crystal
// for each arm, two splinters that hover at its shoulders, and a glint or two.
function crystal(mood) {
  const arm = (side) =>
    `<g class="wave" style="transform-origin: ${100 + side * 40}px 172px">
      <polygon points="${100 + side * 36},172 ${100 + side * 66},130 ${100 + side * 76},142 ${100 + side * 52},184"
        fill="#ff8fc0" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M${100 + side * 64} 136 L${100 + side * 46} 176" stroke="#ffd0e4" stroke-width="3" stroke-linecap="round"/>
    </g>`;
  const splinter = (x, y, late) =>
    `<path class="float" style="animation-delay: ${late}s" d="M${x} ${y - 13} l8 13 l-8 13 l-8 -13 Z"
      fill="#ffc4de" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
  const glint = (x, y, size, late) =>
    `<path class="glow" style="animation-delay: ${late}s" d="M${x} ${y - size} L${x + size * 0.3} ${y - size * 0.3}
      L${x + size} ${y} L${x + size * 0.3} ${y + size * 0.3} L${x} ${y + size} L${x - size * 0.3} ${y + size * 0.3}
      L${x - size} ${y} L${x - size * 0.3} ${y - size * 0.3} Z" fill="#fff"/>`;
  const outline = '100,20 142,62 136,168 118,184 82,184 64,168 58,62';
  return `${arm(-1)}${arm(1)}${splinter(34, 74, 0)}${splinter(166, 66, -1.2)}
    <polygon points="${outline}" fill="${INK}" stroke="${INK}" stroke-width="12" stroke-linejoin="round"/>
    <polygon points="${outline}" fill="#ff9ecb" stroke="#ff9ecb" stroke-width="2" stroke-linejoin="round"/>
    <polygon points="100,20 58,62 78,66" fill="#ffc4de"/>
    <polygon points="100,20 142,62 122,66" fill="#f07fb4"/>
    <polygon points="100,20 78,66 122,66" fill="#ffe0ee"/>
    <polygon points="78,66 122,66 118,184 82,184" fill="#ffb3d6"/>
    <polygon points="142,62 122,66 118,184 136,168" fill="#e86aa6"/>
    <path d="M78 66 L82 184 M122 66 L118 184 M58 62 L78 66 L122 66 L142 62 M78 66 L100 20 L122 66" fill="none"
      stroke="#d4578f" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M68 78 L70 132" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.5"/>
    ${glint(150, 34, 9, 0)}${glint(46, 112, 6, -0.6)}
    ${blush(100, 130, 15, mood, '#ff5f9e')}
    ${eye(89, 112, 9, mood)}${eye(111, 112, 9, mood)}
    ${brows(100, 112, 11, 9, mood)}
    ${mouth(100, 138, 18, mood)}`;
}

// Each kind's drawing, and how wide a shadow it casts.
const DRAWN = {
  ladybug: { draw: ladybug, shade: 62 },
  frog: { draw: frog, shade: 72 },
  starfish: { draw: starfish, shade: 58 },
  rock: { draw: rock, shade: 70 },
  tree: { draw: tree, shade: 66 },
  robot: { draw: robot, shade: 56 },
  crystal: { draw: crystal, shade: 54 },
};

export const KINDS = Object.keys(DRAWN);

function picture(kind, mood, look, over = '') {
  const drawn = DRAWN[kind];
  if (!drawn) return '';
  return `<svg class="critter ${look}" viewBox="0 0 200 200" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <ellipse class="shade" cx="100" cy="188" rx="${drawn.shade}" ry="9" fill="${INK}" opacity="0.18"/>
    <g class="body">${drawn.draw(mood)}</g>${over}
  </svg>`;
}

/** A critter's picture, in a mood. */
export const critterPicture = (kind, mood = 'happy') => picture(kind, mood, `mood-${mood}`);

/** The same critter as a shape with a question on it, for one that hasn't been met. */
export const critterShadow = (kind) =>
  picture(
    kind,
    'happy',
    'unknown',
    '<text class="what" x="100" y="150" text-anchor="middle" font-size="68" font-weight="900" fill="#fff">?</text>',
  );
