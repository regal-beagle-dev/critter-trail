// What can be set: by a player, on this device, and by a grown-up, in the arcade.
//
// A player's choices are kept in the browser: whether the game makes sounds, and the sky
// they like best. A grown-up's
// are the arcade's settings for this game, for everyone or for one player: how long a trail
// is, how much cheering a critter takes, how much courage there is, how many trails make a
// friend, how long there is to answer, and whether a critter's last trail is a battle.

import { TRAILS_TO_BEFRIEND } from './camp.js';
import { SKIES } from './sky.js';
import { FACE_OFFS, USUAL } from './trail.js';

const SOUND_KEPT_AS = 'critter-trail:sound';
const SKY_KEPT_AS = 'critter-trail:sky';

export function soundOn(kept = globalThis.localStorage) {
  try {
    return kept.getItem(SOUND_KEPT_AS) !== 'off';
  } catch {
    return true;
  }
}

export function keepSound(on, kept = globalThis.localStorage) {
  try {
    kept.setItem(SOUND_KEPT_AS, on ? 'on' : 'off');
  } catch {
    // A browser that keeps nothing makes sounds again next time.
  }
}

/** The sky the player picked, or nothing for one that changes by itself. */
export function skyChosen(kept = globalThis.localStorage) {
  try {
    const sky = kept.getItem(SKY_KEPT_AS);
    return SKIES.includes(sky) ? sky : undefined;
  } catch {
    return undefined;
  }
}

export function keepSky(sky, kept = globalThis.localStorage) {
  try {
    if (SKIES.includes(sky)) kept.setItem(SKY_KEPT_AS, sky);
    else kept.removeItem(SKY_KEPT_AS);
  } catch {
    // A browser that keeps nothing has a sky that changes by itself.
  }
}

/** What each of the arcade's numbers is until a grown-up changes it, and what it can be. */
export const RULES = {
  'critters-a-trail': { usual: USUAL.critters, min: 1, max: 8 },
  'cheers-a-critter': { usual: USUAL.cheers, min: 2, max: 10 },
  'courage-stars': { usual: USUAL.stars, min: 1, max: 6 },
  'trails-to-befriend': { usual: TRAILS_TO_BEFRIEND, min: 1, max: 5 },
  'seconds-an-answer': { usual: 20, min: 5, max: 60 },
};

/** The arcade's settings that are one of a few words. */
export const CHOICES = {
  'face-offs': { usual: USUAL.faceOffs, choices: FACE_OFFS },
};

/** The rules of a trail, from what the arcade handed over. What doesn't fit is the usual. */
export function rulesFrom(settings) {
  const rule = (key) => {
    const { usual, min, max } = RULES[key];
    const set = settings?.[key];
    return Number.isInteger(set) && set >= min && set <= max ? set : usual;
  };
  const choice = (key) => {
    const { usual, choices } = CHOICES[key];
    return choices.includes(settings?.[key]) ? settings[key] : usual;
  };
  return {
    critters: rule('critters-a-trail'),
    cheers: rule('cheers-a-critter'),
    stars: rule('courage-stars'),
    toBefriend: rule('trails-to-befriend'),
    seconds: rule('seconds-an-answer'),
    faceOffs: choice('face-offs'),
  };
}
