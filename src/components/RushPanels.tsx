import React, { useEffect, useState } from 'react';
import { Gold } from './Art';
import type { Color } from 'chess.js';
import { ListOrdered, Send, X } from './icons';
import { SideMark, Speech } from './GameParts';
import { GOLD_BUTTON, List, QUIET_BUTTON, Row } from './home/ui';
import { Slab, SlabBody, SlabHead } from './Slab';
import { challengeHash, challengeText, packSize } from '../chess/challenge';
import { SHOW_WEEKLY_LISTS } from '../audience';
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
    <header className="relative z-20 pt-[env(safe-area-inset-top)] flex flex-col" data-testid="rush-hud">
      <div className="lesson-head game-row shrink-0">
        <div className="h-12 flex items-stretch">
          <button
            type="button"
            onClick={onQuit}
            aria-label="Stop this run"
            className="ui-press w-12 shrink-0 grid place-items-center text-ivory cursor-pointer -outline-offset-2"
          >
            <X className="w-7 h-7" />
          </button>
          <div className="min-w-[48px] my-1 px-2.5 rounded-xl grid place-items-center mark-gold" data-testid="rush-score" aria-label={`${run.score} solved`}>
            <span key={run.results.length} className={`text-[26px] font-bold leading-none tabular-nums ${last ? 'rush-score' : ''}`}>
              {run.score}
            </span>
          </div>
          <div className="ml-2 min-[360px]:ml-3 flex items-center gap-1.5" role="img" aria-label={`${run.strikes} of ${RUSH_STRIKES} mistakes`}>
            {Array.from({ length: RUSH_STRIKES }, (_, i) => (
              <span key={i} className={`w-7 h-7 rounded-full grid place-items-center ${i < run.strikes ? 'mark-red' : 'well'}`}>
                {i < run.strikes && <X className="w-5 h-5" aria-hidden="true" />}
              </span>
            ))}
          </div>
          <div
            className={`ml-auto px-2 min-[360px]:px-4 self-center text-[24px] font-bold leading-none tabular-nums ${left !== null && left <= 10 ? 'text-danger-ink' : 'text-ivory'}`}
            role="timer"
          >
            {left === null ? 'Survival' : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}
          </div>
        </div>
      </div>
      <Speech
        mark={<SideMark color={playerColor} />}
        title={
          <>
            {playerColor === 'w' ? 'White' : 'Black'} to move
          </>
        }
      />
    </header>
  );
};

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
    <Slab
      modal
      shown={shown}
      label="Puzzle Rush result"
      testId="rush-result"
      actions={
        <>
          <button type="button" onClick={onAgain} data-testid="rush-again" className={GOLD_BUTTON}>
            {rival ? 'Play new puzzles' : 'Go again'}
          </button>
          <button type="button" onClick={onHome} className={QUIET_BUTTON}>
            Back to puzzles
          </button>
        </>
      }
    >
      <SlabHead
        mark={
          <span className="grid place-items-center mark-gold text-[25px] font-bold leading-none tabular-nums" data-testid="rush-total">
            <span className="rush-total">{run.score}</span>
          </span>
        }
        title={
          rival ? (
            <span data-testid="rush-duel">
              {lead > 0 ? 'You beat ' : lead < 0 ? 'Not this time. ' : 'Level with '}
              <bdi>{rival.name}</bdi>
              {lead < 0 && ' stays ahead'}, {run.score} to {rival.score}
            </span>
          ) : record ? (
            'New personal best'
          ) : (
            `${run.score} solved`
          )
        }
        detail={
          <>
            {RUSH_MODES.find((m) => m.id === run.mode)?.name}, best {run.counts ? Math.max(run.score, run.previousBest) : run.previousBest}
            {hardest > 0 && `. Hardest solved: ${hardest}`}
          </>
        }
      />
      <SlabBody>
        <div className="flex flex-wrap gap-1.5" role="img" aria-label={`${run.score} solved and ${missed.length} missed`}>
          {run.results.map((r) => (
            <span key={r.puzzle.id} className={`w-7 h-7 rounded-lg grid place-items-center ${r.solved ? 'mark-gold' : 'mark-red'}`}>
              {!r.solved && <X className="w-5 h-5" />}
            </span>
          ))}
        </div>
        {missed.length > 0 && (
          <div>
            <h3 className="font-semibold text-ivory">Try the ones you missed</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {missed.map(({ puzzle }) => (
                <button key={puzzle.id} type="button" onClick={() => onReview(puzzle)} className={QUIET_BUTTON}>
                  {puzzle.motif} <span className="font-normal tabular-nums text-soft">{puzzle.rating}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        {run.score > 0 && (
          <div className="[--gutter:1rem]">
            <List>
              <Row
                onClick={() => void sendChallenge()}
                testId="rush-challenge"
                lead={<Gold of="send" />}
                title={rival ? 'Send your score back' : 'Challenge a friend'}
                detail={shareNote ? <span role="status">{shareNote}</span> : undefined}
              />
              {run.counts && (SHOW_WEEKLY_LISTS || board.joined) && <Row onClick={onOpenBoard} testId="rush-weekly" lead={<Gold of="list" />} title={weekLine(run, board)} />}
            </List>
          </div>
        )}
      </SlabBody>
    </Slab>
  );
};
