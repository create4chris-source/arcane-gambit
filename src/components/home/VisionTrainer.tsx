import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { Color } from 'chess.js';
import { audioEngine } from '../../services/audio';
import { getBoardTheme } from '../../services/themes';
import type { HomeProps } from './types';
import { Choice, Page, PlayButton, Section } from './ui';

const SECONDS = 30;
const FILES = 'abcdefgh';
type Drill = 'find' | 'colour';

const isLight = (square: string) => (FILES.indexOf(square[0]) + Number(square[1])) % 2 === 0;
function nextSquare(after: string): string {
  let square = after;
  while (square === after) square = FILES[Math.floor(Math.random() * 8)] + (1 + Math.floor(Math.random() * 8));
  return square;
}

/** Thirty seconds to learn the names of the squares without looking at the edge of the board. */
export const VisionTrainer: React.FC<HomeProps> = ({ profile, onVisionScore }) => {
  const [drill, setDrill] = useState<Drill>('find');
  const [side, setSide] = useState<Color>('w');
  const [target, setTarget] = useState('e4');
  const [score, setScore] = useState(0);
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [left, setLeft] = useState(SECONDS);
  const [flash, setFlash] = useState<{ square: string; good: boolean; id: number } | null>(null);
  const [lastRun, setLastRun] = useState<number | null>(null);
  const scoreRef = useRef(0);
  scoreRef.current = score;
  const running = endsAt !== null;
  const look = getBoardTheme(profile.preferences.theme, profile.preferences.boardColor);

  const start = () => {
    audioEngine.playUiClick();
    setScore(0);
    setLastRun(null);
    setFlash(null);
    setTarget(nextSquare(target));
    setLeft(SECONDS);
    setEndsAt(Date.now() + SECONDS * 1000);
  };

  const saveRef = useRef(onVisionScore);
  saveRef.current = onVisionScore;
  const drillRef = useRef(drill);
  drillRef.current = drill;
  useEffect(() => {
    if (endsAt === null) return;
    const timer = window.setInterval(() => {
      const remaining = Math.ceil((endsAt - Date.now()) / 1000);
      setLeft(Math.max(0, remaining));
      if (remaining > 0) return;
      setEndsAt(null);
      setLastRun(scoreRef.current);
      if (drillRef.current === 'find') saveRef.current(scoreRef.current);
    }, 200);
    return () => window.clearInterval(timer);
  }, [endsAt]);

  const answer = useCallback(
    (good: boolean, square: string) => {
      setFlash((prev) => ({ square, good, id: (prev?.id ?? 0) + 1 }));
      if (!good) {
        audioEngine.playVoiceAmbiguous();
        return;
      }
      audioEngine.playMoveKind('slide');
      setScore((s) => s + 1);
      setTarget((t) => nextSquare(t));
    },
    [],
  );

  const ranks = side === 'w' ? [8, 7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7, 8];
  const files = side === 'w' ? [...FILES] : [...FILES].reverse();

  return (
    <Page
      action={
        running && drill === 'colour' ? (
          <div className="grid grid-cols-2">
            {[true, false].map((light) => (
              <button
                key={String(light)}
                type="button"
                onClick={() => answer(isLight(target) === light, target)}
                className={`min-h-[72px] text-[20px] font-bold cursor-pointer -outline-offset-2 active:opacity-85 ${
                  light ? 'bg-sand text-void' : 'bg-slate text-ivory'
                }`}
              >
                {light ? 'Light' : 'Dark'}
              </button>
            ))}
          </div>
        ) : (
          <PlayButton onClick={start} disabled={running} testId="start-vision">
            {running ? 'Tap the square' : lastRun === null ? 'Start 30 seconds' : 'Go again'}
          </PlayButton>
        )
      }
    >
      {!running && <Section
        title="Know the board by heart"
        note={
          drill === 'find'
            ? 'Tap the square that is named. It makes reading moves and spotting ideas much quicker.'
            : 'Say whether the named square is light or dark without looking for it.'
        }
        aside={`Best ${profile.visionBest}`}
      >
        <div className="bleed [--gutter:0rem] grid sm:grid-cols-2 gap-px">
          <Choice
            label="Exercise"
            value={drill}
            options={[
              { id: 'find', label: 'Find the square' },
              { id: 'colour', label: 'Light or dark' },
            ]}
            onChange={(next) => {
              setDrill(next);
              setEndsAt(null);
              setLastRun(null);
            }}
          />
          {drill === 'find' && (
            <Choice
              label="Seen from"
              value={side}
              options={[
                { id: 'w', label: 'As White' },
                { id: 'b', label: 'As Black' },
              ]}
              onChange={setSide}
            />
          )}
        </div>
      </Section>}

      <div className="bleed sm:mx-auto sm:w-full sm:max-w-[440px]">
        <div className="mb-3 px-4 sm:px-0 flex items-baseline justify-between tabular-nums" aria-live="polite">
          <span className="w-16 text-[20px] font-semibold text-soft">{running ? `${left} s` : ''}</span>
          <span data-testid="vision-target" className="font-display text-[52px] font-bold leading-none text-ivory">
            {running ? target : lastRun === null ? '' : `${lastRun} right`}
          </span>
          <span className="w-16 text-right text-[20px] font-semibold text-soft">{running ? score : ''}</span>
        </div>
        {drill === 'find' && (
          <div role="group" aria-label="Chessboard" className="grid grid-cols-8 aspect-square overflow-hidden select-none touch-manipulation">
            {ranks.flatMap((rank) =>
              files.map((file) => {
                const square = `${file}${rank}`;
                const lit = flash?.square === square ? flash : null;
                return (
                  <button
                    key={square}
                    type="button"
                    disabled={!running}
                    aria-label={running ? 'Square' : square}
                    data-square={square}
                    onPointerDown={() => running && answer(square === target, square)}
                    className="relative"
                    style={{ background: isLight(square) ? look.board2dLight : look.board2dDark }}
                  >
                    {lit && (
                      <span key={lit.id} aria-hidden="true" className={`vision-flash absolute inset-0 ${lit.good ? 'bg-go' : 'bg-[#E5484D]'}`} />
                    )}
                  </button>
                );
              }),
            )}
          </div>
        )}
      </div>
    </Page>
  );
};
