import {
  afterTrail,
  bringToFire,
  byTheFire,
  isFriend,
  nearlyFriends,
  nextTent,
  pawsFor,
  readCamp,
} from './camp.js';
import { CRITTERS, practicing, pressKind, questionFrom, readyFor, SIGNS } from './cast.js';
import { Clock } from './clock.js';
import { localMath } from './facts.js';
import { fillBook, fillSignpost } from './menus.js';
import { keepSky, keepSound, rulesFrom, skyChosen, soundOn } from './settings.js';
import { skyFor } from './sky.js';
import { Sounds } from './sounds.js';
import { Stage } from './stage.js';
import { Trail } from './trail.js';
import { VERSION } from './version.js';

// The arcade's script. Outside the arcade it isn't there, and the game plays on without it:
// no menu, nobody playing, nothing recorded, and a camp that lasts until the page is shut.
const { jamma } = await import('/jamma.js').catch(() => ({}));

const main = document.querySelector('main');
const find = (selector) => main.querySelector(selector);
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const stage = new Stage(main);
const sounds = new Sounds(soundOn());

// The trail has one name for the arcade's reports. More places can follow.
const PLACE = 'meadow';

// A moment to enjoy a right answer before the next question, and a longer one to see the
// answer that was missed.
const AFTER_RIGHT_MS = 850;
const AFTER_MISS_MS = 1400;

// How long the camp waits after a change before it is saved, so a tent tried on five times
// is saved once.
const KEEP_AFTER_MS = 1500;
// The camp answers a touch this often and no more, so a drumming finger isn't a storm.
const POKE_EVERY_MS = 160;

let player;
let math = localMath();
let rules = rulesFrom();
let camp = readCamp(null);
let trail;
// The player's facts, kept to the kinds they picked for the trail being walked.
let trailMath = math;
let run;
let asked;
let question;
// True while something is playing out and a press should wait: a cheer, a walk, a banner.
let busy = true;

const clock = new Clock({ onTick: (left) => stage.clock(left), onUp: () => timeUp() });
(function watch() {
  clock.tick();
  requestAnimationFrame(watch);
})();

// What the arcade says about whoever is playing: the facts they practice, and the rules a
// grown-up set for this game. Asked again as each trail starts.
async function learn() {
  const [facts, settings] = await Promise.all([jamma?.math?.(), jamma?.settings?.()]);
  math = facts ?? localMath();
  rules = rulesFrom(settings);
  document.querySelector('.trails-it-takes').textContent =
    rules.toBefriend === 1 ? '1 trail' : `${rules.toBefriend} trails`;
}

// The camp is the save. A change made at the camp is saved a moment later, and at once
// when the player leaves it.
let keeping;
function keepSoon() {
  clearTimeout(keeping);
  keeping = setTimeout(keepNow, KEEP_AFTER_MS);
}
function keepNow() {
  if (keeping === undefined) return;
  clearTimeout(keeping);
  keeping = undefined;
  jamma?.save(camp);
}

// One critter as the camp and the book show it. `cheered` are the ones cheered up on the
// trail just walked, and `befriended` the ones that became friends on it.
const about = (critter, cheered = [], befriended = []) => ({
  critter,
  friend: isFriend(camp, critter.id, rules.toBefriend),
  met: pawsFor(camp, critter.id, rules.toBefriend) > 0,
  paws: pawsFor(camp, critter.id, rules.toBefriend),
  of: rules.toBefriend,
  fresh: cheered.includes(critter.id),
  isNew: befriended.includes(critter.id),
});

// Every critter, the ones this player is ready to meet first. So a camp with places left
// by the fire shows who is out there to find.
function everyone() {
  const ready = readyFor(math);
  return [...ready, ...CRITTERS.filter((each) => !ready.includes(each))];
}

// Who sits by the fire.
function fireside() {
  const ids = byTheFire(
    camp,
    everyone().map((each) => each.id),
    rules.toBefriend,
  );
  return ids.map((id) => CRITTERS.find((each) => each.id === id));
}

// The sky over this camp: the player's pick, or the one its trails have turned it to.
function showSky() {
  stage.sky(skyFor(skyChosen(), camp.trails));
}

function showCamp() {
  clock.stop();
  showSky();
  stage.over(false);
  stage.slump(false);
  stage.formation('side');
  stage.pitch(camp.tent);
  stage.friends(fireside().map((critter) => about(critter)));
  find('.who').textContent = player ? `${player.nickname}’s camp` : 'Your camp';
  stage.show('camp');
  find('.go').focus({ preventScroll: true });
}

function showHud() {
  stage.hud(trail.stars, trail.rules.stars, trail.number, trail.length);
}

// The book: every critter there is, and a way to bring one to the fire.
const book = document.querySelector('.book');
function showBook() {
  const byFire = fireside();
  fillBook(
    book,
    everyone().map((critter) => ({
      ...about(critter),
      byFire: byFire.includes(critter),
      sign: SIGNS[critter.skill],
    })),
    (id) => {
      const before = camp;
      camp = bringToFire(
        camp,
        id,
        everyone().map((each) => each.id),
        rules.toBefriend,
      );
      if (camp === before) return;
      sounds.play('poke');
      keepSoon();
      stage.friends(fireside().map((critter) => about(critter)));
      showBook();
    },
  );
  if (!book.open) book.showModal();
}

// The signpost: a trail about everything the player practices, or only some kinds of it.
// A player who practices one kind has nothing to pick, and goes straight on.
const signpost = document.querySelector('.signpost');
let picking = [];
function showSignpost() {
  const kinds = math.skills ?? [];
  fillSignpost(signpost, kinds, picking, readyFor(practicing(math, picking)), (skill) => {
    sounds.play('tap');
    picking = skill
      ? pressKind(
          picking,
          skill,
          kinds.map((each) => each.skill),
        )
      : [];
    showSignpost();
  });
  if (!signpost.open) signpost.showModal();
}

function pickTrail() {
  sounds.play('tap');
  const kinds = (math.skills ?? []).map((each) => each.skill);
  if (kinds.length < 2) {
    startTrail();
    return;
  }
  picking = camp.practice.filter((each) => kinds.includes(each));
  showSignpost();
  signpost.querySelector('.start').focus({ preventScroll: true });
}

async function startTrail() {
  busy = true;
  keepNow();
  // Not waited for: this trail goes by what is known, and the next by the newest.
  learn();
  trailMath = practicing(math, camp.practice);
  // A critter one trail from being a friend is met in a battle to capture it.
  const nearly = nearlyFriends(
    camp,
    CRITTERS.map((each) => each.id),
    rules.toBefriend,
  );
  trail = new Trail(readyFor(trailMath), rules, nearly);
  run = jamma?.start({ version: VERSION });
  run?.level(PLACE, 'started');
  stage.over(false);
  stage.slump(false);
  stage.formation(trail.formation);
  stage.meet(trail.critter, trail.rules.cheers);
  showHud();
  stage.hush();
  find('.answers').replaceChildren();
  stage.show('trail');
  if (trail.formation === 'side') {
    sounds.play('hops');
    await stage.enter();
  } else {
    sounds.play('whoosh');
    await stage.cut(() => {});
    await faceToFace();
  }
  ask();
}

// Face to face is the battle to capture a critter, and it says so.
async function faceToFace() {
  sounds.play('battle');
  stage.quake();
  await stage.banner(`Capture ${trail.critter.name}!`, 1500, true);
}

function ask() {
  asked = questionFrom(trail.critter, trailMath);
  if (!asked) {
    finish();
    return;
  }
  // A player with the clock off has all the time they need, and the arcade is told no time.
  // Face to face it is told no time either, so it pays nothing extra for a fast answer.
  const timed = trailMath.clock !== false;
  const bonus = timed && trail.formation === 'side';
  question = run?.ask(bonus ? { ...asked, seconds: rules.seconds } : asked);
  stage.ask(asked);
  stage.timed(timed);
  offer(asked);
  sounds.play('ask');
  trailMath.say?.(asked);
  if (timed) clock.start(rules.seconds);
  else clock.stop();
  busy = false;
}

// The answers, as big buttons, dealt out one after another.
function offer({ choices }) {
  find('.answers').replaceChildren(
    ...choices.map((choice, at) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.choice = choice;
      button.style.setProperty('--at', at);
      button.textContent = choice;
      button.addEventListener('click', () => pick(choice, button));
      return button;
    }),
  );
}

async function pick(choice, button) {
  if (busy || button.disabled) return;
  question?.pick(choice);

  if (choice !== asked.correct) {
    trail.wrong();
    button.disabled = true;
    button.classList.add('wrong');
    sounds.play('wrong');
    stage.grumble();
    showHud();
    if (trail.over) {
      busy = true;
      clock.stop();
      await wait(AFTER_RIGHT_MS);
      finish();
    }
    return;
  }

  busy = true;
  // The first half of the clock is the fast half. With no clock nothing is fast, and
  // nothing is face to face.
  const fast = trail.formation === 'side' && clock.running && clock.left >= 0.5;
  clock.stop();
  const cheers = trail.right(fast);
  for (const each of find('.answers').children) each.classList.add(each === button ? 'right' : 'away');
  sounds.play(fast ? 'fast' : 'right');
  if (trail.formation === 'face') sounds.play('hit');
  stage.cheer(trail.mood, trail.rules.cheers, cheers);
  if (fast) stage.banner('Fast!', 700);
  await wait(AFTER_RIGHT_MS);
  stage.hush();

  if (!trail.cheeredUp) {
    ask();
    return;
  }
  await cheeredUp();
}

// The critter is all the way cheered up: a moment of joy, then on to the next. Two met side
// by side are a walk apart. Any other pair is a cut, since the picture changes its shape.
async function cheeredUp() {
  const { critter, formation: was } = trail;
  const captured = was === 'face';
  find('.answers').replaceChildren();
  if (captured) await stage.capture();
  stage.mood('joy');
  stage.confetti();
  sounds.play(captured ? 'friend' : 'cheer');
  await stage.banner(captured ? `You captured ${critter.name}!` : `${critter.name} cheered up!`, captured ? 2200 : 1500, captured);
  const left = find('.critter-here').innerHTML;
  trail.moveOn();
  if (trail.won) {
    finish();
    return;
  }
  const next = () => {
    stage.formation(trail.formation);
    stage.meet(trail.critter, trail.rules.cheers);
    showHud();
  };
  if (was === 'side' && trail.formation === 'side') {
    next();
    await stage.walk(left, () => sounds.play('step'));
  } else {
    sounds.play('whoosh');
    await stage.cut(next);
    if (trail.formation === 'face') await faceToFace();
  }
  ask();
}

async function timeUp() {
  if (busy) return;
  busy = true;
  question?.timeUp();
  trail.timeUp();
  sounds.play('wrong');
  stage.flinch();
  showHud();
  // The answer that was wanted is shown, so the miss teaches something.
  for (const each of find('.answers').children) {
    each.disabled = true;
    each.classList.add(each.dataset.choice === asked.correct ? 'right' : 'away');
  }
  await wait(AFTER_MISS_MS);
  stage.hush();
  if (trail.over) finish();
  else ask();
}

async function finish() {
  busy = true;
  clock.stop();
  stage.hush();
  const { outcome, score, stats } = trail.result;
  run?.level(PLACE, outcome === 'won' ? 'passed' : 'failed');
  run?.finish({ outcome, score, stats });
  run = undefined;

  const after = afterTrail(camp, trail.cheered, rules.toBefriend);
  camp = after.camp;
  // The camp is the save: the arcade keeps it, and it follows the player.
  clearTimeout(keeping);
  keeping = undefined;
  jamma?.save(camp);
  find('.answers').replaceChildren();

  if (outcome !== 'won') {
    // Out of courage: the trail stays on the picture, and the only way on is back to camp.
    sounds.play('lost');
    stage.slump(true);
    stage.over(true);
    find('.to-camp').focus({ preventScroll: true });
    busy = false;
    return;
  }

  const names = after.befriended.map((id) => CRITTERS.find((each) => each.id === id).name);
  find('.result').textContent = 'Trail done!';
  find('.tally').textContent = `${stats.cheered} critters cheered up, with ${stats.right} right answers.`;
  // A trail walked is time gone by: back at camp the sky has changed.
  showSky();
  stage.formation('side');
  stage.pitch(camp.tent);
  // By the fire for now: whoever was on the trail, new friends first.
  const met = [...new Set(trail.met)].sort(
    (one, other) => after.befriended.includes(other.id) - after.befriended.includes(one.id),
  );
  stage.friends(met.slice(0, 3).map((critter) => about(critter, trail.cheered, after.befriended)));
  stage.show('done');
  find('.again').focus({ preventScroll: true });

  if (names.length > 0) {
    sounds.play('friend');
    stage.confetti();
    await stage.banner(`New friend: ${names.join(' and ')}!`, 2400);
  } else {
    sounds.play('cheer');
    stage.confetti();
  }
  busy = false;
}

// The main menu: who is playing? Behind it the critters wait, already happy.
async function whoIsPlaying() {
  run = undefined;
  clock.stop();
  stage.sky('sunny');
  stage.over(false);
  stage.slump(false);
  stage.formation('side');
  // Six of them, and not the same six every time.
  const waiting = [...CRITTERS].sort(() => Math.random() - 0.5).slice(0, 6);
  stage.friends(waiting.map((critter) => ({ critter, friend: true })));
  stage.show('menu');

  const players = await jamma.players();
  find('.players').replaceChildren(
    ...players.map((each) => {
      const button = document.createElement('button');
      button.type = 'button';
      const drawn = jamma.avatar(each);
      if (drawn) button.append(drawn);
      button.append(each.nickname);
      button.addEventListener('click', () => enterCamp(each));
      return button;
    }),
  );
  // An arcade with no players yet can still be played. The lobby asks whose game it was.
  find('.nobody').hidden = players.length > 0;
  find('.just-play').hidden = players.length > 0;
}

// Picking a player goes straight to their camp. There is no "start new": a camp is a
// collection, and wiping it by a slip of the finger would undo weeks of trails.
async function enterCamp(who) {
  sounds.play('tap');
  player = who ?? undefined;
  if (player) await jamma.pick(player.id);
  const [saved, picture] = await Promise.all([jamma?.load(), pictureOf(player), learn()]);
  camp = readCamp(saved);
  // A newer arcade gives the player a body that moves. An older one only draws them.
  stage.hero(picture, jamma?.figure?.(player));
  showCamp();
}

// The arcade draws the player. The stage only needs the picture as an image.
async function pictureOf(who) {
  const address = await jamma?.avatarUrl?.(who);
  if (!address) return undefined;
  const picture = new Image();
  picture.alt = '';
  picture.src = address;
  try {
    await picture.decode();
    return picture;
  } catch {
    return undefined;
  }
}

// The camp answers a touch. The things in it each do their own trick, and anywhere else
// it is the sky's: butterflies and birds by day, a shooting star at night, thunder in rain.
let poked = 0;
function poke(event) {
  const screen = main.dataset.screen;
  if ((screen !== 'camp' && screen !== 'done') || event.target.closest('.lost')) return;
  if (event.timeStamp - poked < POKE_EVERY_MS) return;
  poked = event.timeStamp;

  const friend = event.target.closest('.friend');
  if (friend) {
    stage.perk(friend);
    sounds.play('poke');
    return;
  }
  if (event.target.closest('.hero')) {
    stage.hello();
    sounds.play('right');
    return;
  }
  if (event.target.closest('.fire')) {
    stage.stoke();
    sounds.play('crackle');
    return;
  }
  if (event.target.closest('.tent')) {
    camp = nextTent(camp);
    stage.pitch(camp.tent, true);
    sounds.play('pitch');
    keepSoon();
    return;
  }

  const picture = find('.stage').getBoundingClientRect();
  const x = ((event.clientX - picture.left) / picture.width) * 100;
  const y = ((event.clientY - picture.top) / picture.height) * 100;
  const sky = find('.stage').dataset.sky;
  if (sky === 'night') {
    stage.shoot(x, Math.min(y, 34));
    sounds.play('twinkle');
  } else if (sky === 'rainy') {
    stage.thunder(x);
    sounds.play('thunder');
  } else if (y < 42) {
    stage.flock(y);
    sounds.play('chirp');
  } else {
    stage.flutter(x, y);
    sounds.play('flutter');
  }
}
find('.stage').addEventListener('pointerdown', poke);

find('.go').addEventListener('click', pickTrail);
find('.critters').addEventListener('click', () => {
  sounds.play('tap');
  showBook();
});
find('.again').addEventListener('click', () => {
  sounds.play('tap');
  startTrail();
});
for (const back of [find('.home'), find('.to-camp')]) {
  back.addEventListener('click', () => {
    sounds.play('tap');
    showCamp();
  });
}

book.querySelector('.shut').addEventListener('click', () => book.close());
signpost.querySelector('.not-now').addEventListener('click', () => signpost.close());
signpost.querySelector('.start').addEventListener('click', () => {
  camp = { ...camp, practice: picking };
  keepSoon();
  signpost.close();
  startTrail();
});

// The number keys pick an answer, counted from the left.
addEventListener('keydown', (event) => {
  if (main.dataset.screen !== 'trail' || settings.open) return;
  const button = find('.answers').children[Number(event.key) - 1];
  if (button) button.click();
});

// Settings: sound, the sky, how to play, and the way to the grown-ups' page. The clock
// holds still while they are open, and while the page is out of sight.
const settings = document.querySelector('.settings');
for (const radio of settings.querySelectorAll('[name="sound"]')) {
  radio.checked = (radio.value === 'on') === sounds.on;
  radio.addEventListener('change', () => {
    sounds.on = radio.value === 'on';
    keepSound(sounds.on);
    sounds.play('right');
  });
}
// The sky: one that changes by itself, or the one this player likes best.
for (const radio of settings.querySelectorAll('[name="sky"]')) {
  radio.checked = radio.value === (skyChosen() ?? 'changes');
  radio.addEventListener('change', () => {
    keepSky(radio.value);
    if (main.dataset.screen !== 'menu') showSky();
    sounds.play('tap');
  });
}
find('.gear').addEventListener('click', () => {
  clock.pause();
  settings.showModal();
});
settings.querySelector('.done-settings').addEventListener('click', () => settings.close());
settings.addEventListener('close', () => clock.resume());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    clock.pause();
    keepNow();
  } else if (!settings.open) {
    clock.resume();
  }
});

if (jamma) {
  settings.querySelector('.grown-ups').hidden = false;
  find('.just-play').addEventListener('click', () => enterCamp(null));
  find('.stop').hidden = false;
  find('.stop').addEventListener('click', () => {
    keepNow();
    jamma.stop();
    whoIsPlaying();
  });
  jamma.onIdle(whoIsPlaying);
  whoIsPlaying();
} else {
  stage.hero(undefined);
  showCamp();
}
