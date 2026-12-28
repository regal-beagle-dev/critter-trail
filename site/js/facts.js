// Questions for when there is no arcade to ask: on a laptop with the files open, or an
// arcade from before it made them. It answers the way the arcade's `jamma.math()` does, with
// the kinds of fact the critters love, so the game plays the same either way.

const whole = (from, to, random) => from + Math.floor(random() * (to - from + 1));

function shuffled(list, random) {
  const mixed = [...list];
  for (let at = mixed.length - 1; at > 0; at -= 1) {
    const other = Math.floor(random() * (at + 1));
    [mixed[at], mixed[other]] = [mixed[other], mixed[at]];
  }
  return mixed;
}

// The times tables asked when there is no arcade to say which.
const TABLES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
// A critter that loves some tables is asked those of them that are practiced here.
const tablesFor = (how) => TABLES.filter((table) => !how?.tables || how.tables.includes(table));

const SKILLS = [
  { skill: 'math.count', name: 'Counting', sign: '●' },
  { skill: 'math.add', name: 'Adding', sign: '+' },
  { skill: 'math.subtract', name: 'Subtracting', sign: '−' },
  { skill: 'math.multiply', name: 'Multiplying', sign: '×' },
  { skill: 'math.divide', name: 'Dividing', sign: '÷' },
];

export function localMath(random = Math.random) {
  const sums = {
    'math.count': (how) => {
      const count = whole(1, Math.min(10, how?.upTo ?? 10), random);
      return {
        question: Array(count).fill('●').join(' '),
        say: 'How many?',
        answer: count,
        count,
        slips: [count + 1, count - 1, count + 2],
      };
    },
    'math.add': (how) => {
      const total = whole(2, Math.max(2, Math.min(20, how?.upTo ?? 20)), random);
      const a = whole(1, total - 1, random);
      const b = total - a;
      return {
        question: `${a} + ${b}`,
        say: `${a} plus ${b}`,
        answer: total,
        slips: [total + 1, total - 1, total + 2, a - b],
      };
    },
    'math.subtract': (how) => {
      const a = whole(2, Math.max(2, Math.min(20, how?.upTo ?? 20)), random);
      const b = whole(1, a - 1, random);
      return {
        question: `${a} − ${b}`,
        say: `${a} take away ${b}`,
        answer: a - b,
        slips: [a - b + 1, a - b - 1, a - b + 2, a + b],
      };
    },
    'math.multiply': (how) => {
      const tables = tablesFor(how);
      if (tables.length === 0) return null;
      const [a, b] = shuffled([tables[whole(0, tables.length - 1, random)], whole(1, 10, random)], random);
      return {
        question: `${a} × ${b}`,
        say: `${a} times ${b}`,
        answer: a * b,
        slips: [a * (b + 1), a * (b - 1), (a + 1) * b, a + b],
      };
    },
    'math.divide': (how) => {
      const tables = tablesFor(how);
      if (tables.length === 0) return null;
      const by = tables[whole(0, tables.length - 1, random)];
      const answer = whole(1, 10, random);
      return {
        question: `${by * answer} ÷ ${by}`,
        say: `${by * answer} divided by ${by}`,
        answer,
        slips: [answer + 1, answer - 1, answer + 2, by],
      };
    },
  };

  return {
    skills: SKILLS,
    clock: true,
    aloud: false,
    ask(skill, how) {
      const sum = sums[skill]?.(how);
      if (!sum) return null;
      const least = skill === 'math.count' ? 1 : 0;
      const wanted = Math.min(4, Math.max(2, Math.floor(how?.choices ?? 4)));
      const wrong = [];
      for (const slip of [...sum.slips, sum.answer + 3, sum.answer + 4, sum.answer + 5]) {
        if (wrong.length === wanted - 1) break;
        if (slip >= least && slip !== sum.answer && !wrong.includes(slip)) wrong.push(slip);
      }
      return {
        skill,
        question: sum.question,
        choices: shuffled([sum.answer, ...wrong], random).map(String),
        correct: String(sum.answer),
        say: sum.say,
        ...(sum.count === undefined ? {} : { count: sum.count }),
      };
    },
    say() {},
  };
}
