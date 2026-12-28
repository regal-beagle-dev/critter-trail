import { afterTrail, isFriend, pawsFor, readCamp } from './camp.js';
import { CRITTERS, questionFrom, readyFor } from './cast.js';
import { Clock } from './clock.js';
import { localMath } from './facts.js';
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

let player;
let math = localMath();
let rules = rulesFrom();
let camp = readCamp(null);
let trail;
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

// The camp's critters, as the stage draws them. `cheered` are the ones cheered up on the
// trail just walked, and `befriended` the ones that became friends on it.
function campfolk(cheered = [], befriended = []) {
  return CRITTERS.map((critter) => ({
    critter,
    friend: isFriend(camp, critter.id, rules.toBefriend),
    met: pawsFor(camp, critter.id, rules.toBefriend) > 0,
    paws: pawsFor(camp, critter.id, rules.toBefriend),
    of: rules.toBefriend,
    fresh: cheered.includes(critter.id),
    isNew: befriended.includes(critter.id),
  }));
}

// The sky over this camp: the player's pick, or the one its trails have turned it to.
function showSky() {
  stage.sky(skyFor(skyChosen(), camp.trails));
}

function showCamp() {
  clock.stop();
  showSky();
  stage.friends(campfolk());
  find('.who').textContent = player ? `${player.nickname}’s camp` : 'Your camp';
  stage.show('camp');
  find('.go').focus({ preventScroll: true });
}

function showHud() {
  stage.hud(trail.stars, trail.rules.stars, trail.number, trail.length);
}

async function startTrail() {
  busy = true;
  sounds.play('tap');
  // Not waited for: this trail goes by what is known, and the next by the newest.
  learn();
  trail = new Trail(readyFor(math), rules);
  run = jamma?.start({ version: VERSION });
  run?.level(PLACE, 'started');
  stage.meet(trail.critter, trail.rules.cheers);
  showHud();
  stage.hush();
  find('.answers').replaceChildren();
  stage.show('trail');
  sounds.play('hops');
  await stage.enter();
  ask();
}

function ask() {
  asked = questionFrom(trail.critter, math);
  if (!asked) {
    finish();
    return;
  }
  // A player with the clock off has all the time they need, and the arcade is told no time.
  const timed = math.clock !== false;
  question = run?.ask(timed ? { ...asked, seconds: rules.seconds } : asked);
  stage.ask(asked);
  stage.timed(timed);
  offer(asked);
  sounds.play('ask');
  math.say?.(asked);
  if (timed) clock.start(rules.seconds);
  else clock.stop();
  busy = false;
}

// The answers, as big buttons. A player still learning their numbers gets dots under each
// one small enough to count.
function offer({ choices, skill }) {
  const dotted = skill === 'math.count' || math.aloud === true;
  find('.answers').replaceChildren(
    ...choices.map((choice, at) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.choice = choice;
      button.style.setProperty('--at', at);
      const number = document.createElement('span');
      number.textContent = choice;
      button.append(number);
      if (dotted && Number(choice) >= 1 && Number(choice) <= 10) {
        const dots = document.createElement('span');
        dots.className = 'dots';
        dots.setAttribute('aria-hidden', 'true');
        dots.innerHTML = '<i></i>'.repeat(Number(choice));
        button.append(dots);
      }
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
  // The first half of the clock is the fast half. With no clock nothing is fast.
  const fast = clock.running && clock.left >= 0.5;
  clock.stop();
  const cheers = trail.right(fast);
  for (const each of find('.answers').children) each.classList.add(each === button ? 'right' : 'away');
  sounds.play(fast ? 'fast' : 'right');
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

// The critter is all the way cheered up: a moment of joy, then on along the trail.
async function cheeredUp() {
  const { critter } = trail;
  stage.mood('joy');
  stage.confetti();
  sounds.play('cheer');
  find('.answers').replaceChildren();
  await stage.banner(`${critter.name} cheered up!`, 1500);
  const left = find('.critter-here').innerHTML;
  trail.moveOn();
  if (trail.won) {
    finish();
    return;
  }
  stage.meet(trail.critter, trail.rules.cheers);
  showHud();
  await stage.walk(left, () => sounds.play('step'));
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
  jamma?.save(camp);

  const won = outcome === 'won';
  const names = after.befriended.map((id) => CRITTERS.find((each) => each.id === id).name);
  find('.result').textContent = won ? 'Trail done!' : 'Time for a rest';
  find('.tally').textContent = `${stats.cheered} of ${trail.length} critters cheered up, with ${stats.right} right answers.`;
  find('.answers').replaceChildren();
  // A trail walked is time gone by: back at camp the sky has changed.
  showSky();
  stage.friends(campfolk(trail.cheered, after.befriended));
  stage.show('done');
  find('.again').focus({ preventScroll: true });

  if (names.length > 0) {
    sounds.play('friend');
    stage.confetti();
    await stage.banner(`New friend: ${names.join(' and ')}!`, 2400);
  } else {
    sounds.play(won ? 'cheer' : 'rest');
    if (won) stage.confetti();
  }
  busy = false;
}

// The main menu: who is playing? Behind it the critters wait, already happy.
async function whoIsPlaying() {
  run = undefined;
  clock.stop();
  stage.sky('sunny');
  stage.friends(
    CRITTERS.map((critter) => ({ critter, friend: true })),
    1,
  );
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
  stage.hero(picture);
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

find('.go').addEventListener('click', startTrail);
find('.again').addEventListener('click', startTrail);
find('.home').addEventListener('click', () => {
  sounds.play('tap');
  showCamp();
});

// The number keys pick an answer, counted from the left.
addEventListener('keydown', (event) => {
  if (main.dataset.screen !== 'trail' || settings.open) return;
  const button = find('.answers').children[Number(event.key) - 1];
  if (button) button.click();
});

// Settings: sound, how to play, and the way to the grown-ups' page. The clock holds still
// while they are open, and while the page is out of sight.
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
  if (document.hidden) clock.pause();
  else if (!settings.open) clock.resume();
});

if (jamma) {
  settings.querySelector('.grown-ups').hidden = false;
  find('.just-play').addEventListener('click', () => enterCamp(null));
  find('.stop').hidden = false;
  find('.stop').addEventListener('click', () => {
    jamma.stop();
    whoIsPlaying();
  });
  jamma.onIdle(whoIsPlaying);
  whoIsPlaying();
} else {
  stage.hero(undefined);
  showCamp();
}
