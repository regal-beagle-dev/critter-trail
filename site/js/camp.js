// The camp: which critters a player has befriended, and how far along the others are.
//
// A critter moves to the camp once it has been cheered all the way up on a few trails. The
// camp is the player's save: the arcade keeps it, and it follows them to another computer.

export const TRAILS_TO_BEFRIEND = 3;

const whole = (value) => Number.isInteger(value) && value >= 0;

/** A camp read back from a save. Anything that isn't a camp is an empty one. */
export function readCamp(saved) {
  const camp = { critters: {}, trails: 0 };
  if (typeof saved !== 'object' || saved === null) return camp;
  if (whole(saved.trails)) camp.trails = saved.trails;
  const kept = typeof saved.critters === 'object' && saved.critters !== null ? saved.critters : {};
  for (const [id, about] of Object.entries(kept)) {
    if (whole(about?.cheered)) camp.critters[id] = { cheered: about.cheered };
  }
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
  const next = { trails: camp.trails + 1, critters: { ...camp.critters } };
  const befriended = [];
  for (const id of new Set(cheered)) {
    const was = isFriend(camp, id, toBefriend);
    next.critters[id] = { cheered: (camp.critters[id]?.cheered ?? 0) + 1 };
    if (!was && isFriend(next, id, toBefriend)) befriended.push(id);
  }
  return { camp: next, befriended };
}
