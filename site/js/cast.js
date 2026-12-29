// The critters: who there is to meet, and the kind of question each one loves.
//
// How hard a question is belongs to the arcade, where a grown-up sets it for each player. A
// critter that loves counting, adding or taking away asks exactly what was set: it never
// makes the numbers smaller. The ones that love times tables each love a few of them, and
// between them every table from 1 to 12 has a critter, for multiplying and for sharing. So
// a player meets the critters whose facts they practice, and every fact they practice has
// a critter to ask it.

export const CRITTERS = [
  { id: 'dotty', name: 'Dotty', kind: 'ladybug', loves: 'counting', skill: 'math.count' },
  { id: 'tenner', name: 'Tenner', kind: 'frog', loves: 'adding', skill: 'math.add' },
  {
    id: 'starry',
    name: 'Starry',
    kind: 'starfish',
    loves: '5s and 10s',
    skill: 'math.multiply',
    narrow: { tables: [5, 10] },
  },
  { id: 'chip', name: 'Chip', kind: 'rock', loves: 'taking away', skill: 'math.subtract' },
  { id: 'twig', name: 'Twig', kind: 'tree', loves: 'adding', skill: 'math.add' },
  {
    id: 'digit',
    name: 'Digit',
    kind: 'robot',
    loves: '1s and 2s',
    skill: 'math.multiply',
    narrow: { tables: [1, 2] },
  },
  {
    id: 'split',
    name: 'Split',
    kind: 'crystal',
    loves: 'sharing by 1, 2, 5 and 10',
    skill: 'math.divide',
    narrow: { tables: [1, 2, 5, 10] },
  },
  { id: 'puff', name: 'Puff', kind: 'cloud', loves: 'counting', skill: 'math.count' },
  { id: 'drip', name: 'Drip', kind: 'drop', loves: 'taking away', skill: 'math.subtract' },
  {
    id: 'buzz',
    name: 'Buzz',
    kind: 'bee',
    loves: '3s, 4s and 6s',
    skill: 'math.multiply',
    narrow: { tables: [3, 4, 6] },
  },
  {
    id: 'octo',
    name: 'Octo',
    kind: 'octopus',
    loves: '7s, 8s, 9s and bigger',
    skill: 'math.multiply',
    narrow: { tables: [7, 8, 9, 11, 12] },
  },
  {
    id: 'slice',
    name: 'Slice',
    kind: 'melon',
    loves: 'sharing by 3, 4 and 6',
    skill: 'math.divide',
    narrow: { tables: [3, 4, 6] },
  },
  {
    id: 'ember',
    name: 'Ember',
    kind: 'flame',
    loves: 'sharing by 7, 8, 9 and bigger',
    skill: 'math.divide',
    narrow: { tables: [7, 8, 9, 11, 12] },
  },
  { id: 'button', name: 'Button', kind: 'mushroom', loves: 'counting', skill: 'math.count' },
  { id: 'luna', name: 'Luna', kind: 'moon', loves: 'counting', skill: 'math.count' },
  { id: 'disco', name: 'Disco', kind: 'snail', loves: 'adding', skill: 'math.add' },
  { id: 'petal', name: 'Petal', kind: 'sunflower', loves: 'adding', skill: 'math.add' },
  { id: 'flurry', name: 'Flurry', kind: 'snowman', loves: 'taking away', skill: 'math.subtract' },
  { id: 'echo', name: 'Echo', kind: 'bat', loves: 'taking away', skill: 'math.subtract' },
];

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
