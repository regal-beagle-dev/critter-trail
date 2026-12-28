// The critters: who there is to meet, and the kind of question each one loves.
//
// A critter asks its own kind of fact, narrowed from what the player practices. The arcade
// says which facts those are, so a player only meets the critters they are ready for.

export const CRITTERS = [
  {
    id: 'dotty',
    name: 'Dotty',
    kind: 'ladybug',
    loves: 'counting',
    skill: 'math.count',
    narrow: { upTo: 10 },
  },
  {
    id: 'tenner',
    name: 'Tenner',
    kind: 'frog',
    loves: 'sums up to 10',
    skill: 'math.add',
    narrow: { upTo: 10 },
  },
  {
    id: 'starry',
    name: 'Starry',
    kind: 'starfish',
    loves: 'the 5 and 10 times tables',
    skill: 'math.multiply',
    narrow: { tables: [5, 10] },
  },
  {
    id: 'chip',
    name: 'Chip',
    kind: 'rock',
    loves: 'taking away within 10',
    skill: 'math.subtract',
    narrow: { upTo: 10 },
  },
  {
    id: 'twig',
    name: 'Twig',
    kind: 'tree',
    loves: 'sums up to 20',
    skill: 'math.add',
    narrow: { upTo: 20 },
  },
  {
    id: 'digit',
    name: 'Digit',
    kind: 'robot',
    loves: 'doubles: the 2 times table',
    skill: 'math.multiply',
    narrow: { tables: [2] },
  },
  {
    id: 'split',
    name: 'Split',
    kind: 'crystal',
    loves: 'sharing by 2, 5 and 10',
    skill: 'math.divide',
    narrow: { tables: [2, 5, 10] },
  },
];

/** The sign for each kind of fact, for a player who can't read its name yet. */
export const SIGNS = {
  'math.count': '●',
  'math.add': '+',
  'math.subtract': '−',
  'math.multiply': '×',
  'math.divide': '÷',
};

/**
 * The kinds picked for a trail after one of them is pressed, of `all` the kinds the player
 * practices. No list means everything. From everything, a press picks just that one. Taking
 * the last one off, or picking them all, is everything again.
 */
export function pressKind(picked, skill, all) {
  const now =
    picked.length === 0 ? [skill] : picked.includes(skill) ? picked.filter((each) => each !== skill) : [...picked, skill];
  const kept = all.filter((each) => now.includes(each));
  return kept.length === all.length ? [] : kept;
}

/**
 * The player's facts, kept to the kinds picked for one trail. Picking none of what they
 * practice, or all of it, is a trail about everything.
 */
export function practicing(math, picked = []) {
  const skills = (math.skills ?? []).filter((each) => picked.includes(each.skill));
  if (skills.length === 0 || skills.length === (math.skills ?? []).length) return math;
  return {
    ...math,
    skills,
    ask: (skill, how) => (skills.some((each) => each.skill === skill) ? math.ask(skill, how) : null),
    say: (asked) => math.say?.(asked),
  };
}

export const critterCalled = (id) => CRITTERS.find((each) => each.id === id);

/**
 * The critters a player is ready to meet: those whose kind of question their facts allow.
 * A player ready for none still meets them all, and is asked something of their own.
 */
export function readyFor(math) {
  const ready = CRITTERS.filter((each) => math.ask(each.skill, each.narrow) !== null);
  return ready.length > 0 ? ready : CRITTERS;
}

/** One question from a critter: its own kind, or failing that, any the player practices. */
export function questionFrom(critter, math, random = Math.random) {
  const own = math.ask(critter.skill, critter.narrow);
  if (own) return own;
  const skills = math.skills ?? [];
  const any = skills[Math.floor(random() * skills.length)];
  return any ? math.ask(any.skill) : null;
}
