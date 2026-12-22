import React, { useState } from 'react';
import { Check, Flame, Search } from 'lucide-react';
import {
  createPuzzleStartPosition,
  getPuzzlePlayerColor,
  getThemeProgress,
  LICHESS_MOTIF_NOTES,
} from '../../chess/puzzles';
import { RUSH_MODES } from '../../chess/rush';
import type { RushMode, TacticalPuzzle } from '../../chess/types';
import { MiniBoard } from '../MiniBoard';
import type { HomeProps } from './types';
import { Bar, Empty, List, Page, PlayButton, QUIET_BUTTON, Row, Section } from './ui';

const startFen = (puzzle: TacticalPuzzle) => createPuzzleStartPosition(puzzle).chess.fen();
const sideName = (puzzle: TacticalPuzzle) => (getPuzzlePlayerColor(puzzle) === 'w' ? 'White' : 'Black');

const Solve: React.FC<HomeProps> = ({ profile, dailyPuzzle, dailySolvedToday, activeStreak, onOpenPuzzle, onPractise }) => {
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
        note={dailyPuzzle ? `${sideName(dailyPuzzle)} to move and win. Rated ${dailyPuzzle.rating}.` : 'Getting it ready…'}
        aside={
          activeStreak > 0 ? (
            <span className="flex items-center gap-1 font-semibold text-[#F0D27A]">
              <Flame className="w-4 h-4" aria-hidden="true" /> {activeStreak} {activeStreak === 1 ? 'day' : 'days'}
            </span>
          ) : undefined
        }
      >
        <div className="mx-auto w-full max-w-[340px]">
          <button
            type="button"
            disabled={!dailyPuzzle}
            onClick={() => dailyPuzzle && onOpenPuzzle(dailyPuzzle, true)}
            aria-label={dailySolvedToday ? 'Look at today’s puzzle again' : 'Solve the puzzle of the day'}
            data-testid="daily-puzzle"
            className="ui-press block w-full aspect-square rounded-2xl overflow-hidden bg-[#141824] cursor-pointer disabled:cursor-default"
          >
            {dailyPuzzle && (
              <MiniBoard fen={startFen(dailyPuzzle)} orientation={getPuzzlePlayerColor(dailyPuzzle)} theme={theme} boardColor={boardColor} />
            )}
          </button>
          <button
            type="button"
            disabled={!dailyPuzzle}
            onClick={() => dailyPuzzle && onOpenPuzzle(dailyPuzzle, true)}
            className={`${QUIET_BUTTON} mt-3 w-full`}
          >
            {dailySolvedToday ? 'Look at it again' : 'Solve today’s puzzle'}
          </button>
        </div>
      </Section>
      <dl className="grid grid-cols-3 rounded-2xl bg-[#141824] py-3.5 text-center divide-x divide-white/[0.07]">
        {[
          ['Your rating', rated > 0 ? rating : 'New'],
          ['Solved', solvedIds.length],
          ['Best streak', bestStreak],
        ].map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse px-1">
            <dt className="text-[12px] text-[#9AA3B5]">{label}</dt>
            <dd className="text-[20px] font-bold tabular-nums text-[#F4EFE6]">{value}</dd>
          </div>
        ))}
      </dl>
    </Page>
  );
};

const Rush: React.FC<HomeProps> = ({ profile, onStartRush }) => {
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
                  <span className="block text-[20px] font-bold leading-tight text-[#F4EFE6]">{best[m.id]}</span>
                  <span className="text-[12px] text-[#9AA3B5]">best</span>
                </span>
              }
            />
          ))}
        </List>
      </Section>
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
          <p role="status" className="py-8 text-center text-[14px] text-[#9AA3B5]">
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
                    <span className="mt-2 block max-w-[220px]">
                      <Bar value={t.solved} of={t.total} label={`${t.solved} of ${t.total} solved`} />
                    </span>
                  </>
                }
                trail={
                  t.solved === t.total ? <Check className="w-5 h-5 text-[#8CE8C2]" aria-label="All solved" /> : `${t.solved}/${t.total}`
                }
              />
            ))}
          </List>
        )}
      </Section>
    </Page>
  );
};

const Mistakes: React.FC<HomeProps> = ({ profile, mistakes, onPractiseMistakes, matchHistory, onGo }) => {
  const { theme, boardColor } = profile.preferences;
  const first = mistakes[0];
  if (!first) {
    const played = matchHistory.length > 0;
    return (
      <Page>
        <Empty
          icon={played ? Check : Search}
          title={played ? 'No mistakes left to fix' : 'Your own mistakes appear here'}
          action={
            <button type="button" onClick={() => onGo(played ? 'play' : 'you', played ? 'bots' : 'games')} className={QUIET_BUTTON}>
              {played ? 'Play another game' : 'Import a game'}
            </button>
          }
        >
          {played
            ? 'Play or import another game and any big slips in it will turn into puzzles.'
            : 'After a game, every big slip becomes a puzzle where you find the better move. You can also import games from chess.com or Lichess.'}
        </Empty>
      </Page>
    );
  }
  return (
    <Page
      action={
        <PlayButton onClick={onPractiseMistakes} testId="practise-mistakes">
          Fix {mistakes.length === 1 ? 'this mistake' : `${mistakes.length} mistakes`}
        </PlayButton>
      }
    >
      <Section
        title="Positions from your own games"
        note="You went wrong here. Find a better move and the position leaves the list."
        aside={`${mistakes.length} left`}
      >
        <button
          type="button"
          onClick={onPractiseMistakes}
          aria-label="Fix the first mistake"
          className="ui-press mx-auto block w-full max-w-[340px] rounded-2xl overflow-hidden cursor-pointer"
        >
          <MiniBoard fen={startFen(first)} orientation={getPuzzlePlayerColor(first)} theme={theme} boardColor={boardColor} />
        </button>
      </Section>
    </Page>
  );
};

export const PuzzlesTab: React.FC<HomeProps> = (props) => {
  switch (props.place.segments.puzzles) {
    case 'rush':
      return <Rush {...props} />;
    case 'themes':
      return <Themes {...props} />;
    case 'mistakes':
      return <Mistakes {...props} />;
    default:
      return <Solve {...props} />;
  }
};
