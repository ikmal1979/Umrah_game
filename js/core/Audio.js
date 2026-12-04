// Tiny synthesized sound effects (WebAudio) — no audio files to download.
export class Sfx {
  constructor() { this.enabled = true; this.ctx = null; }
  _ctx() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }
  tone(freq, dur = 0.12, type = 'sine', vol = 0.15, delay = 0) {
    if (!this.enabled) return;
    const ctx = this._ctx(); if (!ctx) return;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  click() { this.tone(660, 0.05, 'triangle', 0.08); }
  correct() { this.tone(660, 0.1, 'triangle'); this.tone(990, 0.18, 'triangle', 0.15, 0.09); }
  wrong() { this.tone(220, 0.22, 'sawtooth', 0.07); }
  xp() { this.tone(880, 0.08, 'sine', 0.1); this.tone(1320, 0.12, 'sine', 0.08, 0.06); }
  badge() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.12, i * 0.1)); }
  lap() { this.tone(784, 0.12, 'sine', 0.12); this.tone(1175, 0.2, 'sine', 0.1, 0.1); }
  open() { this.tone(520, 0.08, 'sine', 0.08); }
}
