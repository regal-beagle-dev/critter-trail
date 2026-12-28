import assert from 'node:assert/strict';
import { test } from 'node:test';
import { afterTrail, isFriend, pawsFor, readCamp, TRAILS_TO_BEFRIEND } from '../site/js/camp.js';

test('a new player’s camp is empty', () => {
  assert.deepEqual(readCamp(null), { critters: {}, trails: 0 });
  assert.equal(TRAILS_TO_BEFRIEND, 3);
});

test('a save that isn’t a camp is an empty one, and what is broken in it is left out', () => {
  for (const not of [undefined, 'camp', 7, [], { critters: 'all' }]) {
    assert.deepEqual(readCamp(not), { critters: {}, trails: 0 });
  }
  const mixed = { trails: -2, critters: { dotty: { cheered: 2 }, tenner: { cheered: 'lots' }, fiver: null } };
  assert.deepEqual(readCamp(mixed), { critters: { dotty: { cheered: 2 } }, trails: 0 });
});

test('a camp that was saved is read back as it was', () => {
  const camp = { critters: { dotty: { cheered: 3 }, tenner: { cheered: 1 } }, trails: 4 };

  assert.deepEqual(readCamp(JSON.parse(JSON.stringify(camp))), camp);
});

test('a critter cheered up on a trail is one trail nearer to being a friend', () => {
  const { camp, befriended } = afterTrail(readCamp(null), ['dotty', 'tenner']);

  assert.deepEqual(camp, { critters: { dotty: { cheered: 1 }, tenner: { cheered: 1 } }, trails: 1 });
  assert.deepEqual(befriended, []);
  assert.equal(pawsFor(camp, 'dotty'), 1);
  assert.equal(pawsFor(camp, 'fiver'), 0);
});

test('a critter met twice on one trail counts once', () => {
  const { camp } = afterTrail(readCamp(null), ['dotty', 'tenner', 'dotty']);

  assert.equal(camp.critters.dotty.cheered, 1);
});

test('on the third trail a critter becomes a friend, and is said to be so once', () => {
  let camp = readCamp(null);
  let befriended;
  for (let trail = 0; trail < 2; trail += 1) ({ camp, befriended } = afterTrail(camp, ['dotty']));
  assert.equal(isFriend(camp, 'dotty'), false);

  ({ camp, befriended } = afterTrail(camp, ['dotty']));
  assert.equal(isFriend(camp, 'dotty'), true);
  assert.deepEqual(befriended, ['dotty']);

  ({ camp, befriended } = afterTrail(camp, ['dotty']));
  assert.deepEqual(befriended, []);
  assert.equal(pawsFor(camp, 'dotty'), 3);
});

test('a trail on which nobody was cheered up still counts as a trail walked', () => {
  const { camp, befriended } = afterTrail(readCamp({ trails: 2 }), []);

  assert.equal(camp.trails, 3);
  assert.deepEqual(befriended, []);
});

test('a grown-up can make a friend take one trail, or five', () => {
  const once = afterTrail(readCamp(null), ['fiver'], 1);
  assert.deepEqual(once.befriended, ['fiver']);

  assert.equal(isFriend(readCamp({ critters: { fiver: { cheered: 4 } } }), 'fiver', 5), false);
  assert.equal(pawsFor(readCamp({ critters: { fiver: { cheered: 9 } } }), 'fiver', 5), 5);
});

test('the camp before a trail is left as it was', () => {
  const before = readCamp({ critters: { dotty: { cheered: 1 } }, trails: 1 });

  afterTrail(before, ['dotty']);

  assert.deepEqual(before, { critters: { dotty: { cheered: 1 } }, trails: 1 });
});
