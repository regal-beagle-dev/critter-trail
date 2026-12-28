// The clock on an answer: how long is left, and what to do when there is none.
//
// It only counts while it is running, so opening Settings, or leaving the tab, stops the
// time as well as the picture.

export class Clock {
  constructor({ onTick = () => {}, onUp = () => {}, now = () => performance.now() } = {}) {
    this.onTick = onTick;
    this.onUp = onUp;
    this.now = now;
    this.running = false;
    this.spent = 0;
    this.seconds = 0;
  }

  /** Starts counting down from this many seconds. */
  start(seconds) {
    this.seconds = seconds;
    this.spent = 0;
    this.since = this.now();
    this.running = true;
    this.onTick(1);
  }

  pause() {
    if (!this.running) return;
    this.spent = this.used;
    this.running = false;
  }

  resume() {
    if (this.running || this.seconds === 0) return;
    this.since = this.now();
    this.running = true;
  }

  /** Stops for good, until it is started again. */
  stop() {
    this.spent = this.used;
    this.running = false;
    this.seconds = 0;
  }

  /** Seconds used so far, not counting the time it was paused. */
  get used() {
    return this.running ? this.spent + (this.now() - this.since) / 1000 : this.spent;
  }

  /** How much of the time is left, from 1 down to 0. */
  get left() {
    return this.seconds > 0 ? Math.max(0, 1 - this.used / this.seconds) : 1;
  }

  /** Looks at the time: says how much is left, and calls time when it has run out. */
  tick() {
    if (!this.running) return;
    const { left } = this;
    this.onTick(left);
    if (left === 0) {
      this.stop();
      this.onUp();
    }
  }
}
