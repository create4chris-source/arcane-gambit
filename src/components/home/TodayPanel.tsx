import React, { useMemo } from 'react';
import { Gold, type GoldName } from '../Art';
import march from '../../art/scenes/march.webp';
import { getBotById, isMatchBot } from '../../chess/bots';
import { getBasicsPath } from '../../chess/basics';
import { findWeakMotif, pickTodayLesson } from '../../chess/today';
import { isDailyTooHard } from '../../chess/puzzles';
import { readToday, TODAY_PUZZLES } from '../../chess/todayRecord';
import type { HomeProps } from './types';
import { List, Page, PawnPath, PlayButton, Row, Scene } from './ui';

export interface TodayTask {
  id: 'mistake' | 'puzzles' | 'lesson' | 'game';
  icon: GoldName;
  title: string;
  detail: string;
  done: boolean;
  start: () => void;
}

/** Ten to twenty minutes that fit what this player needs: an old mistake, a few puzzles, a lesson, a game. */
export function useTodayPlan(props: HomeProps): TodayTask[] {
  const { profile, todayKey, mistakes, missedPuzzles, onPractiseMistakes, onRetryMissed, dailyPuzzle, dailySolvedToday, onOpenPuzzle } = props;
  const { onPractise, onOpenLesson, onOpenDrill, onStartGame, botId, playerColor, onGo } = props;
  const lesson = useMemo(() => pickTodayLesson(profile, todayKey), [profile, todayKey]);
  const weak = useMemo(() => findWeakMotif(profile.puzzleStats.missedIds), [profile.puzzleStats.missedIds]);
  const record = readToday(profile.today, todayKey);
  const bot = getBotById(botId);
  const waiting = mistakes.length + missedPuzzles.due.length;

  const first: TodayTask | null =
    waiting > 0 || record.mistakes > 0
      ? {
          id: 'mistake',
          icon: 'target',
          title: 'Fix one old mistake',
          detail: mistakes.length > 0 ? 'A position from your own game where a better move was there' : waiting > 0 ? 'A puzzle you got wrong before' : 'Done for today',
          done: record.mistakes > 0,
          start: () => (mistakes.length > 0 ? onPractiseMistakes() : waiting > 0 ? onRetryMissed() : onGo('puzzles', 'mistakes')),
        }
      : dailyPuzzle && !dailySolvedToday && isDailyTooHard(dailyPuzzle, profile.puzzleStats)
        ? null
        : {
          id: 'mistake',
          icon: 'target',
          title: 'Solve the puzzle of the day',
          detail: 'Everyone gets the same one',
          done: dailySolvedToday,
          start: () => (dailyPuzzle ? onOpenPuzzle(dailyPuzzle, true) : onGo('puzzles', 'solve')),
        };
  const puzzles = Math.min(record.puzzles, TODAY_PUZZLES);
  const tasks: TodayTask[] = [
    ...(first ? [first] : []),
    {
      id: 'puzzles',
      icon: 'puzzle',
      title: weak ? `Solve three puzzles: ${weak}` : 'Solve three puzzles',
      detail: puzzles > 0 && puzzles < TODAY_PUZZLES ? `${puzzles} of ${TODAY_PUZZLES} solved` : weak ? 'You miss this kind most often' : 'At your level',
      done: puzzles >= TODAY_PUZZLES,
      start: () => onPractise(weak),
    },
  ];
  if (lesson || record.lessons > 0) {
    tasks.push({
      id: 'lesson',
      icon: 'book',
      title:
        lesson?.kind === 'line'
          ? `${lesson.repeat ? 'Repeat a line' : 'Learn a line'}: ${lesson.lesson.title}`
          : lesson?.kind === 'drill'
            ? `Play an ending: ${lesson.drill.title}`
            : lesson
              ? `Learn: ${lesson.lesson.title}`
              : 'One short lesson',
      detail: lesson?.kind === 'line' && lesson.repeat ? 'It is time to see if you still know it' : 'A few minutes',
      done: record.lessons > 0,
      start: () => {
        if (!lesson) onGo('learn');
        else if (lesson.kind === 'drill') onOpenDrill(lesson.drill);
        else onOpenLesson(lesson.lesson, lesson.stage);
      },
    });
  }
  tasks.push({
    id: 'game',
    icon: 'knight',
    title: 'Play one game',
    detail: `Against ${isMatchBot(botId) ? `a bot at level ${bot.elo}` : bot.name}, or anyone else`,
    done: record.games > 0,
    start: () => onStartGame('bot', playerColor),
  });
  return tasks;
}

export const TodayPanel: React.FC<HomeProps> = (props) => {
  const tasks = useTodayPlan(props);
  const { profile, todayKey, onGo } = props;
  const next = tasks.find((t) => !t.done);
  const done = tasks.filter((t) => t.done).length;
  const basics = getBasicsPath(profile, todayKey);
  const basicsLeft = basics.filter((s) => !s.done).length;
  return (
    <Page
      scene={
        <Scene
          art={march}
          focus="60% 40%"
          title={next ? 'Your plan for today' : 'Done for today'}
          note={next ? 'About fifteen minutes, picked from what you need most. A new plan is ready every day.' : 'A little every day works best. A new plan is ready tomorrow.'}
          aside={`${done} of ${tasks.length}`}
        />
      }
      action={
        <PlayButton onClick={() => (next ? next.start() : onGo('play', 'bots'))} testId="today-next">
          {next ? next.title : 'Play another game'}
        </PlayButton>
      }
    >
      <section className="space-y-5">
        <PawnPath value={done} of={tasks.length} label={`${done} of ${tasks.length} done`} />
        <List>
          {tasks.map((task) => (
            <Row
              key={task.id}
              onClick={task.start}
              testId={`today-${task.id}`}
              selected={task.id === next?.id}
              lead={
                task.done ? <Gold of="check" label="Done" /> : <Gold of={task.icon} />
              }
              title={task.title}
              detail={task.detail}
            />
          ))}
        </List>
      </section>
      {basicsLeft > 0 && (
        <List>
          <Row
            onClick={() => onGo('learn', 'basics')}
            testId="today-basics"
            lead={
              <Gold of="book" />
            }
            title={profile.gamesPlayed === 0 ? 'New to chess? Start here' : 'The basics, step by step'}
            detail={`${basics.length - basicsLeft} of ${basics.length} steps done`}
          />
        </List>
      )}
    </Page>
  );
};
