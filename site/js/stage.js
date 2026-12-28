// The stage: everything that is drawn and everything that moves.
//
// It knows nothing about questions or scores. It is told what to show, a critter, a mood, a
// sum, a walk to the next one, a sky, and it draws that and plays the little celebrations.

import { berry, grumble, heart, paw, standIn, star, wordmark } from './art/bits.js';
import { critterPicture, critterShadow } from './art/critters.js';
import {
  asBackground,
  butterfly,
  campfire,
  cloud,
  farHills,
  ground,
  moon,
  nearHills,
  rain,
  sun,
  tent,
} from './art/scene.js';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// How far each strip of the meadow slides on one walk, as a share of the stage's width. The
// far hills barely move, and the ground goes the whole way.
const WALK = { far: 0.14, near: 0.38, ground: 0.92 };
const WALK_MS = 1500;
// A footfall this often while the hero walks: a puff of dust, and a sound for whoever asked.
const STEP_MS = 210;

const CONFETTI = ['#ff6b9a', '#ffc93c', '#2fb170', '#4dabf7', '#b197fc', '#ff922b'];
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
    this.find('.strip.near').style.backgroundImage = asBackground(nearHills());
    this.find('.strip.ground').style.backgroundImage = asBackground(ground());
    this.find('.sun').innerHTML = sun();
    this.find('.moon').innerHTML = moon();
    for (const each of this.main.querySelectorAll('.cloud')) each.innerHTML = cloud();
    this.find('.tent').innerHTML = tent();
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

    this.find('.rain').innerHTML = `<div class="sheet back"></div><div class="sheet"></div>${scatter(12, 3)
      .map(
        ([x, y, late]) =>
          `<i class="splash" style="left: ${fixed(x * 96)}%; bottom: ${fixed(2 + y * 26)}%; animation-delay: ${fixed(-late * 1.1)}s"></i>`,
      )
      .join('')}`;
    for (const sheet of this.main.querySelectorAll('.rain .sheet')) {
      sheet.style.backgroundImage = asBackground(rain());
    }

    // The flames change shape by the picture's own clock, which a style sheet can't stop.
    if (this.calm) this.find('.fire svg').pauseAnimations?.();
  }

  show(screen) {
    this.main.dataset.screen = screen;
  }

  /** The sky that is out: sunny, night or rainy. The change takes a moment, like weather. */
  sky(sky) {
    this.find('.stage').dataset.sky = sky;
  }

  /** Who walks the trail: the player's own picture, or a stand-in. */
  hero(picture) {
    const walker = this.find('.walker');
    walker.replaceChildren();
    if (picture) walker.append(picture);
    else walker.innerHTML = standIn();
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

  /** Puts a critter on its spot, grumpy, with empty hearts over its head. */
  meet(critter, cheers) {
    this.critter = critter;
    this.find('.name').textContent = critter.name;
    this.mood('grumpy', false);
    this.hearts(0, cheers);
  }

  /** Changes the critter's face. It gives a little start as it does. */
  mood(mood, start = true) {
    const here = this.find('.critter-here');
    here.innerHTML = critterPicture(this.critter.kind, mood);
    if (start) this.bounce(here, 'lift', 450);
  }

  hearts(full, of, fresh = 0) {
    const cheer = this.find('.cheer');
    cheer.innerHTML = heart().repeat(of);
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
    this.mood(full >= of ? 'happy' : 'warming');
    this.bounce(this.find('.hero'), 'cheering', 1100);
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
  }

  /** Says something big across the picture for a moment. */
  async banner(words, ms) {
    const banner = this.find('.banner');
    // A later banner takes the picture over, and this one leaves it alone.
    const mine = Symbol(words);
    this.bannered = mine;
    banner.textContent = words;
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
   * The critters there are, gathered. A friend is in full color with its name. One cheered
   * up on a trail but not yet a friend hangs back, with paw prints for the trails so far.
   * One never met is only a shape. Friends stand in front, and when there are many the rest
   * stand in a row behind.
   */
  friends(list, rows = list.length > 4 ? 2 : 1) {
    const standing = ({ friend, met }) => (friend ? 0 : met ? 1 : 2);
    const sorted = [...list].sort((one, other) => standing(one) - standing(other));
    const inFront = Math.ceil(sorted.length / rows);
    const gathered = this.find('.friends');
    gathered.style.setProperty('--columns', inFront * 2 + (rows > 1 ? 1 : 0));

    gathered.replaceChildren(
      ...sorted.map((each, at) => {
        const { critter, friend, met, paws, of, fresh, isNew } = each;
        const front = at < inFront;
        const one = document.createElement('div');
        one.className = `friend ${['pal', 'shy', 'stranger'][standing(each)]} ${front ? 'front' : 'back'}`;
        one.classList.toggle('new', Boolean(isNew));
        one.style.setProperty('--at', at);
        // The back row stands half a place along, so its faces show between the front's.
        one.style.gridColumn = `${front ? at * 2 + 1 : (at - inFront) * 2 + 2} / span 2`;
        one.style.gridRow = 1;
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
          const prints = document.createElement('div');
          prints.className = 'paws';
          prints.innerHTML = paw().repeat(of);
          [...prints.children].forEach((print, nth) => {
            print.classList.toggle('done', nth < paws);
            print.classList.toggle('new', Boolean(fresh) && nth === paws - 1);
          });
          tag.append(prints);
          one.setAttribute('aria-label', `${critter.name}, cheered up on ${paws} of ${of} trails`);
        }
        one.append(tag);
        return one;
      }),
    );
  }
}
