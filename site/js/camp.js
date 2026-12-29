// The camp: which critters a player has befriended, and how far along the others are.
//
// A critter moves to the camp once it has been cheered all the way up on a few trails. The
// camp is the player's save: the arcade keeps it, and it follows them to another computer.
// It also keeps what the player chose there: the tent, who sits by the fire, and the kinds
// of fact their last trail was about.

export const TRAILS_TO_BEFRIEND = 3;

/** The tents there are, in the order a player goes through them. */
export const TENTS = ['ridge', 'dome', 'bell'];

/** How many critters sit by the fire. The rest are in the book. */
export const BY_THE_FIRE = 3;

const whole = (value) => Number.isInteger(value) && value >= 0;
const words = (value) => (Array.isArray(value) ? [...new Set(value.filter((each) => typeof each === 'string'))] : []);

/** A camp read back from a save. Anything that isn't a camp is an empty one. */
export function readCamp(saved) {
  const camp = { critters: {}, trails: 0, tent: TENTS[0], byFire: [], practice: [] };
  if (typeof saved !== 'object' || saved === null) return camp;
  if (whole(saved.trails)) camp.trails = saved.trails;
  const kept = typeof saved.critters === 'object' && saved.critters !== null ? saved.critters : {};
  for (const [id, about] of Object.entries(kept)) {
    if (whole(about?.cheered)) camp.critters[id] = { cheered: about.cheered };
  }
  if (TENTS.includes(saved.tent)) camp.tent = saved.tent;
  camp.byFire = words(saved.byFire).slice(0, BY_THE_FIRE);
  camp.practice = words(saved.practice);
  return camp;
}

/** How many trails a critter has been cheered up on, up to as many as it takes. */
export const pawsFor = (camp, id, toBefriend = TRAILS_TO_BEFRIEND) =>
  Math.min(camp.critters[id]?.cheered ?? 0, toBefriend);

export const isFriend = (camp, id, toBefriend = TRAILS_TO_BEFRIEND) =>
  pawsFor(camp, id, toBefriend) >= toBefriend;

/**
 * The camp after a trail, and who became a friend on it. A critter met twice on one trail
 * counts once: it is the trails that make a friend.
 */
export function afterTrail(camp, cheered, toBefriend = TRAILS_TO_BEFRIEND) {
  const next = { ...camp, trails: camp.trails + 1, critters: { ...camp.critters } };
  const befriended = [];
  for (const id of new Set(cheered)) {
    const was = isFriend(camp, id, toBefriend);
    next.critters[id] = { cheered: (camp.critters[id]?.cheered ?? 0) + 1 };
    if (!was && isFriend(next, id, toBefriend)) befriended.push(id);
  }
  return { camp: next, befriended };
}

// 0 for a friend, 1 for one cheered up on a trail, 2 for one never met.
const standing = (camp, id, toBefriend) =>
  isFriend(camp, id, toBefriend) ? 0 : pawsFor(camp, id, toBefriend) > 0 ? 1 : 2;

/**
 * Who sits by the fire, of `ids`: the ones the player brought there, longest there first,
 * then friends, then the ones met, then the rest, until the places are taken.
 */
export function byTheFire(camp, ids, toBefriend = TRAILS_TO_BEFRIEND) {
  const brought = camp.byFire.filter((id) => ids.includes(id) && standing(camp, id, toBefriend) < 2);
  const rest = ids
    .filter((id) => !brought.includes(id))
    .sort((one, other) => standing(camp, one, toBefriend) - standing(camp, other, toBefriend));
  return [...brought, ...rest].slice(0, BY_THE_FIRE);
}

/**
 * Brings a critter to the fire. With every place taken, the one who has sat there longest
 * makes room. One never met can't be brought, and one already there stays where it is.
 */
export function bringToFire(camp, id, ids, toBefriend = TRAILS_TO_BEFRIEND) {
  const there = byTheFire(camp, ids, toBefriend);
  if (!ids.includes(id) || there.includes(id) || standing(camp, id, toBefriend) === 2) return camp;
  return { ...camp, byFire: [...there, id].slice(-BY_THE_FIRE) };
}

/** Of `ids`, the critters that cheering up on one more trail would make friends. */
export const nearlyFriends = (camp, ids, toBefriend = TRAILS_TO_BEFRIEND) =>
  ids.filter((id) => (camp.critters[id]?.cheered ?? 0) === toBefriend - 1);

/** The camp with the next tent pitched. */
export const nextTent = (camp) => ({ ...camp, tent: TENTS[(TENTS.indexOf(camp.tent) + 1) % TENTS.length] });
