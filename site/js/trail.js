// One trail: a walk past a few grumpy critters, cheering each one up with right answers.
//
// A right answer cheers a critter up a notch, and a fast one two. A wrong answer, or time
// running out, costs the hero a courage star. The trail is finished when every critter on
// it is cheered up, and cut short when the stars run out.
//
// A critter is met side by side on the path, or face to face, up close. That changes how
// the meeting looks and nothing about how it is won.

export const USUAL = { critters: 3, cheers: 5, stars: 3, faceOffs: 'sometimes' };

/** How often a critter is met face to face. */
export const FACE_OFFS = ['sometimes', 'always', 'never'];

// With "sometimes", this share of the critters between the first and the last.
const FACE_OFF_SHARE = 0.4;

/**
 * How each critter on a trail is met. "Sometimes" opens side by side, so the hero walks on,
 * ends face to face, so the trail has a last stand, and tosses a coin for those between.
 */
export function formations(length, faceOffs = USUAL.faceOffs, random = Math.random) {
  return Array.from({ length }, (_, at) => {
    if (faceOffs === 'always') return 'face';
    if (faceOffs === 'never') return 'side';
    if (at === length - 1) return 'face';
    if (at === 0) return 'side';
    return random() < FACE_OFF_SHARE ? 'face' : 'side';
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
  constructor(ready, rules = USUAL, random = Math.random) {
    this.rules = { ...USUAL, ...rules };
    this.met = lineUp(ready, this.rules.critters, random);
    this.formed = formations(this.met.length, this.rules.faceOffs, random);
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

  /** A right answer. Says how many notches it cheered the critter up. */
  right(fast = false) {
    if (this.over || this.cheeredUp) return 0;
    const before = this.mood;
    this.tally.right += 1;
    if (fast) this.tally.fast += 1;
    this.mood = Math.min(this.rules.cheers, this.mood + (fast ? 2 : 1));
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
