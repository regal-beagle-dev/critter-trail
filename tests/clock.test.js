import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Clock } from '../site/js/clock.js';

function clockAt() {
  const time = { ms: 0 };
  const seen = { ticks: [], up: 0 };
  const clock = new Clock({
    now: () => time.ms,
    onTick: (left) => seen.ticks.push(left),
    onUp: () => {
      seen.up += 1;
    },
  });
  return { clock, time, seen };
}

test('it counts down from full to nothing, and calls time once', () => {
  const { clock, time, seen } = clockAt();

  clock.start(10);
  time.ms = 5_000;
  clock.tick();
  assert.equal(clock.left, 0.5);

  time.ms = 10_000;
  clock.tick();
  time.ms = 12_000;
  clock.tick();

  assert.equal(seen.up, 1);
  assert.deepEqual(seen.ticks, [1, 0.5, 0]);
});

test('time spent paused is not counted', () => {
  const { clock, time } = clockAt();

  clock.start(10);
  time.ms = 2_000;
  clock.pause();
  time.ms = 60_000;
  assert.equal(clock.used, 2);

  clock.resume();
  time.ms = 63_000;
  assert.equal(clock.used, 5);
  assert.equal(clock.left, 0.5);
});

test('a stopped clock stays stopped, and can’t be resumed into running out', () => {
  const { clock, time, seen } = clockAt();

  clock.start(4);
  time.ms = 1_000;
  clock.stop();
  clock.resume();
  time.ms = 99_000;
  clock.tick();

  assert.equal(seen.up, 0);
  assert.equal(clock.used, 1);
});

test('a clock that was never started has all its time left', () => {
  const { clock } = clockAt();

  assert.equal(clock.left, 1);
  clock.tick();
  clock.pause();
  clock.resume();
  assert.equal(clock.running, false);
});
