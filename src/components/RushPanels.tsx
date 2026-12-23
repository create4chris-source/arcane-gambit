import React, { useEffect, useState } from 'react';
import type { Color } from 'chess.js';
import { ListOrdered, Send, Trophy, X } from 'lucide-react';
import { challengeHash, challengeText, packSize } from '../chess/challenge';
import { RUSH_MODES, RUSH_STRIKES, type RushRun } from '../chess/rush';
import type { TacticalPuzzle } from '../chess/types';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';
import type { Leaderboard } from '../hooks/useLeaderboard';
import { shareMessage, type ShareOutcome } from '../services/share';

function useSecondsLeft(endsAt: number | null, stopped: boolean): number | null {
  const [left, setLeft] = useState(() => (endsAt === null ? null : Math.max(0, endsAt - Date.now())));
  useEffect(() => {
    if (endsAt === null) {
      setLeft(null);
      return;
    }
    const update = () => setLeft(Math.max(0, endsAt - Date.now()));
    update();
    if (stopped) return;
    const timer = window.setInterval(update, 200);
    return () => window.clearInterval(timer);
  }, [endsAt, stopped]);
  return left === null ? null : Math.ceil(left / 1000);
}

/** Score, clock and mistakes above the board during a Puzzle Rush. */
export const RushHud: React.FC<{ run: RushRun; playerColor: Color; onQuit: () => void }> = ({ run, playerColor, onQuit }) => {
  const left = useSecondsLeft(run.endsAt, run.finished);
  const last = run.results[run.results.length - 1];
  return (
    <header className="relative z-20 shrink-0 px-3 sm:px-4 pt-[max(0.5rem,env(safe-area-inset-top))] pb-1" data-testid="rush-hud">
      <div className="mx-auto w-full max-w-2xl flex items-center gap-3">
        <button
          type="button"
          onClick={onQuit}
          aria-label="Stop this run"
          className="ui-press w-11 h-11 shrink-0 rounded-xl bg-[#141824] text-[#C8CFDC] hover:text-[#F4EFE6] flex items-center justify-center cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
        <div
          key={run.results.length}
          data-testid="rush-score"
          aria-label={`${run.score} solved`}
          className={`rush-score min-w-[2ch] text-[38px] font-bold leading-none tabular-nums ${last && !last.solved ? 'text-[#FCA5A5]' : 'text-[#F0D27A]'}`}
        >
          {run.score}
        </div>
        <div className="flex gap-1.5" role="img" aria-label={`${run.strikes} of ${RUSH_STRIKES} mistakes`}>
          {Array.from({ length: RUSH_STRIKES }, (_, i) => (
            <span
              key={i}
              className={`w-6 h-6 rounded-md flex items-center justify-center ${i < run.strikes ? 'bg-[#C93A3E] text-white' : 'bg-[#1B2133] text-transparent'}`}
            >
              <X className="w-4 h-4" strokeWidth={3} aria-hidden="true" />
            </span>
          ))}
        </div>
        <div
          className={`ml-auto text-[26px] font-bold leading-none tabular-nums ${left !== null && left <= 10 ? 'text-[#FCA5A5]' : 'text-[#F4EFE6]'}`}
          role="timer"
        >
          {left === null ? 'Survival' : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}
        </div>
      </div>
      <p className="mx-auto mt-2 w-full max-w-2xl flex items-center gap-2 text-[15px] font-semibold text-[#F4EFE6]">
        <span className={`w-4 h-4 rounded-full ring-1 ring-white/40 ${playerColor === 'w' ? 'bg-[#F4EFE6]' : 'bg-[#0B0D14]'}`} aria-hidden="true" />
        {playerColor === 'w' ? 'White' : 'Black'} to move
      </p>
    </header>
  );
};

const RESULT_BUTTON =
  'ui-press mt-2 w-full min-h-[48px] px-4 rounded-xl bg-[#1B2133] hover:bg-[#232B42] text-[15px] font-semibold text-[#F4EFE6] flex items-center justify-center gap-2 cursor-pointer';

interface RushResultCardProps {
  run: RushRun | null;
  onAgain: () => void;
  onReview: (puzzle: TacticalPuzzle) => void;
  onHome: () => void;
  onOpenBoard: () => void;
  board: Leaderboard;
  playerName: string;
}

/** Where the score stands this week, once the server has it. */
function weekLine(run: RushRun, board: Leaderboard): string {
  if (!board.joined) return 'Put your scores on the weekly list';
  const rows = board.boards?.boards[run.mode] ?? [];
  const place = rows.findIndex((row) => row.id === board.myId);
  if (place >= 0 && rows[place].score >= run.score) {
    return rows[place].score === run.score ? `Number ${place + 1} on this week’s list` : `Your ${rows[place].score} is number ${place + 1} this week`;
  }
  if (board.status === 'loading') return 'Checking this week’s list…';
  return 'Saved for this week’s list';
}

const SHARED: Record<ShareOutcome, string | null> = {
  shared: 'Sent',
  copied: 'Message copied. Paste it to your friend.',
  cancelled: null,
  failed: 'Could not share from this browser',
};

export const RushResultCard: React.FC<RushResultCardProps> = ({ run, onAgain, onReview, onHome, onOpenBoard, board, playerName }) => {
  const open = Boolean(run?.finished);
  const { mounted, shown } = useAnimatedPresence(open, 260);
  const [shareNote, setShareNote] = useState<string | null>(null);
  useEffect(() => setShareNote(null), [run?.seed]);
  if (!mounted || !run) return null;
  const record = run.counts && run.score > run.previousBest;
  const { rival } = run;
  const lead = rival ? run.score - rival.score : 0;
  const sendChallenge = async () => {
    const hash = challengeHash({ mode: run.mode, seed: run.seed, pack: packSize(), score: run.score, name: playerName === 'You' ? '' : playerName });
    const url = `${window.location.origin}${window.location.pathname}${hash}`;
    setShareNote(SHARED[await shareMessage(challengeText(run.mode, run.score, rival), url)]);
  };
  const missed = run.results.filter((r) => !r.solved);
  const hardest = Math.max(0, ...run.results.filter((r) => r.solved).map((r) => r.puzzle.rating));
  return (
    <div role="dialog" aria-modal="true" aria-label="Puzzle Rush result" data-testid="rush-result" className="fixed inset-0 z-40 flex items-end sm:items-center justify-center">
      <div data-state={shown ? 'open' : 'closed'} className="ui-backdrop absolute inset-0 bg-black/75" />
      <div
        data-state={shown ? 'open' : 'closed'}
        className="ui-sheet relative w-full sm:max-w-md max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#141824] px-5 pt-7 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-center"
      >
        {rival && (
          <p className="mb-2 text-[20px] font-bold leading-snug text-[#F4EFE6]" data-testid="rush-duel">
            {lead > 0 ? 'You beat ' : lead < 0 ? 'Not this time. ' : 'Level with '}
            <bdi>{rival.name}</bdi>
            {lead < 0 && ' stays ahead'}, {run.score} to {rival.score}
          </p>
        )}
        {record && (
          <p className="mb-1 flex items-center justify-center gap-1.5 text-[15px] font-semibold text-[#F0D27A]">
            <Trophy className="w-4 h-4" aria-hidden="true" /> New personal best
          </p>
        )}
        <div className="rush-total text-[84px] font-bold leading-none tabular-nums text-[#F4EFE6]" data-testid="rush-total">
          {run.score}
        </div>
        <p className="mt-2 text-[15px] text-[#C8CFDC]">
          {RUSH_MODES.find((m) => m.id === run.mode)?.name}, best {run.counts ? Math.max(run.score, run.previousBest) : run.previousBest}
          {hardest > 0 && `. Hardest solved: ${hardest}`}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-1.5" role="img" aria-label={`${run.score} solved and ${missed.length} missed`}>
          {run.results.map((r) => (
            <span key={r.puzzle.id} className={`w-3 h-3 rounded-full ${r.solved ? 'bg-[#34D399]' : 'bg-[#E5484D]'}`} />
          ))}
        </div>
        {missed.length > 0 && (
          <div className="mt-5 text-left">
            <h3 className="text-[14px] font-semibold text-[#F4EFE6]">Try the ones you missed</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {missed.map(({ puzzle }) => (
                <button
                  key={puzzle.id}
                  type="button"
                  onClick={() => onReview(puzzle)}
                  className="ui-press min-h-[44px] px-3 rounded-xl bg-[#1B2133] hover:bg-[#232B42] text-[13px] font-semibold text-[#F4EFE6] cursor-pointer"
                >
                  {puzzle.motif} <span className="tabular-nums text-[#9AA3B5]">{puzzle.rating}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={onAgain}
          data-testid="rush-again"
          className="ui-press mt-6 w-full min-h-[52px] rounded-2xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#0B0D14] text-[16px] font-bold cursor-pointer"
        >
          {rival ? 'Play new puzzles' : 'Go again'}
        </button>
        {run.score > 0 && (
          <button type="button" onClick={() => void sendChallenge()} data-testid="rush-challenge" className={RESULT_BUTTON}>
            <Send className="w-4 h-4 text-[#F0D27A]" aria-hidden="true" />
            {rival ? 'Send your score back' : 'Challenge a friend'}
          </button>
        )}
        {shareNote && (
          <p role="status" className="mt-1.5 text-[13px] text-[#C8CFDC]">
            {shareNote}
          </p>
        )}
        {run.counts && run.score > 0 && (
          <button type="button" onClick={onOpenBoard} data-testid="rush-weekly" className={RESULT_BUTTON}>
            <ListOrdered className="w-4 h-4 text-[#F0D27A]" aria-hidden="true" />
            {weekLine(run, board)}
          </button>
        )}
        <button type="button" onClick={onHome} className="ui-press mt-2 w-full min-h-[48px] rounded-xl text-[15px] font-semibold text-[#C8CFDC] hover:text-[#F4EFE6] cursor-pointer">
          Back to puzzles
        </button>
      </div>
    </div>
  );
};
