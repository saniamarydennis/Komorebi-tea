/**
 * dayTimer.js
 * Manages the fixed daily clock (default 3 minutes), pause freezing,
 * closing warnings, and end-of-day transitions.
 */

export class DayTimer {
  constructor(totalSeconds = 180) {
    this.totalSeconds = totalSeconds;
    this.remainingSeconds = totalSeconds;
    this.paused = false;
    this.closed = false;
    this.lastWarningSec = null;
  }

  reset(totalSeconds) {
    this.totalSeconds = totalSeconds;
    this.remainingSeconds = totalSeconds;
    this.paused = false;
    this.closed = false;
    this.lastWarningSec = null;
  }

  setPaused(paused) {
    this.paused = Boolean(paused);
  }

  togglePause() {
    this.paused = !this.paused;
    return this.paused;
  }

  /**
   * Advances timer by delta seconds. Returns flags for warning ticks & day close.
   */
  update(deltaSeconds) {
    if (this.paused || this.closed) {
      return { warningTick: false, justClosed: false };
    }

    this.remainingSeconds = Math.max(0, this.remainingSeconds - deltaSeconds);

    let warningTick = false;
    const wholeSec = Math.ceil(this.remainingSeconds);
    if (wholeSec <= 10 && wholeSec > 0 && wholeSec !== this.lastWarningSec) {
      this.lastWarningSec = wholeSec;
      warningTick = true;
    }

    let justClosed = false;
    if (this.remainingSeconds <= 0 && !this.closed) {
      this.closed = true;
      justClosed = true;
    }

    return { warningTick, justClosed };
  }

  getRatio() {
    return this.totalSeconds > 0 ? this.remainingSeconds / this.totalSeconds : 0;
  }

  formatClock() {
    const total = Math.max(0, Math.ceil(this.remainingSeconds));
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  }

  isWarning() {
    return this.remainingSeconds <= 25 && !this.closed;
  }
}
