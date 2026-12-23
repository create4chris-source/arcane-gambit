import React, { useEffect, useRef, useState } from 'react';
import { CHECKMATE_CINEMATIC_MS, CHECKMATE_IMPACT_MS } from '../chess/specialMoves';

interface CheckmateCinematicProps {
  /** Changes for every new checkmate; null when the position is not mate. */
  mateKey: string | null;
  tone: 'win' | 'loss';
  onSkip?: () => void;
}

/** The tap that plays the mate also lands here, and the finale should be seen. Only a later tap skips the rest. */
const SKIP_AFTER_MS = 2800;

const LETTERS = [...'CHECKMATE'];
const COLORS = {
  win: ['#F6D365', '#FFF3C4', '#D4AF37', '#8CB0FF', '#FFFFFF'],
  loss: ['#7A2320', '#CA3431', '#2D4A90', '#96A6D1', '#1A2B5C'],
};

interface Fleck {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  spin: number;
  angle: number;
  color: string;
  life: number;
}

/** Gold confetti and sparks for a win, falling ash and embers for a loss. */
function runFlecks(canvas: HTMLCanvasElement, tone: 'win' | 'loss'): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const { clientWidth: w, clientHeight: h } = canvas;
  canvas.width = w * ratio;
  canvas.height = h * ratio;
  ctx.scale(ratio, ratio);

  const colors = COLORS[tone];
  const flecks: Fleck[] = [];
  const add = (x: number, y: number, vx: number, vy: number, life: number) =>
    flecks.push({
      x, y, vx, vy, life,
      size: 3 + Math.random() * (tone === 'win' ? 6 : 4),
      spin: (Math.random() - 0.5) * 12,
      angle: Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
    });
  const burst = (x: number, count: number) => {
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.5;
      const speed = h * (0.7 + Math.random() * 0.9);
      add(x, h * 1.02, Math.cos(angle) * speed * 0.6, Math.sin(angle) * speed, 2.6 + Math.random());
    }
  };

  let frame = 0;
  let last = performance.now();
  const began = last;
  let rounds = 0;
  const step = (now: number) => {
    const dt = Math.min(0.04, (now - last) / 1000);
    last = now;
    const age = now - began;
    if (tone === 'win') {
      // Two cannons from the lower corners, then a second volley
      if ((rounds === 0 && age >= 0) || (rounds === 1 && age > 1100)) {
        rounds++;
        burst(w * 0.06, 46);
        burst(w * 0.94, 46);
      }
    } else if (age < 3000 && Math.random() < 0.75) {
      add(Math.random() * w, -10, (Math.random() - 0.5) * 34, 40 + Math.random() * 70, 4);
    }
    ctx.clearRect(0, 0, w, h);
    for (let i = flecks.length - 1; i >= 0; i--) {
      const f = flecks[i];
      f.life -= dt;
      if (f.life <= 0 || f.y > h + 20) {
        flecks.splice(i, 1);
        continue;
      }
      if (tone === 'win') {
        f.vy += h * 0.95 * dt;
        f.vx *= 1 - 0.9 * dt;
        f.vy *= 1 - 0.9 * dt;
      } else {
        f.vx += Math.sin(now / 500 + f.angle) * 20 * dt;
      }
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.angle += f.spin * dt;
      ctx.globalAlpha = Math.min(1, f.life);
      ctx.fillStyle = f.color;
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.angle);
      ctx.scale(1, tone === 'win' ? Math.abs(Math.cos(f.angle * 1.4)) + 0.15 : 1);
      ctx.fillRect(-f.size / 2, -f.size / 3, f.size, f.size * 0.66);
      ctx.restore();
    }
    if (flecks.length > 0 || age < 3000) frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
}

/**
 * What plays on the board itself: a heartbeat, the strike and the confetti. Nothing dark lies over the pieces.
 * Tapping skips to the result.
 */
export const CheckmateCinematic: React.FC<CheckmateCinematicProps> = ({ mateKey, tone, onSkip }) => {
  const [playing, setPlaying] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const startedAt = useRef(0);

  useEffect(() => {
    startedAt.current = performance.now();
    setPlaying(Boolean(mateKey));
    if (!mateKey) return;
    const timer = window.setTimeout(() => setPlaying(false), CHECKMATE_CINEMATIC_MS + 500);
    return () => window.clearTimeout(timer);
  }, [mateKey]);

  useEffect(() => {
    if (!playing || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let stop = () => {};
    const timer = window.setTimeout(() => {
      if (canvasRef.current) stop = runFlecks(canvasRef.current, tone);
    }, CHECKMATE_IMPACT_MS + 700);
    return () => {
      window.clearTimeout(timer);
      stop();
    };
  }, [playing, tone]);

  if (!playing) return null;
  return (
    <div
      data-testid="checkmate-cinematic"
      data-tone={tone}
      className="mate-cinematic absolute inset-0 z-40 overflow-hidden cursor-pointer"
      onClick={() => {
        if (performance.now() - startedAt.current < SKIP_AFTER_MS) return;
        setPlaying(false);
        onSkip?.();
      }}
    >
      <span className="mate-heartbeat absolute inset-0" />
      <span className="mate-flash absolute inset-0" />
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 w-full h-full" />
    </div>
  );
};

/** The word itself, hammered in letter by letter in the strip above the board. */
export const CheckmateNotice: React.FC<{
  tone: 'win' | 'loss';
  /** The mating move, such as Qh7# */
  move: string;
  headline: string;
}> = ({ tone, move, headline }) => (
  <div className="notice mate-notice" data-tone={tone} data-testid="checkmate-notice" role="status" aria-label={`Checkmate. ${headline}`}>
    <div className="flex flex-col items-center" aria-hidden="true">
      <span className="mate-word font-display font-bold leading-none flex">
        {LETTERS.map((letter, i) => (
          <span key={i} className="mate-letter" style={{ '--i': i } as React.CSSProperties}>
            {letter}
          </span>
        ))}
      </span>
      <span className="mate-sub text-[16px] leading-tight text-ivory">
        {move && <b className="tabular-nums">{move}</b>}
        <span>{headline}</span>
      </span>
    </div>
  </div>
);
