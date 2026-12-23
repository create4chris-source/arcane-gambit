import type { PieceSymbol } from 'chess.js';
import type { MoveClassification } from '../chess/types';
import { buzz } from './haptics';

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

  /** Fortress Shift: double heavy stone-grinding + interlocking lock-click */
  playCastle() {
    const ctx = this.getContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const triggerStoneGrind = (startOffset: number, baseFreq: number, thudFreq: number) => {
      const t = now + startOffset;
      // Heavy granite grind (bandpass noise)
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(baseFreq, t);
      bp.frequency.exponentialRampToValueAtTime(baseFreq * 0.48, t + 0.16);
      bp.Q.value = 1.9;

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.001, t);
      nGain.gain.linearRampToValueAtTime(0.18, t + 0.025);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.17);

      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(t);
      noise.stop(t + 0.19);

      // Deep stone slab thud
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(thudFreq, t + 0.06);
      osc.frequency.exponentialRampToValueAtTime(38, t + 0.21);

      const oGain = ctx.createGain();
      oGain.gain.setValueAtTime(0.001, t + 0.06);
      oGain.gain.linearRampToValueAtTime(0.28, t + 0.075);
      oGain.gain.exponentialRampToValueAtTime(0.001, t + 0.23);

      osc.connect(oGain);
      oGain.connect(ctx.destination);
      osc.start(t + 0.06);
      osc.stop(t + 0.24);
    };

    // 1. King firm stone glide & 2. Rook vault slam
    triggerStoneGrind(0.0, 410, 122);
    triggerStoneGrind(0.165, 480, 148);

    // 3. Interlocking fortress bolt lock-click (two crisp metallic latches)
    [0.31, 0.365].forEach((offset, idx) => {
      const t = now + offset;
      const clickOsc = ctx.createOscillator();
      clickOsc.type = 'square';
      clickOsc.frequency.setValueAtTime(idx === 0 ? 1680 : 2120, t);
      clickOsc.frequency.exponentialRampToValueAtTime(idx === 0 ? 640 : 880, t + 0.045);

      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(idx === 0 ? 1750 : 2300, t);
      hp.Q.value = 3.2;

      const cGain = ctx.createGain();
      cGain.gain.setValueAtTime(0.001, t);
      cGain.gain.linearRampToValueAtTime(0.14, t + 0.004);
      cGain.gain.exponentialRampToValueAtTime(0.0008, t + 0.06);

      clickOsc.connect(hp);
      hp.connect(cGain);
      cGain.connect(ctx.destination);
      clickOsc.start(t);
      clickOsc.stop(t + 0.07);
    });
  }

  /** Ascension: ascending angelic harp/chime arpeggio for Pawn Promotion */
  playPromotion() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Warm radiant shimmer pad underneath
    const padNotes = [261.63, 392.0, 523.25]; // C4, G4, C5
    padNotes.forEach((freq) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.045, now + 0.14);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.95);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.98);
    });

    // Ascending celestial harp / chime arpeggio (C5 -> E5 -> G5 -> B5 -> D6 -> G6 -> C7)
    const harpNotes = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98, 2093.0];
    harpNotes.forEach((freq, idx) => {
      const t = now + idx * 0.058;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      const chime = ctx.createOscillator();
      chime.type = 'triangle';
      chime.frequency.setValueAtTime(freq * 2, t);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.105, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.72);

      const cg = ctx.createGain();
      cg.gain.setValueAtTime(0.001, t);
      cg.gain.linearRampToValueAtTime(0.032, t + 0.01);
      cg.gain.exponentialRampToValueAtTime(0.0005, t + 0.36);

      osc.connect(g);
      chime.connect(cg);
      g.connect(ctx.destination);
      cg.connect(ctx.destination);
      osc.start(t);
      chime.start(t);
      osc.stop(t + 0.75);
      chime.stop(t + 0.38);
    });
  }

  /** Phantom Strike: sharp wind-whoosh + crystalline glass chime for En Passant */
  playEnPassant() {
    const ctx = this.getContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    // 1. Sharp wind-whoosh slash (swept bandpass noise)
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(380, now);
    bp.frequency.exponentialRampToValueAtTime(2450, now + 0.09);
    bp.frequency.exponentialRampToValueAtTime(520, now + 0.27);
    bp.Q.value = 3.0;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.24, now + 0.055);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.29);

    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.31);

    // 2. Crisp crystalline glass chime as the adjacent enemy pawn vanishes in mist
    const glassFreqs = [1567.98, 2349.32, 3135.96];
    glassFreqs.forEach((freq, idx) => {
      const t = now + 0.065 + idx * 0.028;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.985, t + 0.52);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.085 / (idx * 0.45 + 1), t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0006, t + 0.54);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.56);
    });
  }

  /** Twilight Mist: gentle neutral suspended chord for Stalemate & Draw */
  playDraw() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Neutral Dsus2/open fifth twilight chord (D4, A4, E5, A5) — peaceful & distinct from defeat
    const notes = [293.66, 440.0, 659.25, 880.0];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.045;
      const osc = ctx.createOscillator();
      osc.type = idx < 2 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1200, t);
      lp.frequency.exponentialRampToValueAtTime(520, t + 1.45);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(idx < 2 ? 0.068 : 0.045, t + 0.22);
      g.gain.exponentialRampToValueAtTime(0.0007, t + 1.5);

      osc.connect(lp);
      lp.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.55);
    });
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
    buzz('wrong');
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

  /** Layered Checkmate Finisher: deep sub-bass drop + resonant metallic bell gong + triumphant low brass chord swell */
  playCheckmate() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Deep Sub-Bass Drop (88Hz -> 28Hz)
    const subOsc = ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(88, now);
    subOsc.frequency.exponentialRampToValueAtTime(28, now + 0.92);
    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.36, now + 0.025);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
    subOsc.connect(subGain);
    subGain.connect(ctx.destination);
    subOsc.start(now);
    subOsc.stop(now + 1.2);

    // 2. Resonant Metallic Bell Gong (inharmonic bronze partials + strike shimmer)
    const gongPartials: [number, number, number][] = [
      [146.83, 0.14, 1.55],
      [293.66, 0.095, 1.35],
      [415.3, 0.065, 1.1], // metallic bronze overtone
      [587.33, 0.055, 1.25],
      [818.0, 0.035, 0.85],
      [1174.66, 0.025, 0.65],
    ];
    gongPartials.forEach(([freq, peak, dur], idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + 0.01);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.992, now + dur);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now + 0.01);
      g.gain.linearRampToValueAtTime(peak, now + 0.026);
      g.gain.exponentialRampToValueAtTime(0.0007, now + dur);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + 0.01);
      osc.stop(now + dur + 0.05);
    });

    // 3. Triumphant Low Brass Chord Swell (D2, A2, D3, F#3, A3, D4)
    const brassStart = now + 0.16;
    const brassDur = 1.48;
    const brassFreqs = [73.42, 110.0, 146.83, 185.0, 220.0, 293.66];
    brassFreqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq * (idx % 2 === 0 ? 0.998 : 1.002), brassStart);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(260, brassStart);
      lp.frequency.linearRampToValueAtTime(1650, brassStart + 0.62);
      lp.frequency.exponentialRampToValueAtTime(640, brassStart + brassDur);
      lp.Q.value = 1.1;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, brassStart);
      g.gain.linearRampToValueAtTime(0.058, brassStart + 0.45);
      g.gain.setValueAtTime(0.052, brassStart + brassDur * 0.72);
      g.gain.exponentialRampToValueAtTime(0.0008, brassStart + brassDur);

      osc.connect(lp);
      lp.connect(g);
      g.connect(ctx.destination);
      osc.start(brassStart);
      osc.stop(brassStart + brassDur + 0.05);
    });
  }

  /** Convenience router for special move procedural audio */
  playMoveKind(
    kind:
      | 'checkmate'
      | 'draw'
      | 'promotion'
      | 'en_passant'
      | 'castle'
      | 'check'
      | 'capture'
      | 'slide',
    piece?: PieceSymbol,
  ) {
    buzz(kind === 'checkmate' ? 'mate' : kind === 'check' ? 'check' : kind === 'capture' || kind === 'en_passant' ? 'capture' : 'move');
    switch (kind) {
      case 'checkmate':
        this.playCheckmate();
        break;
      case 'draw':
        this.playDraw();
        break;
      case 'promotion':
        this.playPromotion();
        break;
      case 'en_passant':
        this.playEnPassant();
        break;
      case 'castle':
        this.playCastle();
        break;
      case 'check':
        this.playCheck();
        break;
      case 'capture':
        this.playCapture();
        break;
      default:
        this.playPieceMove(piece);
        break;
    }
  }

  /** One enveloped tone, optionally gliding to a second pitch. */
  private tone(
    ctx: AudioContext,
    type: OscillatorType,
    freq: number,
    start: number,
    length: number,
    peak: number,
    endFreq = freq,
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    osc.frequency.exponentialRampToValueAtTime(endFreq, start + length);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(peak, start + Math.min(0.03, length * 0.3));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + length + 0.02);
  }

  /** The normal slide plus a character sound that matches how each piece travels. */
  playPieceMove(piece?: PieceSymbol) {
    this.playSlide();
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    switch (piece) {
      case 'n': // clop on landing
        this.tone(ctx, 'triangle', 210, now + 0.4, 0.12, 0.16, 95);
        this.tone(ctx, 'triangle', 170, now + 0.47, 0.1, 0.1, 80);
        break;
      case 'b': // airy rising glide
        this.tone(ctx, 'sine', 520, now, 0.42, 0.045, 1040);
        break;
      case 'r': // low stone rumble and thud
        this.tone(ctx, 'sawtooth', 58, now, 0.42, 0.05, 44);
        this.tone(ctx, 'sine', 90, now + 0.44, 0.2, 0.24, 42);
        break;
      case 'q': // shimmering sweep
        [659.25, 830.61, 987.77, 1318.51].forEach((f, i) =>
          this.tone(ctx, 'sine', f, now + i * 0.07, 0.34, 0.04),
        );
        break;
      case 'k': // two solemn steps
        this.tone(ctx, 'sine', 130, now + 0.05, 0.16, 0.14, 98);
        this.tone(ctx, 'sine', 130, now + 0.32, 0.18, 0.14, 98);
        break;
    }
  }

  /** A distinct cue for each move grade, so the verdict can be heard as well as seen. */
  playGrade(grade: MoveClassification) {
    // Leave room for the piece to land first
    if (grade === 'brilliant' || grade === 'blunder') {
      window.setTimeout(() => (grade === 'brilliant' ? this.playBrilliant() : this.playBlunder()), 380);
      return;
    }
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + 0.38;
    switch (grade) {
      case 'great':
        [523.25, 659.25, 987.77].forEach((f, i) => this.tone(ctx, 'triangle', f, now + i * 0.08, 0.4, 0.09));
        break;
      case 'best':
        [659.25, 880].forEach((f, i) => this.tone(ctx, 'sine', f, now + i * 0.08, 0.3, 0.08));
        break;
      case 'excellent':
        this.tone(ctx, 'sine', 783.99, now, 0.26, 0.06);
        break;
      case 'inaccuracy':
        this.tone(ctx, 'triangle', 392, now, 0.28, 0.06, 349.23);
        break;
      case 'mistake':
        this.tone(ctx, 'triangle', 349.23, now, 0.2, 0.09);
        this.tone(ctx, 'triangle', 277.18, now + 0.16, 0.32, 0.09);
        break;
    }
  }

  /** Sharp crystalline "spark-snap" Web Audio cue for Royal Fork / Double Attack */
  playTacticalFork() {
    const ctx = this.getContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    // 1. Crisp electric crackle snap (high-Q swept bandpass noise burst)
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(3600, now);
    bp.frequency.exponentialRampToValueAtTime(7400, now + 0.045);
    bp.Q.value = 3.2;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.22, now + 0.005);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.09);

    // 2. Twin crystalline spark partials (double-arc chime snap)
    const partials: [number, number][] = [
      [1760.0, 0.0],
      [2637.02, 0.024],
      [3520.0, 0.048],
    ];
    partials.forEach(([freq, offset], idx) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      osc.type = idx === 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.03, t + 0.035);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.98, t + 0.24);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.095 / (idx * 0.35 + 1), t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0007, t + 0.26);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.28);
    });
  }

  /** Tense bowed-string resonance for Absolute Pin & Skewer */
  playTacticalPin() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Bowed viola/cello tension dyad (G3 + subtle minor-2nd tension G#3 + G4 overtone)
    const voices: [number, OscillatorType, number][] = [
      [196.0, 'sawtooth', 0.055],
      [207.65, 'sawtooth', 0.032],
      [392.0, 'triangle', 0.042],
    ];
    voices.forEach(([freq, type, peak]) => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(freq * 0.996, now);
      osc.frequency.linearRampToValueAtTime(freq, now + 0.22);

      // Resonant wooden body formant filter
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(560, now);
      bp.frequency.linearRampToValueAtTime(920, now + 0.34);
      bp.frequency.exponentialRampToValueAtTime(480, now + 0.88);
      bp.Q.value = 3.1;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.14);
      g.gain.setValueAtTime(peak * 0.85, now + 0.44);
      g.gain.exponentialRampToValueAtTime(0.0007, now + 0.92);

      osc.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.95);
    });
  }

  /** Radiant flash pulse + sharp harmonic chime for Discovered Check */
  playTacticalDiscoveredCheck() {
    const ctx = this.getContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    // Quick uncovered-ray air flash
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(900, now);
    bp.frequency.exponentialRampToValueAtTime(4200, now + 0.12);
    bp.Q.value = 2.4;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.16, now + 0.02);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.2);

    // High crystalline reveal harmonic
    [880, 1318.51, 1760].forEach((freq, idx) => {
      const t = now + idx * 0.03;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.085 / (idx * 0.35 + 1), t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0007, t + 0.42);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.44);
    });
  }

  playTacticalMotif(
    type: 'royal_fork' | 'fork' | 'absolute_pin' | 'skewer' | 'discovered_check',
  ) {
    switch (type) {
      case 'royal_fork':
      case 'fork':
        this.playTacticalFork();
        break;
      case 'absolute_pin':
      case 'skewer':
        this.playTacticalPin();
        break;
      case 'discovered_check':
        this.playTacticalDiscoveredCheck();
        break;
    }
  }

  /**
   * Instant Premove: crisp high-speed whip swoosh + tight transient snap when a queued premove fires.
   */
  playPremoveSwoosh() {
    const ctx = this.getContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    // Rapid high-speed air whip bandpass sweep
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.setValueAtTime(2.6, now);
    bp.frequency.setValueAtTime(520, now);
    bp.frequency.exponentialRampToValueAtTime(3400, now + 0.055);
    bp.frequency.exponentialRampToValueAtTime(1100, now + 0.13);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.24, now + 0.025);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.135);

    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.15);

    // Crisp velocity pitch zip
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(1240, now + 0.055);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.11);

    const oGain = ctx.createGain();
    oGain.gain.setValueAtTime(0.001, now);
    oGain.gain.linearRampToValueAtTime(0.09, now + 0.015);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.115);

    osc.connect(oGain);
    oGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.125);
  }

  /**
   * Touch-Move Ironman: crisp golden-iron metallic latch click when a piece locks for the turn.
   */
  playTouchMoveLock(isBlockedTap = false) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const freqs = isBlockedTap ? [1320, 1760] : [1880, 2790];
    freqs.forEach((freq, idx) => {
      const t = now + idx * 0.022;
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.86, t + 0.065);

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(freq, t);
      bp.Q.value = 5.5;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(isBlockedTap ? 0.08 : 0.12, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.085);

      osc.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.095);
    });
  }

  /**
   * Wizard Voice Command: crisp arcane golden two-tone crystalline chime when a spoken move locks in.
   */
  playVoiceConfirm() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const notes: [number, number, number][] = [
      [880.0, 0.0, 0.11], // A5
      [1318.51, 0.055, 0.13], // E6 (bright fifth shimmer)
      [1760.0, 0.105, 0.07], // A6 harmonic sparkle
    ];
    notes.forEach(([freq, offset, peak], idx) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      osc.type = idx === 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(peak, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.28);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  /**
   * Wizard Voice Command: gentle warm amber double-ping when a spoken move is ambiguous or illegal.
   */
  playVoiceAmbiguous() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const freqs = [440, 392]; // A4 -> G4 inquisitive cadence
    freqs.forEach((freq, idx) => {
      const t = now + idx * 0.075;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.085, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.18);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.2);
    });
  }

  /** The wooden tick of a chess clock. The first warning is a double knock. */
  playTick(warning = false) {
    const ctx = this.getContext();
    if (!ctx) return;
    for (const at of warning ? [0, 0.13] : [0]) {
      const now = ctx.currentTime + at;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(warning ? 760 : 1180, now);
      osc.frequency.exponentialRampToValueAtTime(warning ? 420 : 700, now + 0.03);
      const g = ctx.createGain();
      g.gain.setValueAtTime(warning ? 0.16 : 0.09, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    }
  }

  /** The men are set down on the board, then the game is on. */
  playGameStart() {
    const ctx = this.getContext();
    if (!ctx) return;
    [0, 0.07, 0.15, 0.22, 0.34].forEach((at, i, all) => {
      const now = ctx.currentTime + at;
      const last = i === all.length - 1;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(last ? 120 : 170 + i * 14, now);
      osc.frequency.exponentialRampToValueAtTime(last ? 48 : 80, now + (last ? 0.16 : 0.06));
      const g = ctx.createGain();
      g.gain.setValueAtTime(last ? 0.26 : 0.09, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + (last ? 0.2 : 0.08));
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    });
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
