import React, { useMemo } from 'react';
import { Check, Crosshair, GraduationCap, Puzzle, Swords, type LucideIcon } from 'lucide-react';
import { getBotById, isMatchBot } from '../../chess/bots';
import { getBasicsPath } from '../../chess/basics';
import { findWeakMotif, pickTodayLesson } from '../../chess/today';
import { readToday, TODAY_PUZZLES } from '../../chess/todayRecord';
import type { HomeProps } from './types';
import { Bar, List, Page, PlayButton, Row, Section } from './ui';

export interface TodayTask {
  id: 'mistake' | 'puzzles' | 'lesson' | 'game';
  icon: LucideIcon;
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

  const first: TodayTask =
    waiting > 0 || record.mistakes > 0
      ? {
          id: 'mistake',
          icon: Crosshair,
          title: 'Fix one old mistake',
          detail: mistakes.length > 0 ? 'A position from your own game where a better move was there' : waiting > 0 ? 'A puzzle you got wrong before' : 'Done for today',
          done: record.mistakes > 0,
          start: () => (mistakes.length > 0 ? onPractiseMistakes() : waiting > 0 ? onRetryMissed() : onGo('puzzles', 'mistakes')),
        }
      : {
          id: 'mistake',
          icon: Crosshair,
          title: 'Solve the puzzle of the day',
          detail: 'Everyone gets the same one',
          done: dailySolvedToday,
          start: () => (dailyPuzzle ? onOpenPuzzle(dailyPuzzle, true) : onGo('puzzles', 'solve')),
        };
  const puzzles = Math.min(record.puzzles, TODAY_PUZZLES);
  const tasks: TodayTask[] = [
    first,
    {
      id: 'puzzles',
      icon: Puzzle,
      title: weak ? `Solve three puzzles: ${weak}` : 'Solve three puzzles',
      detail: puzzles > 0 && puzzles < TODAY_PUZZLES ? `${puzzles} of ${TODAY_PUZZLES} solved` : weak ? 'You miss this kind most often' : 'At your level',
      done: puzzles >= TODAY_PUZZLES,
      start: () => onPractise(weak),
    },
  ];
  if (lesson || record.lessons > 0) {
    tasks.push({
      id: 'lesson',
      icon: GraduationCap,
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
    icon: Swords,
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
      action={
        <PlayButton onClick={() => (next ? next.start() : onGo('play', 'bots'))} testId="today-next">
          {next ? next.title : 'Play another game'}
        </PlayButton>
      }
    >
      <Section
        title={next ? 'Your plan for today' : 'Done for today'}
        note={next ? 'About fifteen minutes, picked from what you need most. A new plan is ready every day.' : 'A little every day works best. A new plan is ready tomorrow.'}
        aside={`${done} of ${tasks.length}`}
      >
        <div className="mb-3">
          <Bar value={done} of={tasks.length} label={`${done} of ${tasks.length} done`} />
        </div>
        <List>
          {tasks.map((task) => (
            <Row
              key={task.id}
              onClick={task.start}
              testId={`today-${task.id}`}
              selected={task.id === next?.id}
              lead={
                <span className={`w-10 h-10 rounded-full grid place-items-center ${task.done ? 'bg-[#1E3A31] text-[#8CE8C2]' : 'bg-[#2A3249] text-[#F0D27A]'}`}>
                  {task.done ? <Check className="w-5 h-5" aria-label="Done" /> : <task.icon className="w-5 h-5" aria-hidden="true" />}
                </span>
              }
              title={task.title}
              detail={task.detail}
            />
          ))}
        </List>
      </Section>
      {basicsLeft > 0 && (
        <List>
          <Row
            onClick={() => onGo('learn', 'basics')}
            testId="today-basics"
            lead={
              <span className="w-10 h-10 rounded-full grid place-items-center bg-[#2A3249] text-[#F0D27A]">
                <GraduationCap className="w-5 h-5" aria-hidden="true" />
              </span>
            }
            title={profile.gamesPlayed === 0 ? 'New to chess? Start here' : 'The basics, step by step'}
            detail={`${basics.length - basicsLeft} of ${basics.length} steps done`}
          />
        </List>
      )}
    </Page>
  );
};
