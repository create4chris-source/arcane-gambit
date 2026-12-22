import React, { useEffect, useState } from 'react';
import { RefreshCw, Trophy, WifiOff } from 'lucide-react';
import type { Leaderboard } from '../../hooks/useLeaderboard';
import {
  BOARD_IDS,
  NICKNAME_MAX,
  nicknameProblem,
  RATED_FOR_BOARD,
  weekEnd,
  weekOf,
  type BoardId,
  type NicknameProblem,
} from '../../services/boardRules';
import type { HomeProps } from './types';
import { Choice, Empty, FIELD_CLASS, GOLD_BUTTON, Page, PlayButton, QUIET_BUTTON, Section } from './ui';

const TABS: Record<BoardId, { label: string; name: string }> = {
  three: { label: '3 min', name: '3 minute Rush' },
  five: { label: '5 min', name: '5 minute Rush' },
  survival: { label: 'Survival', name: 'Survival Rush' },
  rating: { label: 'Rating', name: 'Puzzle rating' },
};

const PROBLEMS: Record<NicknameProblem, string> = {
  short: 'Use at least two characters.',
  long: `Use ${NICKNAME_MAX} characters or fewer.`,
  letters: 'Use letters, numbers and spaces only, with at least one letter.',
  private: 'Everyone can see this name, so leave out phone numbers and web addresses.',
  rude: 'That name cannot be used. Try another.',
};

/** Choosing the public name. Nobody is listed before doing this. */
const NameForm: React.FC<{ initial: string; label: string; onSave: (name: string) => void; onCancel?: () => void }> = ({
  initial,
  label,
  onSave,
  onCancel,
}) => {
  const [name, setName] = useState(initial);
  const [problem, setProblem] = useState<NicknameProblem | null>(null);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const found = nicknameProblem(name);
        setProblem(found);
        if (!found) onSave(name);
      }}
    >
      <label className="block">
        <span className="block mb-1.5 text-[13px] font-medium text-[#C8CFDC]">Nickname everyone will see</span>
        <input
          type="text"
          value={name}
          maxLength={NICKNAME_MAX}
          autoComplete="off"
          onChange={(e) => {
            setName(e.target.value);
            setProblem(null);
          }}
          aria-invalid={Boolean(problem)}
          aria-describedby="nickname-help"
          data-testid="board-nickname"
          className={FIELD_CLASS}
        />
      </label>
      <p id="nickname-help" role={problem ? 'alert' : undefined} className={`mt-1.5 text-[13px] leading-snug ${problem ? 'text-[#FCA5A5]' : 'text-[#9AA3B5]'}`}>
        {problem ? PROBLEMS[problem] : 'Only this name and your scores are sent. You can take them down at any time.'}
      </p>
      <div className="mt-3 flex gap-2">
        <button type="submit" data-testid="board-join" className={`${GOLD_BUTTON} flex-1`}>
          {label}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={QUIET_BUTTON}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

function timeLeft(week: string, now = Date.now()): string {
  const hours = Math.max(1, Math.ceil((weekEnd(week) - now) / 3_600_000));
  if (hours < 48) return `${hours} ${hours === 1 ? 'hour' : 'hours'} left`;
  return `${Math.floor(hours / 24)} days left`;
}

const MEDALS = ['text-[#F0D27A]', 'text-[#D7DCE8]', 'text-[#E0A070]'];

const Rows: React.FC<{ board: Leaderboard; id: BoardId }> = ({ board, id }) => {
  const rows = board.boards!.boards[id];
  const total = board.boards!.counts[id];
  return (
    <>
      <ol className="rounded-2xl bg-[#141824] overflow-hidden divide-y divide-white/[0.06]" data-testid="board-rows">
        {rows.map((row, i) => {
          const mine = row.id === board.myId;
          return (
            <li key={row.id} className={`min-h-[52px] px-3.5 flex items-center gap-3 ${mine ? 'bg-[#D4AF37]/14' : ''}`}>
              <span className={`w-8 shrink-0 text-[15px] font-bold tabular-nums ${MEDALS[i] ?? 'text-[#9AA3B5]'}`}>{i + 1}</span>
              <span className="min-w-0 flex-1 truncate text-[15px] font-semibold text-[#F4EFE6]">
                <bdi>{row.name}</bdi>
                {mine && <span className="ml-2 text-[13px] font-medium text-[#F0D27A]">You</span>}
              </span>
              <span className="shrink-0 text-[17px] font-bold tabular-nums text-[#F4EFE6]">{row.score}</span>
            </li>
          );
        })}
      </ol>
      {total > rows.length && <p className="mt-2 text-[13px] text-[#9AA3B5]">The top {rows.length} of {total} players</p>}
    </>
  );
};

/** The line about the player's own place, or what it takes to get one. */
function ownLine(board: Leaderboard, id: BoardId, rated: number): string | null {
  const score = board.scores[id];
  if (score === undefined) {
    if (id !== 'rating') return `Finish a ${TABS[id].name} this week to get on this list.`;
    const left = RATED_FOR_BOARD - rated;
    return left > 0 ? `Solve ${left} more rated ${left === 1 ? 'puzzle' : 'puzzles'} this week to get on this list.` : null;
  }
  if (!board.joined) return `You have ${score} this week. Join to be listed.`;
  const place = board.boards?.boards[id].findIndex((row) => row.id === board.myId) ?? -1;
  if (place >= 0) return `You are number ${place + 1} with ${board.boards!.boards[id][place].score}.`;
  if (board.status === 'loading') return `Sending your ${score}…`;
  return board.boards && board.boards.counts[id] > board.boards.boards[id].length
    ? `You have ${score} this week, below the players shown.`
    : `Your ${score} will be sent when there is a connection.`;
}

export const BoardPanel: React.FC<HomeProps> = ({ board, profile, onStartRush, onPractise }) => {
  const [id, setId] = useState<BoardId>('three');
  const [renaming, setRenaming] = useState(false);
  const [leaveFailed, setLeaveFailed] = useState(false);
  const { boards, status, joined, name, refresh } = board;
  useEffect(() => void refresh(), [refresh]);

  const week = weekOf(Date.now());
  const rated = profile.board.week === week ? profile.board.rated : 0;
  const line = ownLine(board, id, rated);
  const winners = boards?.last[id] ?? [];
  return (
    <Page
      action={
        <PlayButton onClick={() => (id === 'rating' ? onPractise(null) : onStartRush(id))} testId="board-play">
          {id === 'rating' ? 'Solve rated puzzles' : `Start ${TABS[id].name}`}
        </PlayButton>
      }
    >
      <Section title="This week’s best" note="A new list starts every Monday. You only need the internet to look at it or join it." aside={timeLeft(week)}>
        <Choice label="Which list" value={id} options={BOARD_IDS.map((b) => ({ id: b, label: TABS[b].label }))} onChange={setId} testId="board-choice" />
        {line && <p className="mt-3 text-[14px] leading-snug text-[#C8CFDC]" data-testid="board-own">{line}</p>}
        <div className="mt-3">
          {status === 'failed' && (
            <div role="status" className="mb-3 flex items-center gap-3 rounded-xl bg-[#1B2133] pl-3.5 pr-1.5 py-1.5">
              <WifiOff className="w-4 h-4 shrink-0 text-[#F0C15C]" aria-hidden="true" />
              <span className="flex-1 text-[14px] text-[#F4EFE6]">
                {boards ? 'No connection. This is the list as you last saw it.' : 'The list needs a connection.'}
              </span>
              <button type="button" onClick={() => void refresh(true)} className="ui-press min-h-[44px] px-3 rounded-lg text-[14px] font-semibold text-[#F0D27A] cursor-pointer">
                Try again
              </button>
            </div>
          )}
          {!boards && status !== 'failed' && (
            <p role="status" className="py-10 text-center text-[14px] text-[#9AA3B5]">
              Loading the list…
            </p>
          )}
          {boards && boards.boards[id].length > 0 && <Rows board={board} id={id} />}
          {boards && boards.boards[id].length === 0 && (
            <Empty icon={Trophy} title="Nobody is on this list yet">
              The first score this week goes straight to the top.
            </Empty>
          )}
        </div>
      </Section>

      {winners.length > 0 && (
        <Section title="Last week’s top three">
          <ol className="space-y-1.5">
            {winners.map((row, i) => (
              <li key={row.id} className="flex items-baseline gap-3 text-[14px]">
                <span className={`w-4 font-bold tabular-nums ${MEDALS[i]}`}>{i + 1}</span>
                <bdi className="min-w-0 flex-1 truncate text-[#F4EFE6]">{row.name}</bdi>
                <span className="tabular-nums font-semibold text-[#C8CFDC]">{row.score}</span>
              </li>
            ))}
          </ol>
        </Section>
      )}

      {!joined || renaming ? (
        <Section title={joined ? 'Change your nickname' : 'Put your scores on the list'}>
          <NameForm
            initial={name ?? ''}
            label={joined ? 'Save' : 'Join the list'}
            onSave={(next) => {
              board.join(next);
              setRenaming(false);
            }}
            onCancel={joined ? () => setRenaming(false) : undefined}
          />
        </Section>
      ) : (
        <Section title={`You are listed as ${name}`}>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setRenaming(true)} className={QUIET_BUTTON}>
              Change name
            </button>
            <button
              type="button"
              onClick={() => void board.leave().then((done) => setLeaveFailed(!done))}
              disabled={status === 'loading'}
              data-testid="board-leave"
              className={QUIET_BUTTON}
            >
              {status === 'loading' && <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />}
              Take me off
            </button>
          </div>
          {leaveFailed && (
            <p role="alert" className="mt-2 text-[13px] text-[#FCA5A5]">
              That needs a connection. You are still listed, so try again later.
            </p>
          )}
        </Section>
      )}
    </Page>
  );
};
