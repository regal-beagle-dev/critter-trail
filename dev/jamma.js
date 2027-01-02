// A stand-in for the arcade's script, for trying the game without the arcade: four made-up
// players, what a grown-up set read from the address, and saves kept in this browser.
// Nothing is sent anywhere. It does what the contract says of `jamma` and no more, so the
// game can't come to lean on anything the arcade doesn't have.
//
// The settings are the game's own, from its arcade.json, at what a new arcade has them.
// The address changes them: ?critters-a-trail=1&cheers-a-critter=2 is a short trail.
//
// The questions are the game's own, from site/js/facts.js, which answers the way the
// arcade's do. The address says what a grown-up set for whoever is playing:
// ?skills=count,add for a player who only counts and adds, ?clock=off for no clock,
// ?aloud=on to have each question read out, and ?choices=2 for two answers to pick from.
//
// The players move when the arcade's figures have been built beside this file, with
// `node dev/kit.mjs`. Without them the game moves the hero as one picture, or draws a
// stand-in, as it does on an arcade too old to have figures.

const PLAYERS = [
  { id: 'ply_a', nickname: 'Robin', timeZone: 'UTC', points: 12, avatar: { body: { item: 'body.round', number: 8 }, hair: { item: 'hair.short' }, iris: { item: 'iris.round', color: '#2f6fb5' }, top: { item: 'top.hoodie' }, bottom: { item: 'bottom.jeans' }, feet: { item: 'feet.sneakers' }, head: { item: 'head.cap' } } },
  { id: 'ply_b', nickname: 'Sky', timeZone: 'UTC', points: 30, avatar: { body: { item: 'body.medium', color: '#8d5a3b' }, hair: { item: 'hair.long', color: '#e8b04a' }, iris: { item: 'iris.big', color: '#4a2f1b' }, nose: { item: 'nose.wide' }, top: { item: 'top.star-tee', color: '#7a5cff' }, bottom: { item: 'bottom.long-shorts' }, socks: { item: 'socks.high' }, feet: { item: 'feet.high-tops' } } },
  { id: 'ply_c', nickname: 'Pip', timeZone: 'UTC', points: 4, avatar: { body: { item: 'body.round', tall: 82, wide: 126, number: 3 }, hair: { item: 'hair.pigtails' }, iris: { item: 'iris.lashes', color: '#2f8f5b' }, top: { item: 'top.jersey', color: '#e5484d' }, bottom: { item: 'bottom.shorts' }, feet: { item: 'feet.sneakers' } } },
  { id: 'ply_d', nickname: 'Coach', timeZone: 'UTC', points: 0, avatar: { body: { item: 'body.round', color: '#c98a5e', tall: 136, wide: 110 }, hair: { item: 'hair.short', color: '#4a2f1b' }, beard: { item: 'beard.full' }, top: { item: 'top.jersey', color: '#2a6f97' }, bottom: { item: 'bottom.jeans' }, feet: { item: 'feet.sneakers' }, head: { item: 'head.cap', color: '#2a6f97' } } },
];

// The arcade's figures, if they have been built here.
await import('./kit.js').catch(() => {});
const kit = globalThis.playerKit;
// The game's own questions, which are shaped as the arcade's are.
const { localMath } = await import(new URL('js/facts.js', document.baseURI).href);

const asked = new URLSearchParams(location.search);
const declared = await fetch('arcade.json').then((answer) => answer.json()).then((about) => about.settings ?? [], () => []);
// What a grown-up set: each setting at its default, unless the address says otherwise.
const settings = Object.fromEntries(
  declared.map((setting) => {
    const said = asked.get(setting.key);
    if (said === null) return [setting.key, setting.default];
    return [setting.key, typeof setting.default === 'number' ? Number(said) : said];
  }),
);

// The facts whoever is playing practices: all of them, or the ones the address names.
function facts() {
  const math = localMath();
  const only = asked.get('skills')?.split(',').map((name) => `math.${name}`);
  const skills = only ? math.skills.filter((each) => only.includes(each.skill)) : math.skills;
  const most = Number(asked.get('choices') ?? 4);
  const aloud = asked.get('aloud') === 'on';
  return {
    skills,
    clock: asked.get('clock') !== 'off',
    aloud,
    ask: (skill, how) => (skills.some((each) => each.skill === skill) ? math.ask(skill, { ...how, choices: Math.min(most, how?.choices ?? most) }) : null),
    say(question) {
      if (!aloud || !question?.say || !globalThis.speechSynthesis) return;
      speechSynthesis.cancel();
      speechSynthesis.speak(new SpeechSynthesisUtterance(question.say));
    },
  };
}

let current;
const keptFor = (who) => `critter-trail-dev:${who?.id ?? 'nobody'}`;
const read = (who) => {
  try {
    return JSON.parse(localStorage.getItem(keptFor(who)));
  } catch {
    return null;
  }
};
const pictureOf = (player) => kit?.picture(player.avatar, { view: '30 14 180 240' });

export const jamma = {
  players: async () => PLAYERS,
  player: async () => current ?? null,
  avatar(player) {
    if (!kit) return null;
    const drawn = document.createElement('div');
    drawn.innerHTML = pictureOf(player);
    return drawn;
  },
  avatarUrl: async (player) => (kit && player ? `data:image/svg+xml,${encodeURIComponent(pictureOf(player))}` : undefined),
  pick: async (id) => {
    current = PLAYERS.find((each) => each.id === id);
  },
  stop() {
    current = undefined;
  },
  onIdle() {},
  load: async () => read(current),
  save(what) {
    try {
      localStorage.setItem(keptFor(current), JSON.stringify(what));
    } catch {
      // A browser that keeps nothing plays on without a save.
    }
  },
  settings: async () => ({ ...settings }),
  math: async () => facts(),
  // A run that records nothing. What the game said is left where a script can read it.
  start() {
    const said = [];
    globalThis.lastRun = said;
    return {
      level: (name, outcome) => said.push({ type: 'level', name, outcome }),
      ask(question) {
        const picks = [];
        said.push({ type: 'ask', question, picks });
        return { pick: (choice) => picks.push(choice), timeUp: () => picks.push('time up') };
      },
      award: (item) => said.push({ type: 'award', item }),
      points: (points, why) => said.push({ type: 'points', points, why }),
      finish: (result) => said.push({ type: 'finish', ...result }),
    };
  },
  ...(kit ? { figure: (who) => kit.figure(who ?? {}), moves: kit.moves, stances: kit.stances, windups: kit.windups, moods: kit.moods, gloves: kit.gloves } : {}),
};
