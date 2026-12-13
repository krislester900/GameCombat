/** Petits SFX synthétisés : zéro fichier audio, zéro téléchargement. */
export class Sfx {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  muted = false;
  /** 0 = calme (menus), 1 = combat, 2 = finish (vie basse / fin de timer) */
  intensity = 0;
  private track: HTMLAudioElement | null = null;
  private trackUrl = '';
  private synthFallback = false;

  ensure(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const Ctor: typeof AudioContext =
      window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    this.ctx = new Ctor();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.32;
    this.master.connect(this.ctx.destination);

    const len = Math.floor(this.ctx.sampleRate * 0.7);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    this.noiseBuf = buf;
  }

  private noise(dur: number, freq: number, gain: number, q = 1.2, sweepTo?: number): void {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master || !this.noiseBuf) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = freq;
    bp.Q.value = q;
    if (sweepTo) bp.frequency.exponentialRampToValueAtTime(sweepTo, ctx.currentTime + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    src.connect(bp).connect(g).connect(master);
    src.start();
    src.stop(ctx.currentTime + dur + 0.02);
  }

  private tone(
    type: OscillatorType,
    f0: number,
    f1: number,
    dur: number,
    gain: number,
    delay = 0,
  ): void {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  hit(power = 8): void {
    if (this.muted) return;
    this.ensure();
    const p = Math.min(1.4, power / 10);
    this.noise(0.085 + p * 0.05, 2400 - p * 900, 0.5 * (0.6 + p), 0.9, 700);
    this.tone('sine', 180 + p * 40, 46, 0.13 + p * 0.05, 0.45);
    if (p > 1.05) this.tone('square', 90, 40, 0.22, 0.11);
  }

  block(): void {
    if (this.muted) return;
    this.ensure();
    this.noise(0.06, 5200, 0.28, 2.4);
    this.tone('triangle', 900, 380, 0.07, 0.12);
  }

  whoosh(): void {
    if (this.muted) return;
    this.ensure();
    this.noise(0.12, 900, 0.16, 0.8, 2600);
  }

  dash(): void {
    if (this.muted) return;
    this.ensure();
    this.noise(0.16, 1600, 0.18, 0.7, 380);
  }

  land(): void {
    if (this.muted) return;
    this.ensure();
    this.noise(0.08, 320, 0.22, 0.6);
  }

  blast(): void {
    if (this.muted) return;
    this.ensure();
    this.tone('sawtooth', 640, 120, 0.35, 0.16);
    this.noise(0.3, 2000, 0.22, 0.7, 400);
  }

  ko(): void {
    if (this.muted) return;
    this.ensure();
    this.tone('sawtooth', 240, 40, 0.9, 0.24);
    this.tone('square', 120, 32, 0.8, 0.12, 0.05);
    this.noise(0.5, 900, 0.18, 0.5, 120);
  }

  setMuted(m: boolean): void {
    this.muted = m;
    if (this.track) this.track.muted = m;
  }

  /** Musique réelle bouclée (fichier CC0) ; repli sur la chiptune synthétisée si échec. */
  startTrack(url: string): void {
    this.ensure();
    if (this.track && this.trackUrl === url) {
      if (!this.muted) void this.track.play().catch(() => undefined);
      return;
    }
    try {
      const a = new Audio(url);
      a.loop = true;
      a.volume = 0.38;
      a.muted = this.muted;
      this.track = a;
      this.trackUrl = url;
      void a.play().catch(() => {
        if (!this.synthFallback) {
          this.synthFallback = true;
          this.startMusic();
        }
      });
    } catch {
      this.startMusic();
    }
  }

  counter(): void {
    if (this.muted) return;
    this.ensure();
    this.tone('square', 1320, 660, 0.14, 0.13);
    this.noise(0.08, 6000, 0.16, 2.2);
  }

  swing(): void {
    if (this.muted) return;
    this.ensure();
    this.noise(0.1, 700, 0.15, 0.9, 2600);
  }

  charge(): void {
    if (this.muted) return;
    this.ensure();
    this.tone('square', 240, 980, 0.22, 0.09);
    this.tone('triangle', 480, 1460, 0.18, 0.07, 0.06);
  }

  ui(): void {
    if (this.muted) return;
    this.ensure();
    this.tone('triangle', 660, 880, 0.08, 0.12);
  }

  /* --- musique procédurale (chiptune, boucle 4 mesures) --- */
  private musicTimer: ReturnType<typeof setInterval> | null = null;
  private nextStepTime = 0;
  private step = 0;

  startMusic(): void {
    this.ensure();
    if (!this.ctx || this.musicTimer !== null) return;
    this.nextStepTime = this.ctx.currentTime + 0.06;
    this.step = 0;
    this.musicTimer = setInterval(() => this.scheduleMusic(), 27);
  }

  private scheduleMusic(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const spb = 60 / 138 / 4; // double-croche à 138 BPM
    while (this.nextStepTime < ctx.currentTime + 0.16) {
      if (!this.muted) this.playStep(this.step, this.nextStepTime);
      this.nextStepTime += spb;
      this.step = (this.step + 1) % 64;
    }
  }

  private playStep(step: number, t: number): void {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;
    const roots = [55, 43.65, 65.41, 49]; // La1, Fa1, Do2, Sol1
    const root = roots[Math.floor(step / 16) % 4];
    const s16 = step % 16;
    const env = (type: OscillatorType, f0: number, f1: number, dur: number, vol: number) => {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(master);
      o.start(t);
      o.stop(t + dur + 0.02);
    };
    if (s16 % 4 === 0) env('sine', 150, 42, 0.16, 0.5); // kick
    if ([0, 3, 6, 8, 11, 14].includes(s16)) env('triangle', root, root, 0.14, 0.3); // basse
    const semis = [0, 3, 7, 12, 15, 12, 7, 3];
    const f = root * 4 * Math.pow(2, semis[s16 % 8] / 12);
    env('square', f, f, 0.09, 0.05); // arpège
    if (this.intensity >= 2) env('square', f * 2, f * 2, 0.07, 0.035);
    if (this.intensity >= 1 && s16 % 4 === 0) env('sine', 300, 90, 0.1, 0.1);
    if (s16 % 4 === 2 && this.noiseBuf) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 6500;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.11, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
      src.connect(hp).connect(g).connect(master);
      src.start(t);
      src.stop(t + 0.07);
    }
  }
}
