import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { KINDS, MOODS, critterPicture, critterShadow } from '../site/js/art/critters.js';
import { CRITTERS, critterCalled, questionFrom, readyFor } from '../site/js/cast.js';
import { localMath } from '../site/js/facts.js';
import { RULES, keepSky, rulesFrom, skyChosen } from '../site/js/settings.js';

// The arcade's math, as it answers for a player with only these skills on.
const mathWith = (...skills) => {
  const all = localMath();
  return {
    ...all,
    skills: all.skills.filter((each) => skills.includes(each.skill)),
    ask: (skill, how) => (skills.includes(skill) ? all.ask(skill, how) : null),
  };
};

test('there are critters for each kid: counting, small sums, taking away and easy tables', () => {
  assert.deepEqual(
    CRITTERS.map((each) => [each.id, each.skill]),
    [
      ['dotty', 'math.count'],
      ['tenner', 'math.add'],
      ['fiver', 'math.multiply'],
      ['chip', 'math.subtract'],
      ['twig', 'math.add'],
      ['digit', 'math.multiply'],
    ],
  );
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
    ['tenner', 'fiver', 'twig', 'digit'],
  );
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

    const product = questionFrom(critterCalled('fiver'), math);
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
  }
});

test('a critter whose own kind the player doesn’t practice asks something of the player’s', () => {
  const onlySums = mathWith('math.add');

  assert.equal(questionFrom(critterCalled('fiver'), onlySums).skill, 'math.add');
});

test('with nothing to ask there is no question, and nothing throws', () => {
  assert.equal(questionFrom(critterCalled('fiver'), mathWith()), null);
});

test('a trail’s rules are the usual ones until a grown-up changes them', () => {
  assert.deepEqual(rulesFrom(undefined), { critters: 5, cheers: 3, toBefriend: 3, seconds: 20 });
  assert.deepEqual(rulesFrom({ 'critters-a-trail': 3, 'seconds-an-answer': 45 }), {
    critters: 3,
    cheers: 3,
    toBefriend: 3,
    seconds: 45,
  });
});

test('a setting that doesn’t fit is the usual', () => {
  const odd = { 'critters-a-trail': 99, 'cheers-a-critter': 'many', 'trails-to-befriend': 0, 'seconds-an-answer': 2.5 };

  assert.deepEqual(rulesFrom(odd), rulesFrom({}));
});

test('arcade.json offers a grown-up exactly the settings the game reads', () => {
  const said = JSON.parse(readFileSync(new URL('../site/arcade.json', import.meta.url), 'utf8'));

  assert.deepEqual(
    said.settings.map(({ key, min, max, default: usual }) => [key, { usual, min, max }]),
    Object.entries(RULES),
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
