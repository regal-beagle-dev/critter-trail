// The sky over the camp and the trail: sunny, night, or rainy.
//
// It changes with every trail walked, so a camp is never quite the way it was left. A
// player who likes one best can pick it in Settings, and it stays.

export const SKIES = ['sunny', 'night', 'rainy'];

// Sunny comes round twice as often, so night and rain stay a bit special.
const TURN = ['sunny', 'night', 'sunny', 'rainy'];

/** The sky over a camp that has seen this many trails. */
export const skyAfter = (trails) => TURN[(Number.isInteger(trails) && trails > 0 ? trails : 0) % TURN.length];

/** The sky to show: the one the player chose, or the camp's own. */
export const skyFor = (chosen, trails) => (SKIES.includes(chosen) ? chosen : skyAfter(trails));
