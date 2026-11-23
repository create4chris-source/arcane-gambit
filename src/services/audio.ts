/**
 * 100% Procedural Web Audio API Sound Engine (Zero external MP3s, 100% offline).
 * Synthesizes carved stone piece slides, heavy thuds, crystalline capture shatters,
 * mystical chimes for Brilliant (!!), warning bass pulses for Blunder (??), and horn fanfare for Checkmate.
 */
class ArcaneAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.noiseBuffer && this.ctx) {
      const length = this.ctx.sampleRate * 0.6;
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }
    return this.ctx;
  }

  /** Stone piece sliding across slate + firm marble thud */
  playSlide() {
    const ctx = this.getContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const pitchJitter = 0.94 + Math.random() * 0.12;

    // 1. Stone friction scrape (bandpass noise)
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(620 * pitchJitter, now);
    filter.frequency.exponentialRampToValueAtTime(340 * pitchJitter, now + 0.11);
    filter.Q.value = 2.6;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.11, now + 0.02);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.14);

    // 2. Heavy marble set-down thud
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(145 * pitchJitter, now + 0.05);
    osc.frequency.exponentialRampToValueAtTime(54 * pitchJitter, now + 0.16);

    const oGain = ctx.createGain();
    oGain.gain.setValueAtTime(0.001, now + 0.05);
    oGain.gain.linearRampToValueAtTime(0.24, now + 0.062);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(oGain);
    oGain.connect(ctx.destination);
    osc.start(now + 0.05);
    osc.stop(now + 0.2);
  }

  /** Heavy impact thud + crystalline stone capture shatter */
  playCapture() {
    const ctx = this.getContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    // Heavy low impact
    const bass = ctx.createOscillator();
    bass.type = 'sine';
    bass.frequency.setValueAtTime(130, now);
    bass.frequency.exponentialRampToValueAtTime(36, now + 0.22);
    const bGain = ctx.createGain();
    bGain.gain.setValueAtTime(0.32, now);
    bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    bass.connect(bGain);
    bGain.connect(ctx.destination);
    bass.start(now);
    bass.stop(now + 0.25);

    // Crunch noise burst
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1400;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.22, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    noise.connect(hp);
    hp.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.28);

    // Crystalline shatter shards
    const shardFreqs = [1380, 1890, 2410, 3120, 2080];
    shardFreqs.forEach((freq, idx) => {
      const t = now + idx * 0.022 + Math.random() * 0.015;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * (0.95 + Math.random() * 0.1), t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.72, t + 0.14);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.075, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.15);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.16);
    });
  }

  /** Double slide & lock for castling */
  playCastle() {
    this.playSlide();
    setTimeout(() => this.playSlide(), 145);
  }

  /** Tense metallic ring for Check */
  playCheck() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs = [440, 622.25, 880]; // A4, D#5 tritone tension, A5
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.11 / (i + 1), now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.45);
    });
  }

  /** Mystical shimmering celesta/harp chime for Brilliant (!!) */
  playBrilliant() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // D major 9 shimmering arpeggio
    const notes = [587.33, 739.99, 880.0, 1108.73, 1318.51, 1760.0];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.055;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      const harmonic = ctx.createOscillator();
      harmonic.type = 'triangle';
      harmonic.frequency.setValueAtTime(freq * 2, t);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.7);

      const hg = ctx.createGain();
      hg.gain.setValueAtTime(0.03, t);
      hg.gain.exponentialRampToValueAtTime(0.0005, t + 0.35);

      osc.connect(g);
      harmonic.connect(hg);
      g.connect(ctx.destination);
      hg.connect(ctx.destination);
      osc.start(t);
      harmonic.start(t);
      osc.stop(t + 0.72);
      harmonic.stop(t + 0.38);
    });
  }

  /** Deep ominous warning bass pulse for Blunder (??) */
  playBlunder() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs = [92.5, 98.0]; // F#2 + G2 dark minor-second rumble
    freqs.forEach((f) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.74, now + 0.42);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(280, now);
      lp.frequency.exponentialRampToValueAtTime(95, now + 0.42);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.14, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

      osc.connect(lp);
      lp.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.48);
    });
  }

  /** Regal cathedral brass horn fanfare for Checkmate */
  playCheckmate() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const chordEvents = [
      { time: 0.0, freqs: [146.83, 220.0, 293.66], dur: 0.35 }, // D power
      { time: 0.32, freqs: [174.61, 261.63, 349.23], dur: 0.35 }, // F
      { time: 0.64, freqs: [146.83, 220.0, 293.66, 369.99, 440.0], dur: 1.25 }, // D major grand resolve
    ];

    for (const ev of chordEvents) {
      const start = now + ev.time;
      for (const freq of ev.freqs) {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, start);

        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(420, start);
        lp.frequency.linearRampToValueAtTime(1650, start + 0.14);
        lp.frequency.exponentialRampToValueAtTime(680, start + ev.dur);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, start);
        g.gain.linearRampToValueAtTime(0.065, start + 0.08);
        g.gain.setValueAtTime(0.055, start + ev.dur * 0.65);
        g.gain.exponentialRampToValueAtTime(0.0008, start + ev.dur);

        osc.connect(lp);
        lp.connect(g);
        g.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + ev.dur + 0.05);
      }
    }
  }

  playUiClick() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.04);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.05, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }
}

export const audioEngine = new ArcaneAudioEngine();
