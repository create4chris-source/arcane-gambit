import React, { useState } from 'react';
import { Gold } from '../Art';
import { Check, Flame, RotateCcw, Search, Trophy } from '../icons';
import {
  createPuzzleStartPosition,
  getDailyPuzzleForDate,
  getLocalDateKey,
  getPuzzlePlayerColor,
  getThemeProgress,
  isDailyTooHard,
  isStreakAtRisk,
  LICHESS_MOTIF_NOTES,
} from '../../chess/puzzles';
import { SHOW_WEEKLY_LISTS } from '../../audience';
import { RUSH_MODES } from '../../chess/rush';
import type { RushMode, TacticalPuzzle } from '../../chess/types';
import { BoardPanel } from './BoardPanel';
import { MiniBoard } from '../MiniBoard';
import type { HomeProps } from './types';
import { Bar, Empty, List, Page, PlayButton, QUIET_BUTTON, Row, Section } from './ui';

const startFen = (puzzle: TacticalPuzzle) => createPuzzleStartPosition(puzzle).chess.fen();
const sideName = (puzzle: TacticalPuzzle) => (getPuzzlePlayerColor(puzzle) === 'w' ? 'White' : 'Black');

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** The daily puzzles of the last six days. Solving one late does not mend a streak. */
const PastDays: React.FC<Pick<HomeProps, 'profile' | 'onOpenPuzzle'>> = ({ profile, onOpenPuzzle }) => {
  const days = Array.from({ length: 6 }, (_, i) => {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - 6 + i);
    return { date, puzzle: getDailyPuzzleForDate(getLocalDateKey(date)) };
  });
  return (
    <Section title="Earlier this week">
      <ul className="grid grid-cols-6 gap-1.5">
        {days.map(({ date, puzzle }) => {
          const solved = profile.puzzleStats.solvedIds.includes(puzzle.id);
          return (
            <li key={date.getTime()}>
              <button
                type="button"
                onClick={() => onOpenPuzzle(puzzle, false)}
                data-testid="past-daily"
                className="slab slab-press w-full min-h-[72px] flex flex-col items-center justify-center gap-1 cursor-pointer"
              >
                <span className="text-[16px] font-semibold leading-none text-ivory">{DAY_NAMES[date.getDay()]}</span>
                <span className="sr-only">{solved ? 'solved' : 'not solved'}</span>
                {solved ? (
                  <Check className="w-5 h-5 text-win" aria-hidden="true" />
                ) : (
                  <span className="text-[14px] tabular-nums leading-5 text-soft">{puzzle.rating}</span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </Section>
  );
};

const Solve: React.FC<HomeProps> = ({ profile, dailyPuzzle, dailySolvedToday, activeStreak, todayKey, onOpenPuzzle, onPractise }) => {
  const { theme, boardColor } = profile.preferences;
  const { rating, rated, solvedIds, bestStreak } = profile.puzzleStats;
  return (
    <Page
      action={
        <PlayButton onClick={() => onPractise(null)} testId="practise-level">
          Solve puzzles at your level
        </PlayButton>
      }
    >
      <Section
        title={dailySolvedToday ? 'Today’s puzzle is solved' : 'Puzzle of the day'}
        note={
          !dailyPuzzle
            ? 'Getting it ready…'
            : isStreakAtRisk(profile.puzzleStats, todayKey)
              ? 'You missed yesterday, but your streak is safe. One day off a week is fine. Solve this one to keep it.'
              : (
                  // An element of its own, so that it is translated by itself
                  <>
                    {`${sideName(dailyPuzzle)} to move and win. Rated ${dailyPuzzle.rating}.`}
                    {isDailyTooHard(dailyPuzzle, profile.puzzleStats) && <span className="block">Harder than your level, so take your time.</span>}
                  </>
                )
        }
        aside={
          activeStreak > 0 ? (
            <span data-testid="streak" className="flex items-center gap-1">
              <Gold of="flame" className="w-7 h-7" /> {activeStreak} {activeStreak === 1 ? 'day' : 'days'}
            </span>
          ) : undefined
        }
      >
        <div className="sm:max-w-[420px]">
          <button
            type="button"
            disabled={!dailyPuzzle}
            onClick={() => dailyPuzzle && onOpenPuzzle(dailyPuzzle, true)}
            aria-label={dailySolvedToday ? 'Look at today’s puzzle again' : 'Solve the puzzle of the day'}
            data-testid="daily-puzzle"
            className="slab-press board-frame mx-2 my-2 block w-[calc(100%-16px)] aspect-square cursor-pointer disabled:cursor-default"
          >
            {dailyPuzzle && (
              <MiniBoard fen={startFen(dailyPuzzle)} orientation={getPuzzlePlayerColor(dailyPuzzle)} theme={theme} boardColor={boardColor} />
            )}
          </button>
          <button
            type="button"
            disabled={!dailyPuzzle}
            onClick={() => dailyPuzzle && onOpenPuzzle(dailyPuzzle, true)}
            className={`${QUIET_BUTTON} mt-4 w-full`}
          >
            {dailySolvedToday ? 'Look at it again' : 'Solve today’s puzzle'}
          </button>
        </div>
      </Section>
      <dl className="grid grid-cols-3 gap-x-4">
        {[
          ['Your rating', rated > 0 ? rating : 'New'],
          ['Solved', solvedIds.length],
          ['Best streak', bestStreak],
        ].map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="text-[15px] leading-tight text-mute">{label}</dt>
            <dd className="text-[36px] font-bold leading-none tabular-nums text-gold-hi">{value}</dd>
          </div>
        ))}
      </dl>
      {dailyPuzzle && <PastDays profile={profile} onOpenPuzzle={onOpenPuzzle} />}
    </Page>
  );
};

const Rush: React.FC<HomeProps> = ({ profile, onStartRush, onGo }) => {
  const [mode, setMode] = useState<RushMode>('three');
  const best = profile.puzzleStats.rushBest;
  const chosen = RUSH_MODES.find((m) => m.id === mode)!;
  return (
    <Page
      action={
        <PlayButton onClick={() => onStartRush(mode)} testId="start-rush">
          Start {chosen.name}
        </PlayButton>
      }
    >
      <Section
        title="Puzzle Rush"
        note="Solve as many as you can. They start easy and get harder, and three wrong moves end the run. No daily limit."
      >
        <List>
          {RUSH_MODES.map((m) => (
            <Row
              key={m.id}
              onClick={() => setMode(m.id)}
              selected={m.id === mode}
              testId={`rush-${m.id}`}
              title={m.name}
              detail={m.detail}
              trail={
                <span className="block text-right">
                  <span className="block text-[28px] font-bold leading-none text-ivory">{best[m.id]}</span>
                  <span className="text-[14px] font-normal leading-none text-mute">best</span>
                </span>
              }
            />
          ))}
        </List>
      </Section>
      {(SHOW_WEEKLY_LISTS || profile.board.name !== null) && (
        <List>
          <Row
            onClick={() => onGo('puzzles', 'weekly')}
            testId="open-weekly"
            lead={<Gold of="trophy" />}
            title="This week’s best scores"
            detail="See how you compare with other players"
          />
        </List>
      )}
      <p className="text-[15px] leading-snug text-mute">After a run you can send a friend the same puzzles and compare scores.</p>
    </Page>
  );
};

const Themes: React.FC<HomeProps> = ({ profile, onPractise, dailyPuzzle }) => {
  // The daily puzzle arrives with the full set, so its absence means the counts are not ready
  const themes = dailyPuzzle ? getThemeProgress(profile.puzzleStats.solvedIds) : [];
  return (
    <Page>
      <Section title="Practise one idea" note="Pick a pattern and get puzzles of that kind near your level until you know it by sight.">
        {themes.length === 0 ? (
          <p role="status" className="py-8 text-center text-[14px] text-mute">
            Loading the puzzles…
          </p>
        ) : (
          <List columns>
            {themes.map((t) => (
              <Row
                key={t.motif}
                onClick={() => onPractise(t.motif)}
                testId={`theme-${t.motif}`}
                title={t.motif}
                detail={
                  <>
                    <span className="block first-letter:uppercase">{LICHESS_MOTIF_NOTES[t.motif]}</span>
                    {t.solved > 0 && (
                      <span className="mt-2 block max-w-[220px]">
                        <Bar value={t.solved} of={t.total} label={`${t.solved} of ${t.total} solved`} />
                      </span>
                    )}
                  </>
                }
                trail={
                  t.solved === t.total ? <Check className="w-7 h-7 text-win" aria-label="All solved" /> : `${t.solved}/${t.total}`
                }
              />
            ))}
          </List>
        )}
      </Section>
    </Page>
  );
};

const Mistakes: React.FC<HomeProps> = (props) => {
  const { profile, mistakes, laterMistakes, onPractiseMistakes, missedPuzzles, onRetryMissed, matchHistory, onGo } = props;
  const { theme, boardColor } = profile.preferences;
  const missed = missedPuzzles.due.length;
  const later = laterMistakes + missedPuzzles.later;
  const comingBack = later > 0 && (
    <p data-testid="coming-back" className="text-[15px] leading-snug text-mute">
      {later} {later === 1 ? 'position' : 'positions'} you fixed will come back later. Each clean solve puts one off for longer: 1 day, then 3, 7 and 21.
    </p>
  );
  // The player's own games come first, then the puzzles
  const [first, onStart, title, note, count] = mistakes.length
    ? ([mistakes[0], onPractiseMistakes, 'Positions from your own games', 'You went wrong here. Find a better move.', mistakes.length] as const)
    : ([missedPuzzles.due[0], onRetryMissed, 'Puzzles you got wrong', 'Solve them without a slip or a hint.', missed] as const);
  if (!first) {
    const played = matchHistory.length > 0;
    return (
      <Page>
        <Empty
          icon={played || later > 0 ? 'check' : 'search'}
          title={later > 0 ? 'Nothing to fix today' : played ? 'No mistakes left to fix' : 'Your own mistakes appear here'}
          action={
            <button type="button" onClick={() => onGo(played ? 'play' : 'you', played ? 'bots' : 'games')} className={QUIET_BUTTON}>
              {played ? 'Play another game' : 'Import a game'}
            </button>
          }
        >
          {later > 0
            ? `${later} ${later === 1 ? 'position' : 'positions'} you fixed will come back over the next days, so you remember them.`
            : played
              ? 'Play or import another game and any big slips in it will turn into puzzles.'
              : 'After a game, every big slip becomes a puzzle where you find the better move. You can also import games from chess.com or Lichess.'}
        </Empty>
      </Page>
    );
  }
  return (
    <Page
      action={
        <PlayButton onClick={onStart} testId={mistakes.length ? 'practise-mistakes' : 'retry-missed-main'}>
          {mistakes.length ? (count === 1 ? 'Fix this mistake' : `Fix ${count} mistakes`) : count === 1 ? 'Try the puzzle again' : `Try ${count} puzzles again`}
        </PlayButton>
      }
    >
      <Section title={title} note={note} aside={`${count} today`}>
        <button
          type="button"
          onClick={onStart}
          aria-label={mistakes.length ? 'Fix the first mistake' : 'Try the first one again'}
          className="slab-press board-frame mx-2 my-2 block w-[calc(100%-16px)] sm:max-w-[420px] cursor-pointer"
        >
          <MiniBoard fen={startFen(first)} orientation={getPuzzlePlayerColor(first)} theme={theme} boardColor={boardColor} />
        </button>
      </Section>
      {mistakes.length > 0 && missed > 0 && (
        <List>
          <Row
            onClick={onRetryMissed}
            testId="retry-missed"
            lead={<Gold of="rewind" />}
            title={missed === 1 ? '1 puzzle you got wrong' : `${missed} puzzles you got wrong`}
            detail="Try again without a slip or a hint"
          />
        </List>
      )}
      {comingBack}
      {mistakes.length === 0 && (
        <p className="text-[15px] leading-snug text-mute">Big slips from your own games are added here too, after you play or import one.</p>
      )}
    </Page>
  );
};

export const PuzzlesTab: React.FC<HomeProps> = (props) => {
  switch (props.place.segments.puzzles) {
    case 'rush':
      return <Rush {...props} />;
    case 'themes':
      return <Themes {...props} />;
    case 'weekly':
      return <BoardPanel {...props} />;
    case 'mistakes':
      return <Mistakes {...props} />;
    default:
      return <Solve {...props} />;
  }
};
