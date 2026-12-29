// The critters, drawn. Each is an SVG picture on a 200 by 200 square, standing on the bottom
// edge, with a face that shows its mood: grumpy, warming, happy, or full of joy.
//
// The parts that move have class names the style sheet animates: the body bobs over its
// shadow, the eyes blink and glance about, and each critter has something of its own that
// waves, flaps, rustles, hovers or glows. A grumpy one lets off steam, and one full of joy
// has stars about it.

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
    <g class="look">
      <circle cx="${x}" cy="${y + 1 + look}" r="${size * 0.52}" fill="${INK}"/>
      <circle cx="${x - size * 0.22}" cy="${y - size * 0.25 + look}" r="${size * 0.2}" fill="#fff"/>
    </g>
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
    <ellipse class="puff" cx="100" cy="148" rx="42" ry="30" fill="#d7f5b1"/>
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
    <path class="leaf" d="M150 96 q10 -2 12 8 q-10 4 -12 -8 Z" fill="#6cc474" stroke="${INK}" stroke-width="2.5"
      stroke-linejoin="round"/>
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

// A small cloud on two puffs of feet. Grumpy it is storm-grey and drips. Cheered up it is
// white, and twinkles.
function cloud(mood) {
  const fill = { grumpy: '#bcc7dc', warming: '#dbe4f3', happy: '#ffffff', joy: '#ffffff' }[mood];
  const under = { grumpy: '#9eabc4', warming: '#c3cfe4', happy: '#dbe7ff', joy: '#dbe7ff' }[mood];
  const lumps = [
    [100, 108, 44],
    [62, 126, 30],
    [138, 126, 30],
    [78, 90, 30],
    [124, 88, 32],
  ];
  const puffs = (grow, color) =>
    `${lumps.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + grow}" fill="${color}"/>`).join('')}
     <rect x="${36 - grow}" y="${118 - grow}" width="${128 + grow * 2}" height="${42 + grow * 2}" rx="${21 + grow}" fill="${color}"/>`;
  const foot = (side) =>
    `<ellipse cx="${100 + side * 24}" cy="176" rx="13" ry="10" fill="${fill}" stroke="${INK}" stroke-width="5"/>`;
  const drop = (x, late) =>
    `<path class="float" style="animation-delay: ${late}s" d="M${x} 166 q6 9 0 13 q-6 -4 0 -13 Z" fill="#74c0fc"
      stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
  const twinkle = (x, y, late) =>
    `<path class="glow" style="animation-delay: ${late}s" d="M${x} ${y - 9} l3 6 l6 3 l-6 3 l-3 6 l-3 -6 l-6 -3 l6 -3 Z" fill="#ffd43b"
      stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
  const sad = mood === 'grumpy' || mood === 'warming';
  return `${foot(-1)}${foot(1)}
    ${puffs(5, INK)}${puffs(0, fill)}
    <path d="M44 150 Q100 166 156 150 L156 146 Q160 160 140 160 L60 160 Q40 160 44 146 Z" fill="${under}"/>
    <path d="M64 84 Q76 66 98 66" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.8"/>
    ${sad ? `${drop(52, 0)}${drop(150, -1.1)}` : `${twinkle(160, 70, 0)}${twinkle(38, 92, -0.5)}`}
    ${blush(100, 134, 32, mood)}
    ${eye(84, 118, 11, mood)}${eye(116, 118, 11, mood)}
    ${brows(100, 118, 16, 11, mood)}
    ${mouth(100, 142, 26, mood)}`;
}

// A drop of water with a point on top, two small feet, and a droplet for each hand.
function drop(mood) {
  const hand = (side) =>
    `<g class="wave" style="transform-origin: ${100 + side * 46}px 132px">
      <path d="M${100 + side * 62} 112 q${side * 12} 16 0 24 q${side * -12} -8 0 -24 Z" fill="#74c0fc" stroke="${INK}"
        stroke-width="4.5" stroke-linejoin="round"/>
    </g>`;
  const foot = (side) =>
    `<ellipse cx="${100 + side * 20}" cy="182" rx="13" ry="7" fill="#339af0" stroke="${INK}" stroke-width="4.5"/>`;
  return `${foot(-1)}${foot(1)}${hand(-1)}${hand(1)}
    <path class="float" d="M150 34 q9 13 0 19 q-9 -6 0 -19 Z" fill="#a5d8ff" stroke="${INK}" stroke-width="3.5"
      stroke-linejoin="round"/>
    <path d="M100 22 C100 22 150 90 150 128 A50 50 0 0 1 50 128 C50 90 100 22 100 22 Z" fill="#4dabf7" stroke="${INK}"
      stroke-width="5" stroke-linejoin="round"/>
    <ellipse cx="100" cy="150" rx="32" ry="20" fill="#a5d8ff" opacity="0.7"/>
    <path d="M78 76 Q64 100 62 122" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.6"/>
    ${blush(100, 132, 30, mood)}
    ${eye(84, 116, 11, mood)}${eye(116, 116, 11, mood)}
    ${brows(100, 116, 16, 11, mood)}
    ${mouth(100, 140, 24, mood)}`;
}

// A round bee, sitting up: yellow with two dark stripes, wings that beat, and feelers.
function bee(mood) {
  const STRIPE = '#2b2f45';
  const wing = (side) =>
    `<g class="flap" style="transform-origin: ${100 + side * 26}px 100px; --beat: ${side * 14}deg">
      <ellipse cx="${100 + side * 46}" cy="70" rx="22" ry="32" fill="#e7f5ff" stroke="${INK}" stroke-width="4.5"
        opacity="0.92" transform="rotate(${side * 30} ${100 + side * 46} 70)"/>
    </g>`;
  const feeler = (side) =>
    `<g class="wave" style="transform-origin: ${100 + side * 12}px 82px">
      <path d="M${100 + side * 12} 84 Q${100 + side * 18} 60 ${100 + side * 30} 54" fill="none" stroke="${INK}"
        stroke-width="5" stroke-linecap="round"/>
      <circle cx="${100 + side * 32}" cy="52" r="6" fill="${INK}"/>
    </g>`;
  const foot = (side) =>
    `<ellipse cx="${100 + side * 20}" cy="181" rx="12" ry="7" fill="${STRIPE}" stroke="${INK}" stroke-width="4"/>`;
  return `${wing(-1)}${wing(1)}${foot(-1)}${foot(1)}${feeler(-1)}${feeler(1)}
    <ellipse cx="100" cy="130" rx="52" ry="50" fill="#ffd43b" stroke="${INK}" stroke-width="5"/>
    <path d="M52 146 Q100 160 148 146 Q146 158 140 166 Q100 178 60 166 Q54 158 52 146 Z" fill="${STRIPE}"/>
    <path d="M70 174 Q100 184 130 174 Q116 181 100 181 Q84 181 70 174 Z" fill="${STRIPE}"/>
    <ellipse cx="100" cy="130" rx="52" ry="50" fill="none" stroke="${INK}" stroke-width="5"/>
    <path d="M62 104 Q72 88 92 84" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.55"/>
    ${blush(100, 128, 32, mood)}
    ${eye(84, 112, 11, mood)}${eye(116, 112, 11, mood)}
    ${brows(100, 112, 16, 11, mood)}
    ${mouth(100, 134, 24, mood)}`;
}

// An octopus: a big round head, and four of its eight arms curling out from under it.
function octopus(mood) {
  const SKIN = '#3bc9db';
  const arm = (path) =>
    `<path d="${path}" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round"/>
     <path d="${path}" fill="none" stroke="${SKIN}" stroke-width="12" stroke-linecap="round"/>`;
  const outer = (side) =>
    `<g class="wave" style="transform-origin: ${100 + side * 40}px 136px">
      ${arm(`M${100 + side * 42} 136 Q${100 + side * 70} 150 ${100 + side * 72} 172 Q${100 + side * 72} 184 ${100 + side * 58} 180`)}
      <circle cx="${100 + side * 66}" cy="160" r="3.5" fill="#c5f6fa"/><circle cx="${100 + side * 70}" cy="172" r="3" fill="#c5f6fa"/>
    </g>`;
  const inner = (side) => arm(`M${100 + side * 18} 146 Q${100 + side * 26} 166 ${100 + side * 20} 182`);
  return `${outer(-1)}${outer(1)}${inner(-1)}${inner(1)}
    <path d="M42 100 A58 58 0 0 1 158 100 Q158 150 100 152 Q42 150 42 100 Z" fill="${SKIN}" stroke="${INK}" stroke-width="5"
      stroke-linejoin="round"/>
    <circle cx="70" cy="66" r="7" fill="#99e9f2"/><circle cx="132" cy="58" r="5" fill="#99e9f2"/>
    <circle cx="112" cy="50" r="4" fill="#99e9f2"/>
    <path d="M56 86 Q62 62 86 50" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.5"/>
    ${blush(100, 122, 36, mood)}
    ${eye(80, 104, 12, mood)}${eye(120, 104, 12, mood)}
    ${brows(100, 104, 20, 12, mood)}
    ${mouth(100, 130, 26, mood)}`;
}

// A slice of watermelon, standing on its rind, with a curl of vine on top and seeds.
function melon(mood) {
  const seed = (x, y, turn) =>
    `<path d="M${x} ${y - 5} q5 6 0 10 q-5 -4 0 -10 Z" fill="${INK}" transform="rotate(${turn} ${x} ${y})"/>`;
  const foot = (side) =>
    `<ellipse cx="${100 + side * 24}" cy="183" rx="13" ry="7" fill="#2b8a3e" stroke="${INK}" stroke-width="4.5"/>`;
  return `${foot(-1)}${foot(1)}
    <g class="wave" style="transform-origin: 100px 32px">
      <path d="M100 32 Q104 14 118 12 Q130 12 126 22" fill="none" stroke="#2b8a3e" stroke-width="5" stroke-linecap="round"/>
      <path d="M100 30 q-16 -14 -24 -2 q10 10 24 2 Z" fill="#69db7c" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    </g>
    <path d="M100 28 L170 150 Q100 198 30 150 Z" fill="#2f9e44" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M100 42 L160 148 Q100 186 40 148 Z" fill="#e9fac8"/>
    <path d="M100 54 L152 146 Q100 176 48 146 Z" fill="#ff6b6b"/>
    <path d="M94 74 Q82 96 72 116" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.45"/>
    ${seed(100, 76, 0)}${seed(66, 142, -20)}${seed(134, 142, 20)}${seed(100, 160, 0)}
    ${blush(100, 124, 24, mood, '#ffc9c9')}
    ${eye(87, 108, 10, mood)}${eye(113, 108, 10, mood)}
    ${brows(100, 108, 13, 10, mood)}
    ${mouth(100, 132, 22, mood)}`;
}

// A flame with a face: orange outside and yellow within, a lick of fire for each hand, two
// coals for feet, and sparks that hover over it.
function flame(mood) {
  const hand = (side) =>
    `<g class="wave" style="transform-origin: ${100 + side * 46}px 134px">
      <path d="M${100 + side * 44} 140 Q${100 + side * 72} 128 ${100 + side * 68} 100 Q${100 + side * 56} 114 ${100 + side * 42} 118 Z"
        fill="#ff922b" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    </g>`;
  const coal = (side) =>
    `<ellipse cx="${100 + side * 18}" cy="184" rx="13" ry="6.5" fill="#5c3d2e" stroke="${INK}" stroke-width="4.5"/>`;
  const spark = (x, y, late) =>
    `<circle class="float" style="animation-delay: ${late}s" cx="${x}" cy="${y}" r="4.5" fill="#ffd43b" stroke="${INK}"
      stroke-width="2.5"/>`;
  return `${coal(-1)}${coal(1)}${hand(-1)}${hand(1)}${spark(148, 44, 0)}${spark(56, 62, -1.2)}
    <path d="M100 16 C128 60 160 92 152 138 C146 172 126 186 100 186 C74 186 54 172 48 138 C40 96 78 74 100 16 Z"
      fill="#ff922b" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M100 72 C118 98 138 114 132 146 C128 168 114 178 100 178 C86 178 72 168 68 146 C62 116 86 106 100 72 Z"
      fill="#ffd43b"/>
    <path d="M100 150 C108 158 112 164 108 172 C104 178 96 178 92 172 C88 164 94 158 100 150 Z" fill="#fff3bf" opacity="0.8"/>
    <path d="M84 60 Q70 82 62 106" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.4"/>
    ${blush(100, 142, 22, mood, '#ff8787')}
    ${eye(87, 126, 10, mood)}${eye(113, 126, 10, mood)}
    ${brows(100, 126, 13, 10, mood)}
    ${mouth(100, 150, 22, mood)}`;
}

// A mushroom: a grape-colored cap with cream spots, over a stem with the face on it.
function mushroom(mood) {
  const arm = (side) =>
    `<g class="wave" style="transform-origin: ${100 + side * 28}px 142px">
      <path d="M${100 + side * 28} 142 Q${100 + side * 46} 146 ${100 + side * 50} 132" fill="none" stroke="${INK}"
        stroke-width="14" stroke-linecap="round"/>
      <path d="M${100 + side * 28} 142 Q${100 + side * 46} 146 ${100 + side * 50} 132" fill="none" stroke="#fff4e6"
        stroke-width="6" stroke-linecap="round"/>
    </g>`;
  const spot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff4e6"/>`;
  return `${arm(-1)}${arm(1)}
    <ellipse cx="80" cy="182" rx="14" ry="7" fill="#f1dcc0" stroke="${INK}" stroke-width="4.5"/>
    <ellipse cx="120" cy="182" rx="14" ry="7" fill="#f1dcc0" stroke="${INK}" stroke-width="4.5"/>
    <path d="M70 108 Q62 150 70 178 Q100 190 130 178 Q138 150 130 108 Z" fill="#fff4e6" stroke="${INK}" stroke-width="5"
      stroke-linejoin="round"/>
    <g class="rustle" style="transform-origin: 100px 112px">
      <path d="M32 106 Q34 36 100 32 Q166 36 168 106 Q134 120 100 120 Q66 120 32 106 Z" fill="#cc5de8" stroke="${INK}"
        stroke-width="5" stroke-linejoin="round"/>
      <path d="M44 106 Q100 126 156 106" fill="none" stroke="#9c36b5" stroke-width="4" stroke-linecap="round"/>
      ${spot(72, 62, 11)}${spot(118, 54, 9)}${spot(142, 86, 8)}${spot(56, 92, 6)}${spot(98, 90, 7)}
      <path d="M52 70 Q64 48 88 42" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.4"/>
    </g>
    ${blush(100, 158, 22, mood)}
    ${eye(88, 142, 9, mood)}${eye(112, 142, 9, mood)}
    ${brows(100, 142, 12, 9, mood)}
    ${mouth(100, 164, 20, mood)}`;
}

// The moon, with a bite out of it and a star for company.
function moon(mood) {
  const foot = (side) =>
    `<ellipse cx="${94 + side * 18}" cy="178" rx="12" ry="7" fill="#ffe58f" stroke="${INK}" stroke-width="4.5"/>`;
  return `${foot(-1)}${foot(1)}
    <path d="M117.8 36.3 A70 70 0 1 0 170 101.5 A42 42 0 1 1 117.8 36.3 Z" fill="#fff3bf" stroke="${INK}"
      stroke-width="5" stroke-linejoin="round"/>
    <circle cx="52" cy="80" r="8" fill="#ffe58f"/><circle cx="126" cy="150" r="7" fill="#ffe58f"/>
    <circle cx="64" cy="152" r="5" fill="#ffe58f"/>
    <path d="M52 62 Q66 44 90 38" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.8"/>
    <g class="float">
      <path class="glow" d="M150 44 l5 11 l12 2 l-9 8 l2 12 l-10 -6 l-10 6 l2 -12 l-9 -8 l12 -2 Z" fill="#ffd43b"
        stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    </g>
    ${blush(88, 132, 32, mood)}
    ${eye(74, 114, 11, mood)}${eye(104, 114, 11, mood)}
    ${brows(89, 114, 15, 11, mood)}
    ${mouth(89, 138, 24, mood)}`;
}

// The lights a disco ball throws, and the mirrors it is made of.
const DISCO = ['#f8f9fa', '#dee2e6', '#ff8fa3', '#e9ecef', '#74c0fc', '#ced4da', '#ffd43b', '#f1f3f5', '#b197fc'];

// A disco snail, heading for the hero: its shell is a mirror ball that throws colored
// light, and its eyes are on stalks.
function snail(mood) {
  const tiles = [];
  for (let row = -4; row <= 3; row += 1) {
    for (let column = -4; column <= 3; column += 1) {
      const x = 124 + column * 12;
      const y = 116 + row * 12;
      const which = (((row * 7 + column * 13) % 9) + 9) % 9;
      // The colored mirrors are the ones that flash.
      const flashes = which % 2 === 0 && which > 0;
      tiles.push(
        `<rect${flashes ? ` class="glow" style="animation-delay: ${-which * 0.17}s"` : ''} x="${x}" y="${y}" width="11" height="11"
          rx="2" fill="${DISCO[which]}"/>`,
      );
    }
  }
  const stalk = (x) =>
    `<path d="M${x} 118 V96" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>
     <path d="M${x} 118 V96" stroke="#c0eb75" stroke-width="5" stroke-linecap="round"/>`;
  const light = (x, y, color, late) =>
    `<circle class="float glow" style="animation-delay: ${late}s" cx="${x}" cy="${y}" r="6" fill="${color}" opacity="0.9"/>`;
  const glint = (x, y, size, late) =>
    `<path class="glow" style="animation-delay: ${late}s" d="M${x} ${y - size} l${size * 0.3} ${size * 0.7} l${size * 0.7} ${size * 0.3}
      l${-size * 0.7} ${size * 0.3} l${-size * 0.3} ${size * 0.7} l${-size * 0.3} ${-size * 0.7} l${-size * 0.7} ${-size * 0.3}
      l${size * 0.7} ${-size * 0.3} Z" fill="#fff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
  return `${light(182, 58, '#ff8fa3', 0)}${light(72, 52, '#74c0fc', -0.5)}${light(186, 132, '#ffd43b', -0.9)}
    <path d="M24 174 Q24 152 44 150 L150 158 Q178 160 180 176 Q180 186 166 186 L40 186 Q24 186 24 174 Z" fill="#c0eb75"
      stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <clipPath id="disco-ball"><circle cx="124" cy="116" r="48"/></clipPath>
    <circle cx="124" cy="116" r="48" fill="#adb5bd"/>
    <g clip-path="url(#disco-ball)">${tiles.join('')}
      <path d="M76 116 Q124 150 172 116 L172 170 L76 170 Z" fill="${INK}" opacity="0.12"/>
    </g>
    <circle cx="124" cy="116" r="48" fill="none" stroke="${INK}" stroke-width="5"/>
    <path d="M90 92 Q100 76 118 72" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.85"/>
    ${glint(162, 80, 11, 0)}${glint(100, 152, 8, -0.6)}
    <g class="wave" style="transform-origin: 54px 130px">${stalk(40)}${stalk(68)}</g>
    <ellipse cx="54" cy="142" rx="32" ry="26" fill="#c0eb75" stroke="${INK}" stroke-width="5"/>
    ${blush(54, 150, 24, mood)}
    <g class="wave" style="transform-origin: 54px 130px">${eye(40, 90, 10, mood)}${eye(68, 90, 10, mood)}
      ${brows(54, 90, 14, 10, mood)}</g>
    ${mouth(54, 152, 22, mood)}`;
}

// A sunflower on a short stem: a ring of petals round a face, and two leaves for arms.
function sunflower(mood) {
  const petals = Array.from({ length: 12 }, (_, at) => {
    const turn = at * 30;
    return `<ellipse cx="100" cy="30" rx="13" ry="22" fill="${at % 2 === 0 ? '#ffd43b' : '#fcc419'}" stroke="${INK}"
      stroke-width="4" transform="rotate(${turn} 100 82)"/>`;
  }).join('');
  const leaf = (side) =>
    `<g class="wave" style="transform-origin: ${100 + side * 6}px 150px">
      <path d="M${100 + side * 6} 152 Q${100 + side * 36} 126 ${100 + side * 62} 138 Q${100 + side * 44} 164 ${100 + side * 6} 152 Z"
        fill="#69db7c" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    </g>`;
  return `<path d="M100 116 V178" stroke="${INK}" stroke-width="17" stroke-linecap="round"/>
    <path d="M100 116 V178" stroke="#40c057" stroke-width="8" stroke-linecap="round"/>
    ${leaf(-1)}${leaf(1)}
    <path d="M70 186 Q100 166 130 186 Z" fill="#40c057" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <g class="rustle" style="transform-origin: 100px 82px">${petals}</g>
    <circle cx="100" cy="82" r="36" fill="#d9a066" stroke="${INK}" stroke-width="5"/>
    <path d="M76 66 Q84 54 98 52" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.4"/>
    ${blush(100, 92, 26, mood)}
    ${eye(87, 78, 10, mood)}${eye(113, 78, 10, mood)}
    ${brows(100, 78, 13, 10, mood)}
    ${mouth(100, 98, 22, mood)}`;
}

// A snowman no taller than a boot: two snowballs, twig arms, a pink scarf and a bobble hat.
function snowman(mood) {
  const arm = (side) =>
    `<g class="wave" style="transform-origin: ${100 + side * 36}px 136px">
      <path d="M${100 + side * 36} 136 L${100 + side * 70} 112 M${100 + side * 58} 120 l${side * 4} -14 M${100 + side * 60} 119 l${side * 14} 2"
        fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    </g>`;
  const flake = (x, y, late) =>
    `<path class="float" style="animation-delay: ${late}s" d="M${x - 7} ${y} h14 M${x} ${y - 7} v14 M${x - 5} ${y - 5} l10 10 M${x + 5} ${y - 5} l-10 10"
      stroke="#74c0fc" stroke-width="2.5" stroke-linecap="round"/>`;
  return `${arm(-1)}${arm(1)}${flake(34, 62, 0)}${flake(170, 84, -1.3)}
    <circle cx="100" cy="146" r="42" fill="#f8f9fa" stroke="${INK}" stroke-width="5"/>
    <path d="M66 164 Q100 186 134 164 Q124 182 100 184 Q76 182 66 164 Z" fill="#dbe4ff"/>
    <circle cx="100" cy="150" r="4.5" fill="${INK}"/><circle cx="100" cy="166" r="4.5" fill="${INK}"/>
    <circle cx="100" cy="84" r="34" fill="#f8f9fa" stroke="${INK}" stroke-width="5"/>
    <path d="M70 112 Q100 126 130 112 L132 124 Q100 138 68 124 Z" fill="#f06595" stroke="${INK}" stroke-width="4.5"
      stroke-linejoin="round"/>
    <path d="M118 124 l8 26 l-16 2 l-4 -24 Z" fill="#f06595" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M68 68 Q70 40 100 38 Q130 40 132 68 Q100 58 68 68 Z" fill="#4dabf7" stroke="${INK}" stroke-width="5"
      stroke-linejoin="round"/>
    <circle class="float" cx="100" cy="32" r="9" fill="#fff" stroke="${INK}" stroke-width="4.5"/>
    ${blush(100, 96, 24, mood)}
    ${eye(88, 82, 9, mood)}${eye(112, 82, 9, mood)}
    ${brows(100, 82, 12, 9, mood)}
    <path d="M100 90 l12 4 l-12 4 Z" fill="#ff922b" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    ${mouth(100, 104, 18, mood)}`;
}

// A bat, the right way up: round and indigo, with big ears and wings that beat.
function bat(mood) {
  const FUR = '#5c5fc4';
  const wing = (side) =>
    `<g class="flap" style="transform-origin: ${100 + side * 34}px 116px; --beat: ${side * -16}deg">
      <path d="M${100 + side * 34} 104 L${100 + side * 88} 78 Q${100 + side * 80} 102 ${100 + side * 86} 120
        Q${100 + side * 70} 116 ${100 + side * 68} 138 Q${100 + side * 54} 128 ${100 + side * 46} 146 L${100 + side * 32} 136 Z"
        fill="#3f4296" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    </g>`;
  const ear = (side) =>
    `<path d="M${100 + side * 16} 78 L${100 + side * 40} 40 L${100 + side * 46} 92 Z" fill="${FUR}" stroke="${INK}" stroke-width="5"
      stroke-linejoin="round"/>
     <path d="M${100 + side * 26} 78 L${100 + side * 38} 56 L${100 + side * 40} 84 Z" fill="#f783ac"/>`;
  const foot = (side) =>
    `<ellipse cx="${100 + side * 18}" cy="178" rx="11" ry="7" fill="#3f4296" stroke="${INK}" stroke-width="4.5"/>`;
  return `${wing(-1)}${wing(1)}${foot(-1)}${foot(1)}${ear(-1)}${ear(1)}
    <ellipse cx="100" cy="126" rx="46" ry="50" fill="${FUR}" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="100" cy="150" rx="26" ry="20" fill="#9aa0f0" opacity="0.8"/>
    <path d="M66 104 Q72 88 90 82" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.35"/>
    ${blush(100, 128, 30, mood)}
    ${eye(84, 112, 11, mood, '#12141f')}${eye(116, 112, 11, mood, '#12141f')}
    ${brows(100, 112, 16, 11, mood, '#fff')}
    ${mouth(100, 134, 24, mood, '#fff')}
    ${mood === 'joy' ? '' : `<path d="M92 ${mood === 'grumpy' ? 139 : 137} l3 7 l3 -7 Z M102 ${mood === 'grumpy' ? 139 : 137} l3 7 l3 -7 Z" fill="#fff"/>`}`;
}

// Each kind's drawing, how wide a shadow it casts, and how high up its head starts, which
// is where steam comes off a grumpy one.
const DRAWN = {
  ladybug: { draw: ladybug, shade: 62, top: 40 },
  frog: { draw: frog, shade: 72, top: 48 },
  starfish: { draw: starfish, shade: 58, top: 30 },
  rock: { draw: rock, shade: 70, top: 46 },
  tree: { draw: tree, shade: 66, top: 12 },
  robot: { draw: robot, shade: 56, top: 30 },
  crystal: { draw: crystal, shade: 54, top: 22 },
  cloud: { draw: cloud, shade: 54, top: 60 },
  drop: { draw: drop, shade: 46, top: 30 },
  bee: { draw: bee, shade: 52, top: 60 },
  octopus: { draw: octopus, shade: 66, top: 40 },
  melon: { draw: melon, shade: 60, top: 30 },
  flame: { draw: flame, shade: 50, top: 24 },
  mushroom: { draw: mushroom, shade: 52, top: 30 },
  moon: { draw: moon, shade: 54, top: 34 },
  snail: { draw: snail, shade: 78, top: 48 },
  sunflower: { draw: sunflower, shade: 40, top: 10 },
  snowman: { draw: snowman, shade: 50, top: 30 },
  bat: { draw: bat, shade: 44, top: 44 },
};

export const KINDS = Object.keys(DRAWN);

// What a mood adds around a critter: steam off a grumpy one, stars about one full of joy.
function air(mood, top) {
  if (mood === 'grumpy') {
    return [-1, 1]
      .map(
        (side) =>
          `<circle class="steam" style="animation-delay: ${side < 0 ? 0 : -0.9}s" cx="${100 + side * 30}" cy="${top}" r="7"
            fill="#fff" stroke="${INK}" stroke-width="3"/>`,
      )
      .join('');
  }
  if (mood !== 'joy') return '';
  return [
    [26, top + 30, 0],
    [176, top + 14, -0.4],
    [164, top + 76, -0.8],
  ]
    .map(
      ([x, y, late]) =>
        `<path class="twinkle" style="animation-delay: ${late}s" d="M${x} ${y - 10} l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3 Z"
          fill="#ffd43b" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`,
    )
    .join('');
}

function picture(kind, mood, look, over = '') {
  const drawn = DRAWN[kind];
  if (!drawn) return '';
  return `<svg class="critter kind-${kind} ${look}" viewBox="0 0 200 200" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <ellipse class="shade" cx="100" cy="188" rx="${drawn.shade}" ry="9" fill="${INK}" opacity="0.18"/>
    <g class="body">${drawn.draw(mood)}</g>${over}
  </svg>`;
}

/** A critter's picture, in a mood. */
export const critterPicture = (kind, mood = 'happy') =>
  picture(kind, mood, `mood-${mood}`, DRAWN[kind] ? air(mood, DRAWN[kind].top) : '');

/** The same critter as a shape with a question on it, for one that hasn't been met. */
export const critterShadow = (kind) =>
  picture(
    kind,
    'happy',
    'unknown',
    '<text class="what" x="100" y="150" text-anchor="middle" font-size="68" font-weight="900" fill="#fff">?</text>',
  );
