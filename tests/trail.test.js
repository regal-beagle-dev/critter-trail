import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CRITTERS } from '../site/js/cast.js';
import { formations, lineUp, Trail, USUAL } from '../site/js/trail.js';

const [dotty, tenner, starry] = CRITTERS;
const cheerUp = (trail) => {
  while (!trail.cheeredUp) trail.right();
  trail.moveOn();
};

test('a trail is three critters, five cheers each and three courage stars', () => {
  assert.deepEqual(USUAL, { critters: 3, cheers: 5, stars: 3, faceOffs: 'on its last trail' });
  const trail = new Trail(CRITTERS);

  assert.equal(trail.length, 3);
  assert.equal(trail.stars, 3);
  assert.equal(trail.number, 1);
  assert.equal(trail.over, false);
});

test('everyone the player is ready for is met at least once while there is room', () => {
  for (let run = 0; run < 200; run += 1) {
    const met = lineUp([dotty, tenner, starry], 5);
    for (const critter of [dotty, tenner, starry]) assert.ok(met.includes(critter));
  }
});

test('the same critter is never met twice running when there is another', () => {
  for (let run = 0; run < 200; run += 1) {
    const met = lineUp([dotty, tenner], 8);
    for (let at = 1; at < met.length; at += 1) assert.notEqual(met[at], met[at - 1]);
  }
});

test('a player ready for one critter meets it all the way along', () => {
  assert.deepEqual(lineUp([starry], 4), [starry, starry, starry, starry]);
});

test('a trail shorter than the critters there are meets only that many', () => {
  assert.equal(lineUp(CRITTERS, 2).length, 2);
});

test('a right answer cheers a critter up one notch, and a fast one two', () => {
  const trail = new Trail(CRITTERS);

  assert.equal(trail.right(), 1);
  assert.equal(trail.mood, 1);
  assert.equal(trail.right(true), 2);
  assert.equal(trail.mood, 3);
  assert.equal(trail.cheeredUp, false);
  assert.equal(trail.right(true), 2);
  assert.equal(trail.cheeredUp, true);
});

test('a fast answer never cheers past all the way up', () => {
  const trail = new Trail(CRITTERS, { cheers: 2 });

  trail.right();
  assert.equal(trail.right(true), 1);
  assert.equal(trail.mood, 2);
  // And once it is cheered up, another answer changes nothing until the hero moves on.
  assert.equal(trail.right(), 0);
  assert.equal(trail.tally.right, 2);
});

test('moving on needs the critter cheered up, and starts the next one grumpy', () => {
  const trail = new Trail(CRITTERS);

  trail.right();
  trail.moveOn();
  assert.equal(trail.number, 1);

  cheerUp(trail);
  assert.equal(trail.number, 2);
  assert.equal(trail.mood, 0);
  assert.deepEqual(trail.cheered, [trail.met[0].id]);
});

test('a wrong answer and time running out each cost a star, and the critter stays as it was', () => {
  const trail = new Trail(CRITTERS);
  trail.right();

  trail.wrong();
  trail.timeUp();

  assert.equal(trail.stars, 1);
  assert.equal(trail.mood, 1);
  assert.deepEqual(trail.tally, { right: 1, wrong: 1, missed: 1, fast: 0 });
});

test('with every critter cheered up the trail is won', () => {
  const trail = new Trail(CRITTERS);

  for (let critter = 0; critter < 3; critter += 1) cheerUp(trail);

  assert.equal(trail.won, true);
  assert.equal(trail.over, true);
  assert.equal(trail.result.outcome, 'won');
  assert.equal(trail.result.stats.cheered, 3);
  assert.equal(trail.result.stats.right, 15);
});

test('out of stars the trail is over, and keeps the critters cheered up so far', () => {
  const trail = new Trail(CRITTERS);
  cheerUp(trail);

  trail.wrong();
  trail.wrong();
  trail.timeUp();

  assert.equal(trail.over, true);
  assert.equal(trail.won, false);
  assert.equal(trail.result.outcome, 'lost');
  assert.equal(trail.cheered.length, 1);
  // Nothing more counts once it is over.
  assert.equal(trail.right(), 0);
  trail.wrong();
  assert.equal(trail.stars, 0);
});

test('the score rewards right answers, fast ones, and most of all a cheered critter', () => {
  const trail = new Trail(CRITTERS, { critters: 3, cheers: 2 });

  trail.right();
  trail.right(true);
  trail.moveOn();

  assert.equal(trail.score, 100 + 100 + 50 + 500);
  assert.deepEqual(trail.result, {
    outcome: 'lost',
    score: 750,
    stats: { cheered: 1, right: 2, wrong: 0, missed: 0, fast: 1 },
  });
});

test('a grown-up can make a trail longer, the cheering shorter, and the rest stays usual', () => {
  const trail = new Trail(CRITTERS, { critters: 8, cheers: 2 });

  assert.equal(trail.length, 8);
  assert.equal(trail.rules.cheers, 2);
  assert.equal(trail.stars, 3);
});

test('a grown-up can give more courage, or less', () => {
  const brave = new Trail(CRITTERS, { stars: 6 });
  const careful = new Trail(CRITTERS, { stars: 1 });

  assert.equal(brave.stars, 6);
  careful.wrong();
  assert.equal(careful.over, true);
});

test('a critter is met face to face only when cheering it up would make it a friend', () => {
  const met = [dotty, tenner, starry];

  assert.deepEqual(formations(met), ['side', 'side', 'side']);
  assert.deepEqual(formations(met, ['tenner']), ['side', 'face', 'side']);
  assert.deepEqual(formations(met, ['dotty', 'starry']), ['face', 'side', 'face']);
  assert.deepEqual(formations([], ['dotty']), []);
});

test('met twice on one trail, it is face to face the first time only', () => {
  assert.deepEqual(formations([dotty, tenner, dotty], ['dotty']), ['face', 'side', 'side']);
});

test('a grown-up can have no critter met face to face', () => {
  assert.deepEqual(formations([dotty, tenner], ['dotty', 'tenner'], 'never'), ['side', 'side']);
});

test('how a critter is met follows the hero along the trail', () => {
  const trail = new Trail([dotty], { critters: 2 }, ['dotty']);

  assert.equal(trail.formation, 'face');
  cheerUp(trail);
  assert.equal(trail.formation, 'side');
  cheerUp(trail);
  assert.equal(trail.won, true);
  assert.equal(trail.formation, 'side');
});

test('face to face a fast answer earns nothing extra', () => {
  const trail = new Trail([dotty], { critters: 2, cheers: 4 }, ['dotty']);

  assert.equal(trail.right(true), 1);
  assert.equal(trail.right(true), 1);
  assert.equal(trail.tally.fast, 0);
  assert.equal(trail.score, 200);

  cheerUp(trail);
  // The same critter again, side by side, and fast counts as it always did.
  assert.equal(trail.right(true), 2);
  assert.equal(trail.tally.fast, 1);
});
