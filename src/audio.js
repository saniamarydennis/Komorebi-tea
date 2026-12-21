/**
 * audio.js
 * Original procedural Web Audio API sound engine for Komorebi Tea.
 * Produces a gentle lo-fi jazz-chord cafe loop and soft foley sound effects
 * with zero external audio assets (CC0-safe, commercial-use-allowed, works offline).
 */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.musicMuted = false;
    this.sfxMuted = false;
    this.musicTimer = null;
    this.chordStep = 0;
    this.isPlayingMusic = false;
    this.unlocked = false;
  }

  /**
   * Lazily initializes or resumes the AudioContext after user interaction.
   */
  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicMuted ? 0 : 0.14;
      const musicFilter = this.ctx.createBiquadFilter();
      musicFilter.type = 'lowpass';
      musicFilter.frequency.value = 1150; // Warm lo-fi roll-off
      this.musicGain.connect(musicFilter);
      musicFilter.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxMuted ? 0 : 0.32;
      this.sfxGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
    if (!this.isPlayingMusic && !this.musicMuted) {
      this.startMusic();
    }
  }

  setMusicMuted(muted) {
    this.musicMuted = Boolean(muted);
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(this.musicMuted ? 0 : 0.14, this.ctx.currentTime, 0.08);
    }
    if (!this.musicMuted && this.unlocked && !this.isPlayingMusic) {
      this.startMusic();
    }
  }

  setSfxMuted(muted) {
    this.sfxMuted = Boolean(muted);
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.sfxMuted ? 0 : 0.32, this.ctx.currentTime, 0.05);
    }
  }

  /**
   * Starts a gentle, cozy lo-fi maj7 chord progression loop (~72 BPM feel).
   */
  startMusic() {
    if (this.isPlayingMusic || !this.ctx) return;
    this.isPlayingMusic = true;

    // Warm Fmaj7 -> Dm7 -> Bbmaj7 -> C9 cafe progression (MIDI frequencies)
    const chords = [
      [174.61, 220.0, 261.63, 329.63, 392.0], // Fmaj9
      [146.83, 220.0, 261.63, 329.63],        // Dm9
      [116.54, 174.61, 220.0, 261.63, 293.66],// Bbmaj9
      [130.81, 196.0, 233.08, 293.66, 329.63],// C9
    ];
    const kalimbaNotes = [523.25, 659.25, 587.33, 440.0, 523.25, 698.46, 659.25, 587.33];

    const playStep = () => {
      if (!this.isPlayingMusic || !this.ctx || !this.musicGain) return;
      const now = this.ctx.currentTime;
      const chord = chords[this.chordStep % chords.length];

      // Soft Rhodes-like warm pad
      chord.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const env = this.ctx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        env.gain.setValueAtTime(0.0001, now);
        env.gain.exponentialRampToValueAtTime(0.11 / chord.length, now + 0.14);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 2.7);
        osc.connect(env);
        env.connect(this.musicGain);
        osc.start(now + idx * 0.03);
        osc.stop(now + 2.8);
      });

      // Occasional delicate kalimba pluck
      const note = kalimbaNotes[(this.chordStep * 2) % kalimbaNotes.length];
      this._pluckMusic(note, now + 0.45, 0.09);
      if (this.chordStep % 2 === 1) {
        const note2 = kalimbaNotes[(this.chordStep * 2 + 1) % kalimbaNotes.length];
        this._pluckMusic(note2, now + 1.45, 0.07);
      }

      // Very gentle soft brush tick on beat
      this._brushTick(now + 0.9);
      this._brushTick(now + 2.1);

      this.chordStep += 1;
    };

    playStep();
    this.musicTimer = window.setInterval(playStep, 2850);
  }

  _pluckMusic(freq, startTime, vol) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(vol, startTime + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.9);
    osc.connect(env);
    env.connect(this.musicGain);
    osc.start(startTime);
    osc.stop(startTime + 0.95);
  }

  _brushTick(startTime) {
    if (!this.ctx || !this.musicGain) return;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.045);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    filter.Q.value = 1.5;
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.04, startTime);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.05);
    noise.connect(filter);
    filter.connect(env);
    env.connect(this.musicGain);
    noise.start(startTime);
  }

  stopMusic() {
    this.isPlayingMusic = false;
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  // ---- Sound Effects ----

  _tone(freq, endFreq, duration, type = 'sine', gain = 0.22, delay = 0) {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gain, now + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  _noiseBurst(duration, freq = 1400, q = 1.8, gain = 0.14) {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const size = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, size, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < size; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / size);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = q;
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(gain, now);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(filter);
    filter.connect(env);
    env.connect(this.sfxGain);
    src.start(now);
  }

  playClick() {
    this._tone(520, 640, 0.06, 'sine', 0.14);
  }

  playCupClink() {
    this._tone(980, 1180, 0.09, 'triangle', 0.16);
    this._tone(1480, 1460, 0.14, 'sine', 0.08, 0.02);
  }

  playIce() {
    this._tone(1750, 2100, 0.055, 'triangle', 0.11);
    this._tone(2150, 1800, 0.06, 'triangle', 0.09, 0.055);
    this._tone(1520, 1900, 0.05, 'sine', 0.08, 0.11);
  }

  playScoop() {
    this._noiseBurst(0.11, 2200, 1.2, 0.11);
    this._tone(360, 520, 0.08, 'sine', 0.12);
  }

  playWhisk() {
    this._noiseBurst(0.09, 2600 + Math.random() * 600, 2.2, 0.09);
    this._tone(420 + Math.random() * 140, 500 + Math.random() * 120, 0.05, 'sine', 0.04);
  }

  playWhiskComplete() {
    this._tone(523.25, 523.25, 0.18, 'triangle', 0.16, 0);
    this._tone(659.25, 659.25, 0.2, 'triangle', 0.16, 0.08);
    this._tone(783.99, 783.99, 0.28, 'sine', 0.18, 0.16);
  }

  playPour() {
    this._noiseBurst(0.24, 920, 1.4, 0.12);
    this._tone(300, 460, 0.22, 'sine', 0.09);
  }

  playPump() {
    this._tone(440, 290, 0.09, 'sine', 0.15);
    this._tone(620, 740, 0.06, 'triangle', 0.09, 0.05);
  }

  playTopping() {
    this._tone(480, 690, 0.11, 'sine', 0.14);
    this._tone(880, 1020, 0.12, 'triangle', 0.09, 0.06);
  }

  playTrash() {
    this._tone(300, 160, 0.14, 'triangle', 0.13);
  }

  playCustomerEnter() {
    this._tone(660, 880, 0.12, 'sine', 0.1);
    this._tone(880, 1100, 0.16, 'sine', 0.08, 0.09);
  }

  playHappy() {
    this._tone(523.25, 523.25, 0.14, 'triangle', 0.18, 0);
    this._tone(659.25, 659.25, 0.14, 'triangle', 0.18, 0.09);
    this._tone(783.99, 783.99, 0.16, 'triangle', 0.18, 0.18);
    this._tone(1046.5, 1046.5, 0.34, 'sine', 0.2, 0.26);
  }

  playNeutral() {
    this._tone(440, 440, 0.14, 'triangle', 0.14, 0);
    this._tone(493.88, 493.88, 0.22, 'sine', 0.14, 0.12);
  }

  playUpset() {
    this._tone(349.23, 311.13, 0.18, 'triangle', 0.14, 0);
    this._tone(277.18, 220.0, 0.28, 'sine', 0.14, 0.15);
  }

  playCoin() {
    this._tone(1318.5, 1318.5, 0.08, 'sine', 0.14, 0);
    this._tone(1567.98, 1567.98, 0.18, 'sine', 0.14, 0.06);
  }

  playDiscovery() {
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5];
    notes.forEach((n, i) => {
      this._tone(n, n, 0.28, i % 2 === 0 ? 'triangle' : 'sine', 0.17, i * 0.075);
    });
  }

  playPurchase() {
    this._tone(587.33, 587.33, 0.11, 'triangle', 0.17, 0);
    this._tone(880, 880, 0.24, 'sine', 0.19, 0.08);
  }

  playDayClose() {
    this._tone(783.99, 783.99, 0.45, 'sine', 0.2, 0);
    this._tone(659.25, 659.25, 0.55, 'sine', 0.16, 0.2);
    this._tone(523.25, 523.25, 0.85, 'triangle', 0.14, 0.42);
  }

  playWarningTick() {
    this._tone(880, 740, 0.06, 'sine', 0.08);
  }
}

export const sound = new SoundEngine();
