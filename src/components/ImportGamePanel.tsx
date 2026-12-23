import React, { useEffect, useRef, useState } from 'react';
import type { Color } from 'chess.js';
import { engineClient } from '../chess/engineClient';
import { parseImportedGame, reviewImportedGame } from '../chess/importGame';
import type { MatchSummary } from '../chess/types';
import { Bar, Choice, GOLD_BUTTON, QUIET_BUTTON, Section } from './home/ui';

/** A component, so that its text is looked up after the language has loaded. */
const SideLabel: React.FC<{ color: Color }> = ({ color }) => <>{color === 'w' ? 'I played White' : 'I played Black'}</>;
const SIDES = [
  { id: 'w', label: <SideLabel color="w" /> },
  { id: 'b', label: <SideLabel color="b" /> },
] as const;

/** Free, unlimited, offline review of a game played anywhere else. */
export const ImportGamePanel: React.FC<{ onReviewed: (summary: MatchSummary) => void }> = ({
  onReviewed,
}) => {
  const [pgn, setPgn] = useState('');
  const [side, setSide] = useState<Color>('w');
  const [error, setError] = useState('');
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const cancelledRef = useRef(false);
  useEffect(
    () => () => {
      cancelledRef.current = true;
    },
    [],
  );

  const handleReview = async () => {
    setError('');
    let summary: MatchSummary | null = null;
    try {
      const game = parseImportedGame(pgn);
      cancelledRef.current = false;
      setProgress({ done: 0, total: game.moves.length });
      summary = await reviewImportedGame(
        game,
        side,
        (...args) => engineClient.evaluateMove(...args),
        (done, total) => setProgress({ done, total }),
        () => cancelledRef.current,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not review this game.');
    }
    setProgress(null);
    if (summary) {
      setPgn('');
      onReviewed(summary);
    }
  };

  return (
    <Section title="Review a game from another app" note="Paste the PGN from Chess.com, Lichess or anywhere else. Free, with no limit.">
      {progress ? (
        <div className="space-y-3">
          <Bar value={progress.done} of={Math.max(11, progress.total)} label="Reviewing game" />
          <div className="flex items-center justify-between gap-3">
            <span role="status" className="text-[16px] tabular-nums text-soft">
              Grading move {Math.min(progress.done + 1, progress.total)} of {progress.total}
            </span>
            <button
              type="button"
              onClick={() => {
                cancelledRef.current = true;
              }}
              className={QUIET_BUTTON}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="bleed">
          <textarea
            value={pgn}
            onChange={(e) => setPgn(e.target.value)}
            rows={3}
            spellCheck={false}
            aria-label="Game PGN"
            placeholder="1. e4 e5 2. Nf3 Nc6 …"
            data-testid="import-pgn"
            className="block w-full bg-tile focus:bg-tile-2 outline-none border-b-2 border-mute focus:border-sand px-4 py-3 text-[17px] leading-snug text-ivory placeholder:text-mute"
          />
          <Choice
            label="Which side did you play?"
            value={side}
            options={SIDES}
            onChange={setSide}
          />
          <button type="button" onClick={handleReview} data-testid="import-review-btn" className={`${GOLD_BUTTON} w-full`}>
            Review game
          </button>
        </div>
      )}
      <p role="alert" className="mt-2 text-[15px] text-danger-ink empty:hidden">
        {error}
      </p>
    </Section>
  );
};
