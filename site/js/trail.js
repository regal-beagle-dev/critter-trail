// One trail: a walk past a few grumpy critters, cheering each one up with right answers.
//
// A right answer cheers a critter up a notch, and a fast one two. A wrong answer, or time
// running out, costs the hero a courage star. The trail is finished when every critter on
// it is cheered up, and cut short when the stars run out.
//
// A critter is met side by side on the path, except for the one meeting that can make it a
// friend. That one is a battle to capture it: face to face, in a place of its own, where a
// fast answer earns nothing extra. It is won by being right.

export const USUAL = { critters: 3, cheers: 5, stars: 3, faceOffs: 'on its last trail' };

/** When there is a battle to capture a critter. */
export const FACE_OFFS = ['on its last trail', 'never'];

/**
 * How each critter on a trail is met. Face to face is kept for the first meeting on this
 * trail with a critter in `nearly`: one that cheering up once more makes a friend. Every
 * other meeting is side by side.
 */
export function formations(met, nearly = [], faceOffs = USUAL.faceOffs) {
  const seen = new Set();
  return met.map(({ id }) => {
    const first = !seen.has(id);
    seen.add(id);
    return faceOffs !== 'never' && first && nearly.includes(id) ? 'face' : 'side';
  });
}

const RIGHT = 100;
const FAST = 50;
const CHEERED = 500;

/**
 * Who is met, in order: everyone the player is ready for at least once while there is room,
 * and never the same critter twice running when there is another to meet.
 */
export function lineUp(ready, length, random = Math.random) {
  const shuffled = [...ready].sort(() => random() - 0.5);
  const met = shuffled.slice(0, length);
  while (met.length < length) {
    const last = met[met.length - 1];
    const others = ready.length > 1 ? ready.filter((each) => each !== last) : ready;
    met.push(others[Math.floor(random() * others.length)]);
  }
  return met;
}

export class Trail {
  /** `nearly` are the ids of the critters that are one trail from being friends. */
  constructor(ready, rules = USUAL, nearly = [], random = Math.random) {
    this.rules = { ...USUAL, ...rules };
    this.met = lineUp(ready, this.rules.critters, random);
    this.formed = formations(this.met, nearly, this.rules.faceOffs);
    this.at = 0;
    this.mood = 0;
    this.stars = this.rules.stars;
    this.cheered = [];
    this.tally = { right: 0, wrong: 0, missed: 0, fast: 0 };
  }

  /** The critter being cheered up now. */
  get critter() {
    return this.met[Math.min(this.at, this.met.length - 1)];
  }

  /** How the critter being cheered up now is met: 'side' or 'face'. */
  get formation() {
    return this.formed[Math.min(this.at, this.formed.length - 1)];
  }

  /** Which critter this is on the trail, counted from 1. */
  get number() {
    return Math.min(this.at + 1, this.met.length);
  }

  get length() {
    return this.met.length;
  }

  get won() {
    return this.at >= this.met.length;
  }

  get over() {
    return this.won || this.stars === 0;
  }

  /** Whether the critter in front of the hero has been cheered all the way up. */
  get cheeredUp() {
    return this.mood >= this.rules.cheers;
  }

  /**
   * A right answer. Says how many notches it cheered the critter up: one, or two for a fast
   * one. Face to face nothing counts as fast.
   */
  right(fast = false) {
    if (this.over || this.cheeredUp) return 0;
    const before = this.mood;
    const quick = fast && this.formation === 'side';
    this.tally.right += 1;
    if (quick) this.tally.fast += 1;
    this.mood = Math.min(this.rules.cheers, this.mood + (quick ? 2 : 1));
    return this.mood - before;
  }

  wrong() {
    if (this.over) return;
    this.tally.wrong += 1;
    this.stars -= 1;
  }

  /** Nobody answered in time. */
  timeUp() {
    if (this.over) return;
    this.tally.missed += 1;
    this.stars -= 1;
  }

  /** On to the next critter, once this one is cheered up. */
  moveOn() {
    if (!this.cheeredUp || this.won) return;
    this.cheered.push(this.critter.id);
    this.at += 1;
    this.mood = 0;
  }

  get score() {
    const { right, fast } = this.tally;
    return right * RIGHT + fast * FAST + this.cheered.length * CHEERED;
  }

  /** What the arcade is told when the trail ends. */
  get result() {
    return {
      outcome: this.won ? 'won' : 'lost',
      score: this.score,
      stats: { cheered: this.cheered.length, ...this.tally },
    };
  }
}
