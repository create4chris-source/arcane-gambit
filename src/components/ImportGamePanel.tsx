import React, { useEffect, useRef, useState } from 'react';
import type { Color } from 'chess.js';
import { engineClient } from '../chess/engineClient';
import { parseImportedGame, reviewImportedGame } from '../chess/importGame';
import type { MatchSummary } from '../chess/types';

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
    <section className="rounded-2xl bg-[#0F131E] ring-1 ring-white/[0.08] p-3.5 space-y-3">
      <div>
        <h3 className="text-[15px] font-semibold text-[#F4EFE6]">Review a game from another app</h3>
        <p className="text-[13px] text-[#9AA3B5] mt-0.5">
          Paste the PGN from Chess.com, Lichess or anywhere else. Free, with no limit.
        </p>
      </div>
      {progress ? (
        <div className="space-y-2.5">
          <div
            role="progressbar"
            aria-label="Reviewing game"
            aria-valuemin={0}
            aria-valuemax={progress.total}
            aria-valuenow={progress.done}
            className="h-2 rounded-full bg-white/10 overflow-hidden"
          >
            <div
              className="h-full origin-left bg-[#D4AF37]"
              style={{ transform: `scaleX(${progress.done / progress.total})` }}
            />
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-[13px] tabular-nums text-[#C8CFDC]">
              Grading move {Math.min(progress.done + 1, progress.total)} of {progress.total}
            </span>
            <button
              type="button"
              onClick={() => {
                cancelledRef.current = true;
              }}
              className="ui-press min-h-[44px] px-4 rounded-xl bg-[#1A1F2E] text-[14px] font-semibold text-[#F4EFE6] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <textarea
            value={pgn}
            onChange={(e) => setPgn(e.target.value)}
            rows={3}
            spellCheck={false}
            aria-label="Game PGN"
            placeholder="1. e4 e5 2. Nf3 Nc6 …"
            data-testid="import-pgn"
            className="w-full rounded-xl bg-[#0B0D14] ring-1 ring-white/[0.12] px-3 py-2.5 text-[16px] text-[#F4EFE6] placeholder:text-[#768096]"
          />
          <div className="flex items-center gap-2" role="group" aria-label="Which side did you play?">
            <span className="text-[13px] text-[#C8CFDC] mr-auto">I played</span>
            {(['w', 'b'] as const).map((color) => (
              <button
                key={color}
                type="button"
                aria-pressed={side === color}
                onClick={() => setSide(color)}
                className={`ui-press min-h-[44px] px-4 rounded-xl text-[14px] font-semibold cursor-pointer ${
                  side === color
                    ? 'bg-[#D4AF37]/16 ring-1 ring-[#D4AF37]/50 text-[#F4EFE6]'
                    : 'bg-[#1A1F2E] ring-1 ring-white/[0.08] text-[#9AA3B5]'
                }`}
              >
                {color === 'w' ? 'White' : 'Black'}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleReview}
            data-testid="import-review-btn"
            className="ui-press w-full min-h-[48px] rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[15px] font-semibold text-[#0B0D14] cursor-pointer"
          >
            Review game
          </button>
        </>
      )}
      <p role="alert" className="text-[13px] text-[#F0A9A7] empty:hidden">
        {error}
      </p>
    </section>
  );
};
