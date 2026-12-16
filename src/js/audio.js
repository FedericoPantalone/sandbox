/**
 * @file audio.js
 * @desc Sonidos sintéticos (Web Audio API)
 * @project Sandbox — taller de inventos
 * @author Federico Pantalone
 * @license MIT
 */

/** Motor de audio: genera efectos con osciladores y ruido filtrado. */
  /* ==================================================================== */
/**
 * @typedef {Object} Sound
 * @property {AudioContext|null} ctx - Contexto de audio.
 * @property {boolean} muted - Si el audio está silenciado.
 */

/** @type {Sound} */
  const Sound = {
    ctx: null,
    muted: false,
    init() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    },
    tone(freq, dur, type, vol, slide) {
      if (this.muted || !this.ctx) return;
      const t = this.ctx.currentTime;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + dur);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol || 0.08, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(this.ctx.destination);
      o.start(t); o.stop(t + dur + 0.02);
    },
    noise(dur, vol, freq) {
      if (this.muted || !this.ctx) return;
      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * dur);
      const buf = this.ctx.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const f = this.ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = freq || 1200;
      const g = this.ctx.createGain(); g.gain.value = vol || 0.25;
      src.connect(f).connect(g).connect(this.ctx.destination);
      src.start();
    },
    click() { this.tone(660, 0.05, 'square', 0.04); },
    place() { this.tone(320, 0.09, 'triangle', 0.08, 520); },
    toggle() { this.tone(880, 0.06, 'square', 0.05); },
    clank(v) { this.tone(140 + Math.random() * 80, 0.08, 'triangle', 0.03 + (v || 0.2) * 0.05, 90); },
    pop() { this.tone(700, 0.09, 'sine', 0.12, 180); this.noise(0.08, 0.12, 2400); },
    boom() { this.noise(0.7, 0.5, 420); this.tone(70, 0.5, 'sine', 0.2, 35); },
    win() {
      [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.24, 'triangle', 0.1), i * 110));
    },
    fail() { this.tone(220, 0.3, 'sawtooth', 0.05, 110); }
  };

export { Sound };
