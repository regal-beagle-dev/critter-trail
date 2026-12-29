// The stage: everything that is drawn and everything that moves.
//
// It knows nothing about questions or scores. It is told what to show, a critter, a mood, a
// sum, a walk to the next one, a sky, and it draws that and plays the little celebrations.

import { berry, grumble, heart, paw, standIn, star, wordmark } from './art/bits.js';
import { critterPicture, critterShadow } from './art/critters.js';
import {
  SEAM,
  arena,
  asBackground,
  canvasOf,
  bird,
  bolt,
  butterfly,
  campfire,
  cloud,
  cover,
  farHills,
  ground,
  moon,
  nearHills,
  rain,
  sun,
  tent,
  umbrella,
  umbrellaInHand,
} from './art/scene.js';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// How far each strip of the meadow slides on one walk, as a share of the stage's width. The
// far hills barely move, and the ground goes the whole way.
const WALK = { far: 0.14, near: 0.38, ground: 0.92 };
const WALK_MS = 1500;
// A footfall this often while the hero walks: a puff of dust, and a sound for whoever asked.
const STEP_MS = 210;

const CONFETTI = ['#ff6b9a', '#ffc93c', '#2fb170', '#4dabf7', '#b197fc', '#ff922b'];
const WINGS = ['#ff8fa3', '#ffd43b', '#b197fc', '#74c0fc', '#ffa94d'];
const FEATHERS = ['#4dabf7', '#ff8787', '#ffd43b'];
const BUTTERFLIES = [
  ['#ff8fa3', 28, 30, 17],
  ['#ffd43b', 4, 38, 23],
];

// The same scatter every time, so the night sky is a place and not a shuffle. Each thing
// scattered gets a few numbers from 0 to 1 to be placed and paced by.
function scatter(count, seed, numbers = 3) {
  let at = seed;
  const next = () => {
    at = (at * 16807) % 2147483647;
    return at / 2147483647;
  };
  return Array.from({ length: count }, () => Array.from({ length: numbers }, next));
}

const fixed = (number) => number.toFixed(2);

export class Stage {
  constructor(main, calm = matchMedia('(prefers-reduced-motion: reduce)').matches) {
    this.main = main;
    this.calm = calm;
    this.find = (selector) => main.querySelector(selector);
    this.moved = { far: 0, near: 0, ground: 0 };
    this.dress();
  }

  // The pictures that never change: the meadow, the camp, the game's name, and all three
  // skies. Only the sky that is out is seen.
  dress() {
    this.find('.strip.far').style.backgroundImage = asBackground(farHills());
    // The oaks sway by the picture's own clock, so one that is to hold still is drawn still.
    this.find('.strip.near').style.backgroundImage = asBackground(nearHills(this.calm));
    this.find('.strip.ground').style.backgroundImage = asBackground(ground());
    this.find('.sun').innerHTML = sun();
    this.find('.moon').innerHTML = moon();
    for (const each of this.main.querySelectorAll('.cloud')) each.innerHTML = cloud();
    this.find('.tent').innerHTML = tent();
    this.find('.cover').innerHTML = cover();

    this.find('.fire').innerHTML = campfire();
    this.find('.title').innerHTML = wordmark();

    this.find('.night-sky').innerHTML = `${scatter(36, 11)
      .map(
        ([x, y, size]) =>
          `<i style="left: ${fixed(x * 100)}%; top: ${fixed(y * 40)}%; --size: ${fixed(0.5 + size * 0.9)}cqh; animation-delay: ${fixed(-size * 3)}s"></i>`,
      )
      .join('')}<i class="shooting"></i>`;

    this.find('.butterflies').innerHTML = BUTTERFLIES.map(
      ([color, left, top, lasts]) =>
        `<div class="butterfly" style="left: ${left}%; top: ${top}%; --lasts: ${lasts}s">${butterfly(color)}</div>`,
    ).join('');

    const roam = (share) => `${fixed((share - 0.5) * 30)}cqh`;
    this.find('.fireflies').innerHTML = scatter(10, 5, 9)
      .map(
        ([x, y, pace, ...far]) =>
          `<i style="left: ${fixed(4 + x * 92)}%; top: ${fixed(30 + y * 52)}%; --lasts: ${fixed(5 + pace * 6)}s;
            --x1: ${roam(far[0])}; --y1: ${roam(far[1])}; --x2: ${roam(far[2])}; --y2: ${roam(far[3])};
            --x3: ${roam(far[4])}; --y3: ${roam(far[5])}; animation-delay: ${fixed(-pace * 5)}s, ${fixed(-x * 2.4)}s"></i>`,
      )
      .join('');

    this.find('.rain').innerHTML = `<div class="pour back"></div><div class="pour"></div>${scatter(12, 3)
      .map(
        ([x, y, late]) =>
          `<i class="splash" style="left: ${fixed(x * 96)}%; bottom: ${fixed(2 + y * 26)}%; animation-delay: ${fixed(-late * 1.1)}s"></i>`,
      )
      .join('')}`;
    for (const pour of this.main.querySelectorAll('.rain .pour')) {
      pour.style.backgroundImage = asBackground(rain());
    }

    // The flames change shape by the picture's own clock, which a style sheet can't stop.
    if (this.calm) this.find('.fire svg').pauseAnimations?.();
  }

  show(screen) {
    this.main.dataset.screen = screen;
    this.shelter();
  }

  /** The sky that is out: sunny, night or rainy. The change takes a moment, like weather. */
  sky(sky) {
    this.find('.stage').dataset.sky = sky;
    this.shelter();
  }

  /**
   * Who walks the trail, with an umbrella for rain. A newer arcade gives a `figure`: the
   * player with a body that walks, jumps and slumps by itself. Without one it is the
   * player's picture, or a stand-in, and the style sheet moves it as a whole.
   */
  hero(picture, figure) {
    const walker = this.find('.walker');
    this.figure?.stop();
    this.figure = figure;
    this.sheltered = false;
    walker.replaceChildren();
    if (figure) walker.append(figure.element);
    else if (picture) walker.append(picture);
    else walker.innerHTML = standIn();
    walker.insertAdjacentHTML('beforeend', umbrella());
    this.find('.hero').classList.toggle('posed', Boolean(figure));
    this.act('idle');
    this.shelter();
  }

  /** Asks a hero with a body of its own for a move. Any other hero has no moves to ask for. */
  act(move, how) {
    this.figure?.play(move, how);
  }

  /**
   * Turns a hero with a body of its own to face the way it is going, or back to face out of
   * the picture. An arcade whose players can't turn yet leaves the hero facing out.
   */
  face(way) {
    this.figure?.facing?.(way);
  }

  // On a trail in the rain, a hero with hands holds the umbrella in one of them.
  shelter() {
    if (!this.figure) return;
    const raining =
      this.main.dataset.screen === 'trail' && this.find('.stage').dataset.sky === 'rainy';
    if (raining === this.sheltered) return;
    this.sheltered = raining;
    this.figure.hold(raining ? umbrellaInHand() : null);
  }

  /** Pitches the camp's tent. A tent just changed lands with a little bounce. */
  pitch(kind, changed = false) {
    const pitched = this.find('.tent');
    pitched.innerHTML = tent(kind);
    if (changed) this.bounce(pitched, 'lift', 450);
  }

  /**
   * How the hero and a critter stand: 'side' by side on the path, or 'face' to face in the
   * arena, for the battle to capture it.
   */
  formation(kind) {
    this.find('.stage').dataset.formation = kind;
  }

  get battling() {
    return this.find('.stage').dataset.formation === 'face';
  }

  /** The whole picture shakes, as it does when something big lands. */
  quake() {
    this.bounce(this.find('.stage'), 'quake', 450);
  }

  /** The count on top: courage stars left, and how far along the trail this is. */
  hud(stars, ofStars, step, steps) {
    const courage = this.find('.stars');
    const lost = this.starsShown === stars + 1;
    this.starsShown = stars;
    courage.innerHTML = star().repeat(ofStars);
    [...courage.children].forEach((each, at) => each.classList.toggle('gone', at >= stars));
    courage.setAttribute('aria-label', `Courage: ${stars} of ${ofStars}`);
    if (lost) this.drop(courage.children[stars]);

    const trail = this.find('.steps');
    trail.innerHTML = paw().repeat(steps);
    [...trail.children].forEach((each, at) => {
      each.classList.toggle('done', at < step - 1);
      each.classList.toggle('here', at === step - 1);
    });
    trail.setAttribute('aria-label', `Critter ${step} of ${steps}`);
  }

  // A star that was just lost tumbles off the count.
  drop(slot) {
    if (this.calm || !slot) return;
    const box = slot.getBoundingClientRect();
    const falling = slot.cloneNode(true);
    falling.classList.remove('gone');
    falling.classList.add('falling');
    falling.style.left = `${box.left}px`;
    falling.style.top = `${box.top}px`;
    document.body.append(falling);
    falling
      .animate(
        [
          { transform: 'scale(1.4) rotate(0)', opacity: 1 },
          { transform: 'translateY(-30%) scale(1.3) rotate(-20deg)', opacity: 1, offset: 0.25 },
          { transform: 'translateY(260%) scale(0.7) rotate(140deg)', opacity: 0 },
        ],
        { duration: 800, easing: 'cubic-bezier(.4,0,.8,.6)' },
      )
      .finished.then(() => falling.remove());
  }

  // Paints the arena for one kind of critter: its two halves, the things that critter's
  // canvas is strewn with, rays that turn behind it, and sparks that drift up. The canvas
  // and the rays are cut off at the bolt between the halves.
  paint(kind) {
    const { light, strewn } = canvasOf(kind);
    const far = [...SEAM.map(([x, y]) => `${x}% ${y}%`), '100% 0'].join(', ');
    // Strewn over the far half only, which is everywhere above the line from corner to corner.
    const things = scatter(40, 21, 4)
      .filter(([x, y]) => y * 100 < x * 100 - 9)
      .map(
        ([x, y, size, turn], at) =>
          `<i style="left: ${fixed(x * 100)}%; top: ${fixed(y * 100)}%; width: ${fixed(4 + size * 5)}cqh; rotate: ${fixed(turn * 360)}deg; animation-delay: ${fixed(-size * 6)}s">${strewn[at % strewn.length]}</i>`,
      )
      .join('');
    const sparks = scatter(14, 9)
      .map(
        ([x, y, pace]) =>
          `<b style="left: ${fixed(x * 100)}%; top: ${fixed(40 + y * 60)}%; animation-duration: ${fixed(3 + pace * 3)}s; animation-delay: ${fixed(-pace * 5)}s"></b>`,
      )
      .join('');
    const [red, green, blue] = [1, 3, 5].map((at) => Number.parseInt(light.slice(at, at + 2), 16));
    const painted = this.find('.arena');
    painted.style.setProperty('--ray', `rgb(${red} ${green} ${blue} / 0.2)`);
    painted.style.setProperty('--light', light);
    this.find('.spot').style.setProperty('--light', light);
    painted.innerHTML = `${arena(kind)}<div class="canvas" style="clip-path: polygon(${far})">${things}</div>
      <div class="rays" style="clip-path: polygon(${far})"><i></i></div>${sparks}`;
  }

  /** Puts a critter on its spot, grumpy, with empty hearts over its head. */
  meet(critter, cheers) {
    this.critter = critter;
    if (this.battling) this.paint(critter.kind);
    this.find('.name').textContent = critter.name;
    this.mood('grumpy', false);
    this.hearts(0, cheers);
  }

  /** Changes the critter's face. It gives a little start as it does, and turns right round for joy. */
  mood(mood, start = true) {
    const here = this.find('.critter-here');
    here.innerHTML = critterPicture(this.critter.kind, mood);
    if (mood === 'joy') this.bounce(here, 'twirl', 800);
    else if (start) this.bounce(here, 'lift', 450);
  }

  hearts(full, of, fresh = 0) {
    const cheer = this.find('.cheer');
    cheer.innerHTML = heart().repeat(of);
    // More than five go in two rows, smaller, so they still fit over a critter's head.
    cheer.classList.toggle('many', of > 5);
    [...cheer.children].forEach((each, at) => {
      each.classList.toggle('full', at < full);
      each.classList.toggle('pop', at < full && at >= full - fresh);
    });
    cheer.setAttribute('aria-label', `Cheered up ${full} of ${of}`);
  }

  /** The critter's question, in its bubble: a sum to read, or berries to count. */
  ask(asked) {
    const bubble = this.find('.bubble');
    const things = this.find('.things');
    const counting = Number.isInteger(asked.count);
    this.find('.question').textContent = counting ? '' : asked.question;
    this.find('.question').hidden = counting;
    things.hidden = !counting;
    things.innerHTML = counting ? berry().repeat(asked.count) : '';
    things.classList.toggle('many', counting && asked.count > 10);
    bubble.setAttribute('aria-label', counting ? `How many? ${asked.count} berries` : asked.question);
    bubble.classList.remove('asking');
    // Read the size, so the bubble's little entrance plays again for every question.
    void bubble.offsetWidth;
    bubble.classList.add('asking');
    this.bounce(this.find('.critter-here'), 'speaking', 600);
  }

  hush() {
    this.find('.bubble').classList.remove('asking');
  }

  /** Shows the clock, or hides it for a player who isn't timed. */
  timed(on) {
    this.find('.clock').hidden = !on;
  }

  /** How much time is left, from 1 down to 0. The first half is the fast half. */
  clock(left) {
    const bar = this.find('.clock');
    bar.firstElementChild.style.transform = `scaleX(${left})`;
    bar.classList.toggle('late', left < 0.5);
    bar.classList.toggle('hurry', left < 0.2);
  }

  /** A right answer: hearts fill and float up, the critter lifts, and the hero jumps. */
  cheer(full, of, fresh) {
    this.hearts(full, of, fresh);
    this.mood(full >= of ? 'happy' : 'warming', false);
    this.bounce(this.find('.critter-here'), this.battling ? 'hit' : 'glad', 700);
    this.jump();
    if (this.battling) this.ring(...this.where(this.find('.critter-here'), 0.5, 0.55), false);
    const [x, y] = this.where(this.find('.critter-here'), 0.5, 0.3);
    this.sparks(x, y, fresh > 1 ? 16 : 8, ['#ff6b9a', '#ffc93c', '#fff']);
    for (let at = 0; at < (fresh > 1 ? 4 : 2); at += 1) {
      const floating = document.createElement('b');
      floating.className = 'floating';
      floating.innerHTML = heart();
      const drift = (at % 2 === 0 ? -1 : 1) * (3 + at * 2);
      this.fly(
        floating,
        x + drift,
        y,
        [
          { transform: 'translate(-50%, -50%) scale(0.3)', opacity: 0 },
          { transform: 'translate(-50%, -110%) scale(1)', opacity: 1, offset: 0.25 },
          { transform: `translate(calc(-50% + ${drift}cqh), -330%) scale(0.8)`, opacity: 0 },
        ],
        { duration: 1100, delay: at * 110, easing: 'ease-out', fill: 'backwards' },
      );
    }
  }

  /** A wrong answer: the critter isn't impressed, and the hero knows it. */
  grumble() {
    this.bounce(this.find('.critter-here'), 'shake', 420);
    this.flinch();
    if (this.battling) this.struck();
    const cross = document.createElement('b');
    cross.className = 'cross';
    cross.innerHTML = grumble();
    this.fly(
      cross,
      ...this.where(this.find('.critter-here'), 0.82, 0.08),
      [
        { transform: 'translate(-50%, -50%) scale(0.2) rotate(-12deg)', opacity: 0 },
        { transform: 'translate(-50%, -70%) scale(1) rotate(6deg)', opacity: 1, offset: 0.25 },
        { transform: 'translate(-50%, -80%) scale(1) rotate(-4deg)', opacity: 1, offset: 0.7 },
        { transform: 'translate(-50%, -120%) scale(1.15)', opacity: 0 },
      ],
      { duration: 900, easing: 'ease-out' },
    );
  }

  /** The hero takes a knock: a wrong answer, or the clock running out. */
  flinch() {
    this.bounce(this.find('.hero'), 'flinch', 450);
    this.act('flinch', { next: 'idle' });
  }

  /** In a battle a miss is felt: the picture shakes and goes red for a moment. */
  struck() {
    this.quake();
    if (this.calm) return;
    this.find('.hurt').animate([{ opacity: 0 }, { opacity: 0.5 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' });
  }

  // A ring of light round a place in the picture. It bursts outward, or closes in.
  ring(x, y, closing) {
    const ring = document.createElement('b');
    ring.className = 'ring';
    const small = 'translate(-50%, -50%) scale(0.2)';
    const big = 'translate(-50%, -50%) scale(1.6)';
    this.fly(
      ring,
      x,
      y,
      closing
        ? [
            { transform: big, opacity: 0 },
            { transform: 'translate(-50%, -50%) scale(1)', opacity: 1, offset: 0.4 },
            { transform: small, opacity: 0.9 },
          ]
        : [
            { transform: small, opacity: 0.9 },
            { transform: big, opacity: 0 },
          ],
      { duration: closing ? 620 : 520, easing: closing ? 'ease-in' : 'ease-out' },
    );
  }

  /** The critter is captured: rings of light close in on it, one after another, and it flashes. */
  async capture() {
    this.act('cheer', { next: 'idle' });
    if (this.calm) return;
    const [x, y] = this.where(this.find('.critter-here'), 0.5, 0.55);
    for (let at = 0; at < 3; at += 1) {
      this.ring(x, y, true);
      await wait(170);
    }
    await wait(300);
    this.bounce(this.find('.critter-here'), 'hit', 700);
    this.find('.flash').animate([{ opacity: 0 }, { opacity: 0.7 }, { opacity: 0 }], { duration: 380, easing: 'ease-out' });
    this.sparks(x, y, 18, ['#fff', '#ffe066', '#ff8be0', '#74f0ff']);
  }

  /** The hero jumps for joy. */
  jump() {
    this.bounce(this.find('.hero'), 'cheering', 1100);
    this.act('jump', { next: 'idle' });
  }

  /** The hero says hello, to whoever poked them at camp. */
  hello() {
    if (this.figure) this.act('wave', { next: 'idle' });
    else this.jump();
  }

  /** The hero hangs their head when a trail is lost, and lifts it again at camp. */
  slump(down) {
    const hero = this.find('.hero');
    if (hero.classList.contains('down') === down) return;
    hero.classList.toggle('down', down);
    this.act(down ? 'slump' : 'idle');
  }

  /** Puts up the card that says a trail is over, or takes it down. */
  over(up) {
    this.find('.lost').hidden = !up;
  }

  bounce(element, name, ms) {
    element.classList.remove(name);
    void element.offsetWidth;
    element.classList.add(name);
    setTimeout(() => element.classList.remove(name), ms);
  }

  /** A trail begins: the hero walks on from the left, and the first critter hops in. */
  async enter() {
    if (this.calm) return;
    const hero = this.find('.hero');
    const spot = this.find('.spot');
    const hop = (across, up, squash) =>
      `translate(${across}cqw, ${-up}cqh) scale(${squash ? '1.08, 0.92' : '1, 1'})`;
    hero.classList.add('walking');
    this.face('right');
    this.act('run');
    await Promise.all([
      hero.animate([{ translate: '-45cqw 0' }, { translate: '0 0' }], { duration: 800, easing: 'ease-out' })
        .finished,
      spot.animate(
        [
          { transform: hop(36, 0), easing: 'ease-out' },
          { transform: hop(30, 16), easing: 'ease-in' },
          { transform: hop(24, 0, true), easing: 'ease-out' },
          { transform: hop(18, 13), easing: 'ease-in' },
          { transform: hop(12, 0, true), easing: 'ease-out' },
          { transform: hop(6, 10), easing: 'ease-in' },
          { transform: hop(0, 0, true), easing: 'ease-out' },
          { transform: hop(0, 0) },
        ],
        { duration: 900 },
      ).finished,
    ]);
    hero.classList.remove('walking');
    this.face('front');
    this.act('idle');
    this.dust(...this.where(spot, 0.5, 0.97), 4);
  }

  /**
   * The walk to the next critter: the meadow slides by, the one just cheered up is left
   * behind, and the next comes into view. Call it with the next critter already on its
   * spot. `onStep` is called at every footfall.
   */
  async walk(left, onStep = () => {}) {
    if (this.calm) return;
    const width = this.find('.stage').clientWidth;
    const hero = this.find('.hero');
    const spot = this.find('.spot');
    const timing = { duration: WALK_MS, easing: 'ease-in-out', fill: 'forwards' };

    // The one left behind is a copy that slides off with the ground.
    const behind = spot.cloneNode(true);
    behind.querySelector('.critter-here').innerHTML = left;
    behind.querySelector('.cheer').remove();
    behind.querySelector('.name').remove();
    spot.before(behind);
    hero.classList.add('walking');
    this.face('right');
    this.act('walk');
    const steps = setInterval(() => {
      onStep();
      this.dust(...this.where(hero, 0.35, 0.96), 1);
    }, STEP_MS);

    const moving = Object.entries(WALK).map(([strip, share]) => {
      const from = this.moved[strip];
      this.moved[strip] -= share * width;
      return this.find(`.strip.${strip}`).animate(
        [{ backgroundPositionX: `${from}px` }, { backgroundPositionX: `${this.moved[strip]}px` }],
        timing,
      ).finished;
    });
    const slide = WALK.ground * width;
    moving.push(
      behind.animate([{ transform: 'none' }, { transform: `translateX(${-slide}px)` }], timing).finished,
      spot.animate([{ transform: `translateX(${slide}px)` }, { transform: 'none' }], timing).finished,
    );
    await Promise.all(moving);

    clearInterval(steps);
    for (const [strip, at] of Object.entries(this.moved)) {
      this.find(`.strip.${strip}`).style.backgroundPositionX = `${at}px`;
    }
    behind.remove();
    hero.classList.remove('walking');
    this.face('front');
    this.act('idle');
  }

  /**
   * A cut to the next meeting, for when it isn't a walk away: the picture flashes, `change`
   * sets up what comes next while nothing can be seen, and the two of them slide in.
   */
  async cut(change) {
    if (this.calm) {
      change();
      return;
    }
    const flash = this.find('.flash');
    const hero = this.find('.hero');
    const spot = this.find('.spot');
    await flash.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: 'ease-in', fill: 'forwards' })
      .finished;
    change();
    const sliding = { duration: 520, easing: 'cubic-bezier(.2,.9,.3,1.15)', fill: 'backwards' };
    await Promise.all([
      flash.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-out', fill: 'forwards' })
        .finished,
      hero.animate([{ translate: '-60cqw 0' }, { translate: '0 0' }], sliding).finished,
      spot.animate([{ translate: '60cqw 0' }, { translate: '0 0' }], sliding).finished,
    ]);
    this.dust(...this.where(spot, 0.5, 0.97), 4);
  }

  /** Says something big across the picture for a moment. A battle's words come down hard. */
  async banner(words, ms, battle = false) {
    const banner = this.find('.banner');
    // A later banner takes the picture over, and this one leaves it alone.
    const mine = Symbol(words);
    this.bannered = mine;
    banner.textContent = words;
    banner.classList.toggle('battle', battle);
    banner.classList.remove('up', 'down');
    void banner.offsetWidth;
    banner.classList.add('up');
    await wait(ms);
    if (this.bannered !== mine) return;
    banner.classList.add('down');
    await wait(180);
    if (this.bannered === mine) banner.classList.remove('up', 'down');
  }

  /** Where a point of something is in the picture, as shares of the picture's size. */
  where(element, across = 0.5, down = 0.5) {
    const picture = this.find('.stage').getBoundingClientRect();
    const box = element.getBoundingClientRect();
    return [
      ((box.left + box.width * across - picture.left) / picture.width) * 100,
      ((box.top + box.height * down - picture.top) / picture.height) * 100,
    ];
  }

  // Lets one small thing loose in the picture, and clears it away when it has had its moment.
  fly(piece, x, y, frames, timing) {
    if (this.calm) return;
    piece.style.left = `${x}%`;
    piece.style.top = `${y}%`;
    this.find('.sparks').append(piece);
    piece.animate(frames, timing).finished.then(() => piece.remove());
  }

  /** A burst of little squares from a place in the picture. */
  sparks(x, y, count = 12, colors = CONFETTI) {
    for (let at = 0; at < count; at += 1) {
      const spark = document.createElement('i');
      const turn = (Math.PI * 2 * at) / count + Math.random() * 0.6;
      const far = 12 + Math.random() * 16;
      spark.style.background = colors[at % colors.length];
      this.fly(
        spark,
        x,
        y,
        [
          { transform: 'translate(-50%, -50%) scale(0.4)', opacity: 1 },
          {
            transform: `translate(calc(-50% + ${Math.cos(turn) * far}cqh), calc(-50% + ${Math.sin(turn) * far - 6}cqh)) rotate(${200 + Math.random() * 300}deg) scale(1)`,
            opacity: 1,
            offset: 0.6,
          },
          {
            transform: `translate(calc(-50% + ${Math.cos(turn) * far * 1.2}cqh), calc(-50% + ${Math.sin(turn) * far + 14}cqh)) rotate(520deg) scale(0.6)`,
            opacity: 0,
          },
        ],
        { duration: 900 + Math.random() * 400, easing: 'cubic-bezier(.2,.7,.3,1)' },
      );
    }
  }

  /** Puffs of dust kicked up from a place on the ground. */
  dust(x, y, count) {
    for (let at = 0; at < count; at += 1) {
      const puff = document.createElement('i');
      puff.className = 'dust';
      const away = count === 1 ? -5 : (at - (count - 1) / 2) * 5;
      this.fly(
        puff,
        x,
        y,
        [
          { transform: 'translate(-50%, -50%) scale(0.4)', opacity: 0.7 },
          { transform: `translate(calc(-50% + ${away}cqh), -160%) scale(1.6)`, opacity: 0 },
        ],
        { duration: 520, easing: 'ease-out' },
      );
    }
  }

  /** Confetti over the whole picture. */
  confetti() {
    for (const [x, y] of [
      [30, 30],
      [50, 22],
      [70, 30],
    ]) {
      this.sparks(x, y, 14);
    }
  }

  /**
   * The critters gathered, in a row. A friend is in full color with its name. One cheered
   * up on a trail but not yet a friend is paler, with paw prints for the trails so far.
   * One never met is only a shape.
   */
  friends(list) {
    const gathered = this.find('.friends');
    gathered.style.setProperty('--columns', Math.max(1, list.length));
    gathered.replaceChildren(
      ...list.map(({ critter, friend, met, paws, of, fresh, isNew }, at) => {
        const one = document.createElement('div');
        one.className = `friend ${friend ? 'pal' : met ? 'shy' : 'stranger'}`;
        one.classList.toggle('new', Boolean(isNew));
        one.style.setProperty('--at', at);
        one.dataset.critter = critter.id;
        one.setAttribute('role', 'img');

        if (!friend && !met) {
          one.innerHTML = critterShadow(critter.kind);
          one.setAttribute('aria-label', 'A critter not met yet');
          return one;
        }
        one.innerHTML = critterPicture(critter.kind, friend ? 'happy' : 'warming');
        const tag = document.createElement('div');
        tag.className = 'tag';
        const called = document.createElement('p');
        called.className = 'called';
        called.textContent = critter.name;
        tag.append(called);
        one.setAttribute('aria-label', `${critter.name}, a friend`);
        if (!friend && of) {
          tag.append(this.prints(paws, of, fresh));
          one.setAttribute('aria-label', `${critter.name}, cheered up on ${paws} of ${of} trails`);
        }
        one.append(tag);
        return one;
      }),
    );
  }

  /** Paw prints for the trails a critter has been cheered up on, of as many as it takes. */
  prints(paws, of, fresh = false) {
    const prints = document.createElement('div');
    prints.className = 'paws';
    prints.innerHTML = paw().repeat(of);
    [...prints.children].forEach((print, nth) => {
      print.classList.toggle('done', nth < paws);
      print.classList.toggle('new', Boolean(fresh) && nth === paws - 1);
    });
    return prints;
  }

  // What the camp does when it is touched. Each takes the place touched, as shares of the
  // picture's size.

  /** A critter by the fire that was touched hops, and a heart comes off it. */
  perk(friend) {
    this.bounce(friend, 'poked', 1000);
    const floating = document.createElement('b');
    floating.className = 'floating';
    floating.innerHTML = heart();
    this.fly(
      floating,
      ...this.where(friend, 0.5, 0.25),
      [
        { transform: 'translate(-50%, -50%) scale(0.3)', opacity: 0 },
        { transform: 'translate(-50%, -110%) scale(1)', opacity: 1, offset: 0.25 },
        { transform: 'translate(-50%, -330%) scale(0.8)', opacity: 0 },
      ],
      { duration: 1000, easing: 'ease-out' },
    );
  }

  /** The fire, poked, throws up sparks. */
  stoke() {
    this.sparks(...this.where(this.find('.fire'), 0.5, 0.45), 12, ['#ffd43b', '#ff922b', '#fff3bf']);
  }

  /** Butterflies come out from under a finger and flutter off. */
  flutter(x, y) {
    for (let at = 0; at < 3; at += 1) {
      const flit = document.createElement('b');
      flit.className = 'flit';
      flit.innerHTML = butterfly(WINGS[Math.floor(Math.random() * WINGS.length)]);
      const across = (at - 1) * 14 + (Math.random() - 0.5) * 8;
      const up = 22 + Math.random() * 14;
      this.fly(
        flit,
        x,
        y,
        [
          { transform: 'translate(-50%, -50%) scale(0.2) rotate(0deg)', opacity: 0 },
          { transform: `translate(calc(-50% + ${across * 0.3}cqh), calc(-50% - ${up * 0.3}cqh)) scale(1) rotate(${across}deg)`, opacity: 1, offset: 0.2 },
          { transform: `translate(calc(-50% + ${across * 0.5}cqh), calc(-50% - ${up * 0.55}cqh)) scale(1) rotate(${-across}deg)`, opacity: 1, offset: 0.5 },
          { transform: `translate(calc(-50% + ${across * 1.2}cqh), calc(-50% - ${up}cqh)) scale(0.9) rotate(${across}deg)`, opacity: 1, offset: 0.85 },
          { transform: `translate(calc(-50% + ${across * 1.5}cqh), calc(-50% - ${up * 1.25}cqh)) scale(0.7)`, opacity: 0 },
        ],
        { duration: 1900 + Math.random() * 600, delay: at * 90, easing: 'ease-out', fill: 'backwards' },
      );
    }
  }

  /** A few birds cross the sky at the height it was touched. */
  flock(y) {
    const eastward = Math.random() < 0.5;
    for (let at = 0; at < 3; at += 1) {
      const fowl = document.createElement('b');
      fowl.className = 'fowl';
      fowl.innerHTML = bird(FEATHERS[at % FEATHERS.length]);
      const turned = eastward ? 1 : -1;
      const dip = 3 + Math.random() * 4;
      this.fly(
        fowl,
        eastward ? -8 : 108,
        y + (at - 1) * 5,
        [
          { transform: `translate(-50%, -50%) scaleX(${turned})` },
          { transform: `translate(calc(-50% + ${turned * 58}cqw), calc(-50% - ${dip}cqh)) scaleX(${turned})`, offset: 0.5 },
          { transform: `translate(calc(-50% + ${turned * 118}cqw), -50%) scaleX(${turned})` },
        ],
        { duration: 2300 + at * 260, delay: at * 170, easing: 'linear', fill: 'backwards' },
      );
    }
  }

  /** Lightning comes down where the sky was touched, and the whole picture lights up. */
  thunder(x) {
    const fork = document.createElement('b');
    fork.className = 'fork';
    fork.innerHTML = bolt();
    this.fly(fork, x, 0, [{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], { duration: 420 });
    if (this.calm) return;
    this.find('.flash').animate(
      [{ opacity: 0 }, { opacity: 0.55 }, { opacity: 0.1 }, { opacity: 0.45 }, { opacity: 0 }],
      { duration: 520, easing: 'ease-out' },
    );
  }

  /** A shooting star crosses the place that was touched, and leaves a twinkle there. */
  shoot(x, y) {
    const streak = document.createElement('b');
    streak.className = 'streak';
    this.fly(
      streak,
      x,
      y,
      [
        { transform: 'translate(calc(-50% + 40cqh), calc(-50% - 18cqh)) rotate(-24deg)', opacity: 0 },
        { transform: 'translate(calc(-50% + 26cqh), calc(-50% - 12cqh)) rotate(-24deg)', opacity: 1, offset: 0.2 },
        { transform: 'translate(-50%, -50%) rotate(-24deg)', opacity: 1, offset: 0.6 },
        { transform: 'translate(calc(-50% - 26cqh), calc(-50% + 12cqh)) rotate(-24deg)', opacity: 0 },
      ],
      { duration: 700, easing: 'ease-in' },
    );
    setTimeout(() => this.sparks(x, y, 7, ['#fff', '#fff3bf', '#ffe066']), 380);
  }
}
