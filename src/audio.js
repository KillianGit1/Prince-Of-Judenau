// Retro-Arcade-Sound per Web Audio API (keine Audiodateien nötig).
// Später: echte Sounds in assets/audio/ ablegen und hier ersetzen.
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggle() {
    this.muted = !this.muted;
    if (!this.muted) this.unlock();
    return this.muted;
  }

  tone(f1, f2, dur, type = 'square', vol = 0.06, delay = 0) {
    const ctx = this.unlock();
    if (!ctx) return;
    try {
      const t0 = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f1, t0);
      if (f2 && f2 !== f1) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(25, f2), t0 + dur);
      }
      g.gain.setValueAtTime(vol, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.01);
    } catch (_) {}
  }

  noise(dur = 0.05, vol = 0.04, freq = 1600) {
    const ctx = this.unlock();
    if (!ctx) return;
    try {
      const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const filt = ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.setValueAtTime(freq, ctx.currentTime);

      const g = ctx.createGain();
      g.gain.setValueAtTime(vol, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);

      src.connect(filt);
      filt.connect(g);
      g.connect(ctx.destination);
      src.start();
    } catch (_) {}
  }

  step() {
    this.noise(0.035, 0.028, 1750 + Math.random() * 500);
  }

  jump() {
    this.tone(230, 560, 0.13, 'square', 0.06);
  }

  land() {
    this.tone(130, 50, 0.09, 'triangle', 0.06);
    this.noise(0.045, 0.03, 950);
  }

  slash() {
    this.noise(0.08, 0.075, 2600);
    this.tone(680, 200, 0.085, 'sawtooth', 0.055);
  }

  parry() {
    this.tone(1100, 1650, 0.09, 'triangle', 0.08);
    this.noise(0.05, 0.06, 3200);
  }

  hitEnemy(type) {
    if (type === 'mouse') {
      this.tone(940, 1450, 0.08, 'sine', 0.07);
    } else if (type === 'pigeon') {
      this.noise(0.1, 0.065, 1350);
      this.tone(360, 190, 0.09, 'triangle', 0.055);
    } else {
      this.tone(240, 85, 0.14, 'sawtooth', 0.075);
    }
  }

  hurt() {
    this.tone(200, 60, 0.24, 'sawtooth', 0.09);
    this.noise(0.12, 0.07, 620);
  }

  potion() {
    this.tone(523.25, 783.99, 0.11, 'square', 0.06);
    this.tone(783.99, 1046.5, 0.14, 'square', 0.06, 0.08);
  }

  levelClear() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this.tone(f, f * 1.01, 0.13, 'square', 0.065, idx * 0.08);
    });
  }

  victoryFanfare() {
    const notes = [
      { f: 523.25, d: 0.14, t: 0 },
      { f: 659.25, d: 0.14, t: 0.14 },
      { f: 783.99, d: 0.14, t: 0.28 },
      { f: 1046.5, d: 0.28, t: 0.42 },
      { f: 880.0, d: 0.14, t: 0.72 },
      { f: 1046.5, d: 0.45, t: 0.88 }
    ];
    notes.forEach((n) => this.tone(n.f, n.f, n.d, 'triangle', 0.085, n.t));
  }

  gameOver() {
    [392, 330, 262, 196].forEach((f, i) => this.tone(f, f * 0.97, 0.24, 'sawtooth', 0.07, i * 0.22));
  }

  heart() {
    this.tone(659.25, 988, 0.1, 'triangle', 0.07);
    this.tone(988, 1318, 0.14, 'triangle', 0.07, 0.09);
  }

  roar() {
    this.tone(120, 50, 0.55, 'sawtooth', 0.09);
    this.noise(0.4, 0.06, 450);
  }

  warning() {
    [880, 660, 880, 660, 880].forEach((f, i) => this.tone(f, f, 0.16, 'square', 0.07, i * 0.2));
  }

  honk() {
    this.tone(392, 392, 0.4, 'sawtooth', 0.07);
    this.tone(494, 494, 0.4, 'sawtooth', 0.06);
    this.noise(0.6, 0.05, 700);
  }

  crash() {
    this.noise(0.2, 0.08, 400);
    this.tone(140, 60, 0.16, 'square', 0.05);
  }

  clang() {
    this.tone(1500, 1100, 0.07, 'triangle', 0.08);
    this.noise(0.04, 0.05, 4200);
  }

  armorBreak() {
    this.tone(900, 300, 0.18, 'triangle', 0.08);
    this.noise(0.12, 0.07, 2500);
  }

  shot() {
    this.tone(1300, 260, 0.09, 'square', 0.06);
    this.noise(0.05, 0.06, 3200);
  }

  empty() {
    this.tone(180, 150, 0.05, 'square', 0.05);
  }

  cash() {
    this.tone(1175, 1175, 0.07, 'triangle', 0.08);
    this.tone(1568, 1568, 0.16, 'triangle', 0.08, 0.07);
  }
}
