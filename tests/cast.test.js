import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { KINDS, MOODS, critterPicture, critterShadow } from '../site/js/art/critters.js';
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

test('there is a critter for every kind of fact the arcade keeps', () => {
  assert.deepEqual(
    CRITTERS.map((each) => [each.id, each.skill]),
    [
      ['dotty', 'math.count'],
      ['tenner', 'math.add'],
      ['starry', 'math.multiply'],
      ['chip', 'math.subtract'],
      ['twig', 'math.add'],
      ['digit', 'math.multiply'],
      ['split', 'math.divide'],
    ],
  );
  assert.deepEqual([...new Set(CRITTERS.map((each) => each.skill))].sort(), Object.keys(SIGNS).sort());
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
      assert.match(picture, new RegExp(`class="critter mood-${mood}"`));
      assert.doesNotMatch(picture, /undefined|NaN/);
    }
    assert.match(critterShadow(kind), /class="critter unknown"/);
  }
  assert.equal(critterPicture('dragon'), '');
});

test('a player meets only the critters their facts allow', () => {
  assert.deepEqual(readyFor(mathWith('math.count')).map((each) => each.id), ['dotty']);
  assert.deepEqual(
    readyFor(mathWith('math.add', 'math.multiply')).map((each) => each.id),
    ['tenner', 'starry', 'twig', 'digit'],
  );
  assert.deepEqual(readyFor(mathWith('math.divide')).map((each) => each.id), ['split']);
  assert.deepEqual(readyFor(mathWith('math.subtract')).map((each) => each.id), ['chip']);
});

test('a player ready for none of them still meets them all', () => {
  assert.equal(readyFor(mathWith()).length, CRITTERS.length);
});

test('a critter asks its own kind of question, kept within what it loves', () => {
  const math = localMath();

  for (let asked = 0; asked < 100; asked += 1) {
    const sum = questionFrom(critterCalled('tenner'), math);
    assert.equal(sum.skill, 'math.add');
    assert.ok(Number(sum.correct) <= 10);

    const product = questionFrom(critterCalled('starry'), math);
    assert.ok(product.question.split(' × ').some((factor) => factor === '5' || factor === '10'));

    const count = questionFrom(critterCalled('dotty'), math);
    assert.equal(count.count, Number(count.correct));

    const left = questionFrom(critterCalled('chip'), math);
    const [from, taken] = left.question.split(' − ').map(Number);
    assert.ok(from <= 10 && taken >= 1);
    assert.equal(Number(left.correct), from - taken);

    const bigger = questionFrom(critterCalled('twig'), math);
    assert.ok(Number(bigger.correct) <= 20);

    const double = questionFrom(critterCalled('digit'), math);
    assert.ok(double.question.split(' × ').includes('2'));

    const share = questionFrom(critterCalled('split'), math);
    const [whole, by] = share.question.split(' ÷ ').map(Number);
    assert.ok([2, 5, 10].includes(by));
    assert.equal(Number(share.correct), whole / by);
  }
});

test('a trail about some kinds of fact meets only their critters and asks only those', () => {
  const sums = practicing(localMath(), ['math.add']);

  assert.deepEqual(sums.skills.map((each) => each.skill), ['math.add']);
  assert.deepEqual(readyFor(sums).map((each) => each.id), ['tenner', 'twig']);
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
  const usual = { critters: 3, cheers: 5, stars: 3, toBefriend: 3, seconds: 20, faceOffs: 'sometimes' };

  assert.deepEqual(rulesFrom(undefined), usual);
  assert.deepEqual(
    rulesFrom({ 'critters-a-trail': 6, 'cheers-a-critter': 10, 'courage-stars': 5, 'seconds-an-answer': 45, 'face-offs': 'always' }),
    { ...usual, critters: 6, cheers: 10, stars: 5, seconds: 45, faceOffs: 'always' },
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
