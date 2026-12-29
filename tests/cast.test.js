import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { KINDS, MOODS, critterPicture, critterShadow } from '../site/js/art/critters.js';
import { CANVASED, arena, canvasOf } from '../site/js/art/scene.js';
import { CRITTERS, critterCalled, practicing, pressKind, questionFrom, readyFor, SIGNS } from '../site/js/cast.js';
import { localMath } from '../site/js/facts.js';
import { CHOICES, RULES, keepSky, rulesFrom, skyChosen } from '../site/js/settings.js';

// The arcade's math, as it answers for a player with only these skills on.
const mathWith = (...skills) => {
  const all = localMath();
  return {
    ...all,
    skills: all.skills.filter((each) => skills.includes(each.skill)),
    ask: (skill, how) => (skills.includes(skill) ? all.ask(skill, how) : null),
  };
};

// The arcade's math for one kid, the way its contract says it answers: a game narrows what
// a grown-up set and never widens it. `facts` says what the kid practices: how far they
// count, add and take away, and which times tables they multiply and share by.
function arcadeMath(facts, random = Math.random) {
  const whole = (from, to) => from + Math.floor(random() * (to - from + 1));
  const size = (set, how) => Math.min(set, how?.upTo ?? Number.POSITIVE_INFINITY);
  const tables = (set, how) => set.filter((table) => !how?.tables || how.tables.includes(table));
  const sums = {
    'math.count': (how) => {
      const count = whole(1, size(facts.count, how));
      return { question: Array(count).fill('●').join(' '), answer: count, count };
    },
    'math.add': (how) => {
      const total = whole(2, size(facts.add, how));
      const a = whole(1, total - 1);
      return { question: `${a} + ${total - a}`, answer: total };
    },
    'math.subtract': (how) => {
      const from = whole(2, size(facts.subtract, how));
      const taken = whole(1, from - 1);
      return { question: `${from} − ${taken}`, answer: from - taken };
    },
    'math.multiply': (how) => {
      const chosen = tables(facts.multiply, how);
      if (chosen.length === 0) return null;
      const table = chosen[whole(0, chosen.length - 1)];
      const times = whole(1, 10);
      return { question: `${table} × ${times}`, answer: table * times };
    },
    'math.divide': (how) => {
      const chosen = tables(facts.divide, how);
      if (chosen.length === 0) return null;
      const by = chosen[whole(0, chosen.length - 1)];
      const answer = whole(1, 10);
      return { question: `${by * answer} ÷ ${by}`, answer };
    },
  };
  const skills = Object.keys(sums)
    .filter((skill) => facts[skill.slice('math.'.length)] !== undefined)
    .map((skill) => ({ skill }));
  return {
    skills,
    ask(skill, how) {
      if (!skills.some((each) => each.skill === skill)) return null;
      const sum = sums[skill](how);
      if (!sum) return null;
      const { answer, ...rest } = sum;
      return { skill, ...rest, correct: String(answer), choices: [String(answer)] };
    },
  };
}

// Three kids, as a grown-up might set them: one in kindergarten, one in second grade and
// one in third.
const LITTLE = { count: 10, add: 5 };
const MIDDLE = { add: 20, subtract: 20 };
const BIG = { add: 100, subtract: 100, multiply: [2, 3, 4, 5, 6, 7, 8, 9, 10], divide: [2, 3, 4, 5, 10] };

const ids = (critters) => critters.map((each) => each.id);
const asked = (id, math, times = 600) =>
  Array.from({ length: times }, () => questionFrom(critterCalled(id), math));
// The numbers in a question, such as the 7 and the 8 of `7 × 8`.
const numbers = (question) => question.split(' ').map(Number).filter(Number.isInteger);

test('there are nineteen critters, with at least three for every kind of fact the arcade keeps', () => {
  assert.equal(CRITTERS.length, 19);
  assert.deepEqual([...new Set(CRITTERS.map((each) => each.skill))].sort(), Object.keys(SIGNS).sort());
  for (const skill of Object.keys(SIGNS)) {
    assert.ok(CRITTERS.filter((each) => each.skill === skill).length >= 3, skill);
  }
  assert.equal(critterCalled('tenner').name, 'Tenner');
  assert.equal(critterCalled('nobody'), undefined);
});

test('every critter has a name of its own and a picture in every mood', () => {
  assert.equal(new Set(CRITTERS.map((each) => each.id)).size, CRITTERS.length);
  assert.equal(new Set(CRITTERS.map((each) => each.name)).size, CRITTERS.length);
  assert.deepEqual([...new Set(CRITTERS.map((each) => each.kind))].sort(), [...KINDS].sort());

  for (const { kind } of CRITTERS) {
    for (const mood of MOODS) {
      const picture = critterPicture(kind, mood);
      assert.match(picture, new RegExp(`class="critter kind-${kind} mood-${mood}"`));
      assert.doesNotMatch(picture, /undefined|NaN/);
    }
    assert.match(critterShadow(kind), new RegExp(`class="critter kind-${kind} unknown"`));
  }
  assert.equal(critterPicture('dragon'), '');
});

test('no critter makes the numbers smaller than a grown-up set them', () => {
  for (const critter of CRITTERS) assert.equal(critter.narrow?.upTo, undefined, critter.id);

  const big = arcadeMath({ count: 20, add: 100, subtract: 100 });
  const reaches = { 'math.count': 20, 'math.add': 100, 'math.subtract': 100 };
  const sized = CRITTERS.filter((each) => reaches[each.skill]).map((each) => [each.id, reaches[each.skill]]);
  assert.equal(sized.length, 12);
  for (const [id, least] of sized) {
    const biggest = Math.max(...asked(id, big, 3000).flatMap((each) => [Number(each.correct), ...numbers(each.question)]));
    assert.equal(biggest, least, `${id} should reach ${least}`);
  }
});

test('no critter asks past what a grown-up set', () => {
  const little = arcadeMath(LITTLE);
  const middle = arcadeMath(MIDDLE);

  const who = (skill) => CRITTERS.filter((each) => each.skill === skill).map((each) => each.id);

  for (const id of who('math.count')) for (const each of asked(id, little)) assert.ok(each.count <= 10);
  for (const id of who('math.add')) for (const each of asked(id, little)) assert.ok(Number(each.correct) <= 5);
  for (const id of who('math.add')) for (const each of asked(id, middle)) assert.ok(Number(each.correct) <= 20);
  for (const id of who('math.subtract')) {
    for (const each of asked(id, middle)) assert.ok(Math.max(...numbers(each.question)) <= 20);
  }
});

test('every times table from 1 to 12 has one critter that multiplies by it and one that shares by it', () => {
  for (const skill of ['math.multiply', 'math.divide']) {
    const loved = CRITTERS.filter((each) => each.skill === skill).flatMap((each) => each.narrow.tables);

    assert.deepEqual([...loved].sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], skill);
  }
});

test('a kid who practices one times table meets its critter, and is asked that table', () => {
  for (let table = 1; table <= 12; table += 1) {
    const math = arcadeMath({ multiply: [table], divide: [table] });
    const met = readyFor(math);

    assert.equal(met.length, 2, `table ${table}`);
    assert.deepEqual(ids(met).map((id) => critterCalled(id).skill).sort(), ['math.divide', 'math.multiply']);
    for (const critter of met) {
      for (const each of asked(critter.id, math, 40)) assert.ok(numbers(each.question).includes(table));
    }
  }
});

test('a critter that loves some tables asks only the ones the kid practices', () => {
  const math = arcadeMath({ multiply: [3, 6, 7], divide: [4] });

  assert.deepEqual(ids(readyFor(math)), ['buzz', 'octo', 'slice']);
  const tables = new Set(asked('buzz', math).map((each) => numbers(each.question)[0]));
  assert.deepEqual([...tables].sort(), [3, 6]);
  for (const each of asked('octo', math)) assert.equal(numbers(each.question)[0], 7);
  for (const each of asked('slice', math)) assert.equal(numbers(each.question)[1], 4);
});

test('a kindergartner, a second grader and a third grader each meet their own critters', () => {
  assert.deepEqual(ids(readyFor(arcadeMath(LITTLE))), [
    'dotty',
    'tenner',
    'twig',
    'puff',
    'button',
    'luna',
    'disco',
    'petal',
  ]);
  assert.deepEqual(ids(readyFor(arcadeMath(MIDDLE))), [
    'tenner',
    'chip',
    'twig',
    'drip',
    'disco',
    'petal',
    'flurry',
    'echo',
  ]);
  assert.deepEqual(ids(readyFor(arcadeMath(BIG))), [
    'tenner',
    'starry',
    'chip',
    'twig',
    'digit',
    'split',
    'drip',
    'buzz',
    'octo',
    'slice',
    'disco',
    'petal',
    'flurry',
    'echo',
  ]);
});

test('the third grader is asked every table they practice, and nothing else', () => {
  const big = arcadeMath(BIG);
  const tablesAsked = (skill, where) =>
    new Set(
      readyFor(big)
        .filter((each) => each.skill === skill)
        .flatMap((each) => asked(each.id, big).map((sum) => numbers(sum.question)[where])),
    );

  assert.deepEqual([...tablesAsked('math.multiply', 0)].sort((a, b) => a - b), BIG.multiply);
  assert.deepEqual([...tablesAsked('math.divide', 1)].sort((a, b) => a - b), BIG.divide);
});

test('a player ready for none of them still meets them all', () => {
  assert.equal(readyFor(mathWith()).length, CRITTERS.length);
});

test('without an arcade the game’s own facts go up to the 10 times table, for the same critters', () => {
  const math = localMath();

  assert.deepEqual(ids(readyFor(math)), ids(CRITTERS));
  for (const each of asked('octo', math, 200)) assert.ok([7, 8, 9].some((table) => numbers(each.question).includes(table)));
  for (const each of asked('ember', math, 200)) assert.ok([7, 8, 9].includes(numbers(each.question)[1]));
  for (const each of asked('dotty', math, 200)) assert.equal(each.count, Number(each.correct));
});

test('a trail about some kinds of fact meets only their critters and asks only those', () => {
  const sums = practicing(localMath(), ['math.add']);

  assert.deepEqual(sums.skills.map((each) => each.skill), ['math.add']);
  assert.deepEqual(readyFor(sums).map((each) => each.id), ['tenner', 'twig', 'disco', 'petal']);
  assert.equal(sums.ask('math.multiply'), null);
  for (let asked = 0; asked < 50; asked += 1) {
    assert.equal(questionFrom(critterCalled('starry'), sums).skill, 'math.add');
  }
});

test('picking nothing, everything, or only what the player doesn’t practice is a trail about it all', () => {
  const math = localMath();

  assert.equal(practicing(math), math);
  assert.equal(practicing(math, []), math);
  assert.equal(practicing(math, math.skills.map((each) => each.skill)), math);
  assert.equal(practicing(mathWith('math.add'), ['math.divide']).ask('math.add') !== null, true);
});

test('a critter whose own kind the player doesn’t practice asks something of the player’s', () => {
  const onlySums = mathWith('math.add');

  assert.equal(questionFrom(critterCalled('starry'), onlySums).skill, 'math.add');
});

test('with nothing to ask there is no question, and nothing throws', () => {
  assert.equal(questionFrom(critterCalled('starry'), mathWith()), null);
});

test('a trail’s rules are the usual ones until a grown-up changes them', () => {
  const usual = { critters: 3, cheers: 5, stars: 3, toBefriend: 3, seconds: 20, faceOffs: 'on its last trail' };

  assert.deepEqual(rulesFrom(undefined), usual);
  assert.deepEqual(
    rulesFrom({ 'critters-a-trail': 6, 'cheers-a-critter': 10, 'courage-stars': 5, 'seconds-an-answer': 45, 'face-offs': 'never' }),
    { ...usual, critters: 6, cheers: 10, stars: 5, seconds: 45, faceOffs: 'never' },
  );
});

test('a setting that doesn’t fit is the usual', () => {
  const odd = {
    'critters-a-trail': 99,
    'cheers-a-critter': 'many',
    'courage-stars': 0,
    'trails-to-befriend': 0,
    'seconds-an-answer': 2.5,
    'face-offs': 'often',
  };

  assert.deepEqual(rulesFrom(odd), rulesFrom({}));
});

test('arcade.json offers a grown-up exactly the settings the game reads', () => {
  const said = JSON.parse(readFileSync(new URL('../site/arcade.json', import.meta.url), 'utf8'));

  const numbers = said.settings.filter((each) => !each.choices);
  const words = said.settings.filter((each) => each.choices);

  assert.deepEqual(
    numbers.map(({ key, min, max, default: usual }) => [key, { usual, min, max }]),
    Object.entries(RULES),
  );
  assert.deepEqual(
    words.map(({ key, choices, default: usual }) => [key, { usual, choices }]),
    Object.entries(CHOICES),
  );
  for (const setting of said.settings) assert.ok(setting.name.trim());
});

test('a player’s pick of sky is kept, and anything else is a sky that changes by itself', () => {
  const kept = new Map();
  const store = {
    getItem: (key) => kept.get(key) ?? null,
    setItem: (key, value) => kept.set(key, value),
    removeItem: (key) => kept.delete(key),
  };

  assert.equal(skyChosen(store), undefined);
  keepSky('night', store);
  assert.equal(skyChosen(store), 'night');
  keepSky('changes', store);
  assert.equal(skyChosen(store), undefined);
  kept.set('critter-trail:sky', 'snow');
  assert.equal(skyChosen(store), undefined);
  assert.equal(skyChosen({ getItem: () => { throw new Error('no storage'); } }), undefined);
});

test('at the signpost, a press from everything picks just that kind, and more can be added', () => {
  const all = ['math.add', 'math.subtract', 'math.multiply'];

  assert.deepEqual(pressKind([], 'math.subtract', all), ['math.subtract']);
  assert.deepEqual(pressKind(['math.subtract'], 'math.add', all), ['math.add', 'math.subtract']);
  assert.deepEqual(pressKind(['math.add', 'math.subtract'], 'math.add', all), ['math.subtract']);
});

test('taking the last kind off, or picking them all, is everything again', () => {
  const all = ['math.add', 'math.subtract'];

  assert.deepEqual(pressKind(['math.add'], 'math.add', all), []);
  assert.deepEqual(pressKind(['math.add'], 'math.subtract', all), []);
  assert.deepEqual(pressKind(['math.count'], 'math.add', all), ['math.add']);
});

test('every kind of critter has a canvas of its own for its battle', () => {
  assert.deepEqual([...CANVASED].sort(), [...KINDS].sort());
  for (const kind of KINDS) {
    const { light, strewn } = canvasOf(kind);
    assert.match(light, /^#[0-9a-f]{6}$/);
    assert.ok(strewn.length >= 1);
    for (const thing of strewn) assert.doesNotMatch(thing, /undefined|NaN/);
    assert.doesNotMatch(arena(kind), /undefined|NaN/);
  }
  assert.doesNotMatch(arena('dragon'), /undefined/);
});
