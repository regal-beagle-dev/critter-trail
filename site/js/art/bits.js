// The small pictures: stars for courage, hearts for cheer, paws for friendship, things to
// count, and a hero for when the arcade has nobody to draw.

const INK = '#1d2136';

const starPoints = (cx, cy, out, inner) =>
  Array.from({ length: 10 }, (_, at) => {
    const reach = at % 2 === 0 ? out : inner;
    const turn = (Math.PI / 5) * at - Math.PI / 2;
    return `${(cx + reach * Math.cos(turn)).toFixed(1)},${(cy + reach * Math.sin(turn)).toFixed(1)}`;
  }).join(' ');

/** A courage star. */
export const star = () =>
  `<svg class="star" viewBox="0 0 48 48" aria-hidden="true">
    <polygon points="${starPoints(24, 25, 19, 8.5)}" stroke-linejoin="round" stroke-width="4"/>
  </svg>`;

/** A heart, for one notch of cheer. */
export const heart = () =>
  `<svg class="heart" viewBox="0 0 48 48" aria-hidden="true">
    <path d="M24 41 C6 28 4 17 11 11 C17 6 22 9 24 14 C26 9 31 6 37 11 C44 17 42 28 24 41 Z"
      stroke-linejoin="round" stroke-width="4"/>
  </svg>`;

/** A paw print, for one trail on the way to being friends. */
export const paw = () =>
  `<svg class="paw" viewBox="0 0 48 48" aria-hidden="true">
    <ellipse cx="24" cy="31" rx="11" ry="9"/>
    <ellipse cx="10" cy="20" rx="4.5" ry="6"/><ellipse cx="19" cy="11" rx="4.5" ry="6"/>
    <ellipse cx="29" cy="11" rx="4.5" ry="6"/><ellipse cx="38" cy="20" rx="4.5" ry="6"/>
  </svg>`;

/** A berry: one thing to count. */
export const berry = () =>
  `<svg class="berry" viewBox="0 0 48 48" aria-hidden="true">
    <circle cx="24" cy="27" r="16" fill="#e5484d" stroke="${INK}" stroke-width="4"/>
    <path d="M24 12 q2 -8 10 -8" fill="none" stroke="#2f8f4a" stroke-width="4" stroke-linecap="round"/>
    <path d="M24 12 q-9 -6 -14 0 q7 5 14 0 Z" fill="#58b85e" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="18" cy="22" r="4" fill="#fff" opacity="0.6"/>
  </svg>`;

/** A hero to walk the trail when the arcade has nobody to draw. */
export const standIn = () =>
  `<svg viewBox="0 0 240 320" aria-hidden="true">
    <rect x="92" y="236" width="24" height="60" rx="10" fill="#3b5bdb" stroke="${INK}" stroke-width="6"/>
    <rect x="124" y="236" width="24" height="60" rx="10" fill="#3b5bdb" stroke="${INK}" stroke-width="6"/>
    <rect x="72" y="150" width="96" height="104" rx="34" fill="#ffa94d" stroke="${INK}" stroke-width="6"/>
    <circle cx="120" cy="94" r="62" fill="#f1c7a3" stroke="${INK}" stroke-width="6"/>
    <path d="M60 86 Q70 26 124 30 Q176 30 182 90 Q150 62 118 66 Q86 64 60 86 Z" fill="#6b4226" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <circle cx="98" cy="102" r="8" fill="${INK}"/><circle cx="142" cy="102" r="8" fill="${INK}"/>
    <path d="M100 126 Q120 142 140 126" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
  </svg>`;

/** The game's name, drawn fat and friendly. */
export const wordmark = () =>
  `<svg class="wordmark" viewBox="0 0 640 150" role="img" aria-label="Critter Trail">
    <text x="320" y="104" text-anchor="middle" font-size="104" font-weight="900"
      font-family="ui-rounded, 'SF Pro Rounded', 'Nunito', system-ui, sans-serif"
      fill="#fff" stroke="${INK}" stroke-width="22" stroke-linejoin="round" paint-order="stroke">Critter Trail</text>
    <text x="320" y="104" text-anchor="middle" font-size="104" font-weight="900"
      font-family="ui-rounded, 'SF Pro Rounded', 'Nunito', system-ui, sans-serif"
      fill="#ffd43b" stroke="#f08c00" stroke-width="3" paint-order="stroke">Critter Trail</text>
  </svg>`;

/** A little scribble of bad temper, for over the head of a critter that heard a wrong answer. */
export const grumble = () =>
  `<svg class="grumble" viewBox="0 0 60 48" aria-hidden="true">
    <path d="M8 30 C2 14 22 4 28 16 C30 2 54 6 46 22 C60 24 54 44 40 38 C34 48 16 46 18 36 C8 40 4 36 8 30 Z"
      fill="#4a5170" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M18 24 l8 6 l-8 4 M42 24 l-8 6 l8 4" fill="none" stroke="#fff" stroke-width="3.5"
      stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
