// The game's sounds, made here from plain tones, so there is no file to load and nothing
// to license. Each is a few notes: when it starts, how long it lasts, and how high it is.

const NOTE = { c4: 262, e4: 330, g4: 392, a4: 440, c5: 523, d5: 587, e5: 659, g5: 784, a5: 880, c6: 1047, e6: 1319 };

const tune = (notes, wave = 'triangle', loud = 0.16) =>
  notes.map(([note, at, lasts]) => ({ pitch: NOTE[note], at, lasts, wave, loud }));

const TUNES = {
  tap: tune([['c5', 0, 0.05]], 'triangle', 0.1),
  ask: tune([['g4', 0, 0.07], ['c5', 0.07, 0.1]], 'sine', 0.1),
  right: tune([['e5', 0, 0.1], ['a5', 0.09, 0.22]]),
  fast: tune([['e5', 0, 0.08], ['a5', 0.07, 0.08], ['c6', 0.14, 0.08], ['e6', 0.21, 0.26]]),
  wrong: tune([['e4', 0, 0.16], ['c4', 0.13, 0.26]], 'sine', 0.2),
  cheer: tune([['c5', 0, 0.12], ['e5', 0.11, 0.12], ['g5', 0.22, 0.12], ['c6', 0.33, 0.4]]),
  friend: tune([
    ['c5', 0, 0.14], ['c5', 0.16, 0.1], ['e5', 0.28, 0.14], ['g5', 0.44, 0.14],
    ['e5', 0.6, 0.1], ['g5', 0.72, 0.14], ['c6', 0.88, 0.6],
  ]),
  rest: tune([['g4', 0, 0.2], ['e4', 0.2, 0.2], ['c4', 0.4, 0.45]], 'sine', 0.16),
  step: tune([['c4', 0, 0.04]], 'sine', 0.06),
  hops: tune([['e4', 0.28, 0.06], ['g4', 0.54, 0.06], ['c5', 0.8, 0.1]], 'triangle', 0.1),
};

export class Sounds {
  constructor(on = true, Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext) {
    this.on = on;
    this.Audio = Audio;
    this.audio = undefined;
  }

  /** Plays a sound by its name. A browser that won't, or a name that isn't one, is silence. */
  play(name) {
    const notes = TUNES[name];
    if (!this.on || !notes || !this.Audio) return;
    try {
      this.audio ??= new this.Audio();
      // A browser holds sound back until someone has touched the page.
      if (this.audio.state === 'suspended') this.audio.resume();
      const now = this.audio.currentTime;
      for (const note of notes) this.note(note, now);
    } catch {
      // No sound here.
    }
  }

  note({ pitch, at, lasts, wave, loud }, now) {
    const voice = this.audio.createOscillator();
    const volume = this.audio.createGain();
    voice.type = wave;
    voice.frequency.value = pitch;
    // A quick rise and a soft fall, so a note is a chime and not a click.
    volume.gain.setValueAtTime(0, now + at);
    volume.gain.linearRampToValueAtTime(loud, now + at + 0.012);
    volume.gain.exponentialRampToValueAtTime(0.0001, now + at + lasts);
    voice.connect(volume).connect(this.audio.destination);
    voice.start(now + at);
    voice.stop(now + at + lasts + 0.02);
  }
}

export const SOUNDS = Object.keys(TUNES);
