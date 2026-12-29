import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  afterTrail,
  bringToFire,
  byTheFire,
  isFriend,
  nearlyFriends,
  nextTent,
  pawsFor,
  readCamp,
  TENTS,
  TRAILS_TO_BEFRIEND,
} from '../site/js/camp.js';

const EMPTY = { critters: {}, trails: 0, tent: 'ridge', byFire: [], practice: [] };
const ALL = ['dotty', 'tenner', 'starry', 'chip', 'twig'];

test('a new player’s camp is empty', () => {
  assert.deepEqual(readCamp(null), EMPTY);
  assert.equal(TRAILS_TO_BEFRIEND, 3);
});

test('a save that isn’t a camp is an empty one, and what is broken in it is left out', () => {
  for (const not of [undefined, 'camp', 7, [], { critters: 'all' }]) {
    assert.deepEqual(readCamp(not), EMPTY);
  }
  const mixed = { trails: -2, critters: { dotty: { cheered: 2 }, tenner: { cheered: 'lots' }, starry: null } };
  assert.deepEqual(readCamp(mixed), { ...EMPTY, critters: { dotty: { cheered: 2 } } });
});

test('a camp that was saved is read back as it was', () => {
  const camp = {
    critters: { dotty: { cheered: 3 }, tenner: { cheered: 1 } },
    trails: 4,
    tent: 'bell',
    byFire: ['tenner', 'dotty'],
    practice: ['math.add'],
  };

  assert.deepEqual(readCamp(JSON.parse(JSON.stringify(camp))), camp);
});

test('a critter cheered up on a trail is one trail nearer to being a friend', () => {
  const { camp, befriended } = afterTrail(readCamp(null), ['dotty', 'tenner']);

  assert.deepEqual(camp, { ...EMPTY, critters: { dotty: { cheered: 1 }, tenner: { cheered: 1 } }, trails: 1 });
  assert.deepEqual(befriended, []);
  assert.equal(pawsFor(camp, 'dotty'), 1);
  assert.equal(pawsFor(camp, 'starry'), 0);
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
  const once = afterTrail(readCamp(null), ['starry'], 1);
  assert.deepEqual(once.befriended, ['starry']);

  assert.equal(isFriend(readCamp({ critters: { starry: { cheered: 4 } } }), 'starry', 5), false);
  assert.equal(pawsFor(readCamp({ critters: { starry: { cheered: 9 } } }), 'starry', 5), 5);
});

test('the camp before a trail is left as it was', () => {
  const before = readCamp({ critters: { dotty: { cheered: 1 } }, trails: 1 });

  afterTrail(before, ['dotty']);

  assert.deepEqual(before, { ...EMPTY, critters: { dotty: { cheered: 1 } }, trails: 1 });
});

test('a trail leaves the tent, the fire and the picked facts as the player had them', () => {
  const before = readCamp({ tent: 'dome', byFire: ['dotty'], practice: ['math.count'], critters: { dotty: { cheered: 1 } } });

  const { camp } = afterTrail(before, ['dotty']);

  assert.equal(camp.tent, 'dome');
  assert.deepEqual(camp.byFire, ['dotty']);
  assert.deepEqual(camp.practice, ['math.count']);
});

test('what a save says about the tent, the fire and the facts is kept only if it makes sense', () => {
  const odd = readCamp({ tent: 'castle', byFire: ['dotty', 7, 'dotty', 'chip', 'twig', 'tenner'], practice: 'adding' });

  assert.equal(odd.tent, 'ridge');
  assert.deepEqual(odd.byFire, ['dotty', 'chip', 'twig']);
  assert.deepEqual(odd.practice, []);
});

test('three sit by the fire: friends first, then the ones met, then the rest', () => {
  const camp = readCamp({ critters: { chip: { cheered: 1 }, twig: { cheered: 3 } } });

  assert.deepEqual(byTheFire(camp, ALL), ['twig', 'chip', 'dotty']);
  assert.deepEqual(byTheFire(readCamp(null), ALL), ['dotty', 'tenner', 'starry']);
  assert.deepEqual(byTheFire(readCamp(null), ['dotty']), ['dotty']);
});

test('a critter the player brought to the fire sits there before the others', () => {
  const camp = readCamp({ critters: { chip: { cheered: 1 }, twig: { cheered: 3 } }, byFire: ['chip'] });

  assert.deepEqual(byTheFire(camp, ALL), ['chip', 'twig', 'dotty']);
});

test('bringing a fourth to the fire sends off the one who sat there longest', () => {
  const met = { dotty: { cheered: 1 }, tenner: { cheered: 1 }, starry: { cheered: 1 }, chip: { cheered: 1 } };
  const camp = readCamp({ critters: met });
  assert.deepEqual(byTheFire(camp, ALL), ['dotty', 'tenner', 'starry']);

  const after = bringToFire(camp, 'chip', ALL);

  assert.deepEqual(byTheFire(after, ALL), ['tenner', 'starry', 'chip']);
  assert.deepEqual(camp.byFire, []);
});

test('one never met can’t be brought to the fire, and one already there stays put', () => {
  const camp = readCamp({ critters: { dotty: { cheered: 1 } } });

  assert.equal(bringToFire(camp, 'twig', ALL), camp);
  assert.equal(bringToFire(camp, 'dotty', ALL), camp);
  assert.equal(bringToFire(camp, 'nobody', ALL), camp);
});

test('one saved by the fire who was never met, or is no longer in the cast, gives up the place', () => {
  const camp = readCamp({ critters: { dotty: { cheered: 1 } }, byFire: ['twig', 'gone', 'dotty'] });

  assert.deepEqual(byTheFire(camp, ALL), ['dotty', 'tenner', 'starry']);
});

test('the tents come round in turn', () => {
  let camp = readCamp(null);
  const pitched = TENTS.map(() => {
    camp = nextTent(camp);
    return camp.tent;
  });

  assert.deepEqual(pitched, [...TENTS.slice(1), TENTS[0]]);
});

test('a critter one trail from being a friend is nearly one', () => {
  const camp = readCamp({ critters: { dotty: { cheered: 2 }, tenner: { cheered: 1 }, starry: { cheered: 3 } } });

  assert.deepEqual(nearlyFriends(camp, ALL), ['dotty']);
  assert.deepEqual(nearlyFriends(camp, ALL, 2), ['tenner']);
});

test('when one trail makes a friend, every critter not yet a friend is nearly one', () => {
  const camp = readCamp({ critters: { dotty: { cheered: 1 } } });

  assert.deepEqual(nearlyFriends(camp, ALL, 1), ['tenner', 'starry', 'chip', 'twig']);
});
