import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check, CalendarClock } from '../icons';
import { Chess } from 'chess.js';
import {
  buildLineLesson,
  getLineKey,
  getOpeningLines,
  getOpeningPlan,
  getOpeningProgress,
  getStartedOpenings,
  OPENING_GROUPS,
  OPENING_PLANS,
  type OpeningLine,
  type OpeningPlan,
} from '../../chess/repertoire';
import { comesBackIn, isKnown } from '../../chess/spacing';
import { useBackLayer } from '../../services/backButton';
import { MiniBoard } from '../MiniBoard';
import type { HomeProps } from './types';
import { Bar, List, Page, PlayButton, QUIET_BUTTON, Row, Section } from './ui';

/** The position that gives an opening its look: where all its lines still agree. */
function openingFen(id: string): string {
  const lines = getOpeningLines(id).map((l) => l.m.split(' '));
  const chess = new Chess();
  for (let i = 0; i < 6 && lines.length > 0; i++) {
    const counts = new Map<string, number>();
    for (const line of lines) if (line[i] && line.slice(0, i).join() === chess.history().join()) counts.set(line[i], (counts.get(line[i]) ?? 0) + 1);
    const [best] = [...counts].sort((a, b) => b[1] - a[1]);
    if (!best || best[1] < lines.length / 2) break;
    chess.move(best[0]);
  }
  return chess.fen();
}
const fens = new Map<string, string>();
const getFen = (id: string): string => {
  if (!fens.has(id)) fens.set(id, openingFen(id));
  return fens.get(id)!;
};

/** Moves with their numbers: "1.e4 e5 2.Nf3". */
const written = (moves: string[], from = 0): string =>
  moves
    .slice(from)
    .map((san, i) => {
      const ply = from + i;
      return ply % 2 === 0 ? `${ply / 2 + 1}.${san}` : i === 0 ? `${(ply + 1) / 2}…${san}` : san;
    })
    .join(' ');

/** Where a line leaves the ones that come before it. */
function branchPoint(lines: OpeningLine[], index: number): number {
  const moves = lines[index].m.split(' ');
  let shared = 0;
  for (const other of lines.slice(0, index)) {
    const others = other.m.split(' ');
    let i = 0;
    while (i < moves.length && moves[i] === others[i]) i++;
    shared = Math.max(shared, i);
  }
  return shared;
}

const OpeningPage: React.FC<HomeProps & { opening: OpeningPlan; onBack: () => void }> = ({ opening, onBack, profile, todayKey, onOpenLesson }) => {
  const lines = getOpeningLines(opening.id);
  const { reviewPlan, preferences } = profile;
  const progress = getOpeningProgress(opening.id, reviewPlan, todayKey);
  useBackLayer(true, onBack);
  const open = (index: number, stage: 'learn' | 'cast') => {
    const lesson = buildLineLesson(opening.id, index);
    if (lesson) onOpenLesson(lesson, stage);
  };
  const { next } = progress;
  return (
    <Page
      action={
        <PlayButton onClick={() => (next ? open(next.index, next.stage) : open(0, 'cast'))} testId="train-opening">
          {!next
            ? 'Practise the first line again'
            : next.stage === 'learn'
              ? progress.learned === 0
                ? 'Learn the first line'
                : 'Learn the next line'
              : progress.due === 1
                ? 'Repeat 1 line'
                : `Repeat ${progress.due} lines`}
        </PlayButton>
      }
    >
      <div>
        <button type="button" onClick={onBack} data-testid="openings-back" className={QUIET_BUTTON}>
          <ArrowLeft className="w-5 h-5" aria-hidden="true" /> All openings
        </button>
        <div className="bleed mt-3 grid grid-cols-[156px_1fr] sm:grid-cols-[280px_1fr] gap-x-4 sm:gap-x-6 gap-y-4 items-start">
          <div className="sm:row-span-3 overflow-hidden">
            <MiniBoard fen={getFen(opening.id)} orientation={opening.side} theme={preferences.theme} boardColor={preferences.boardColor} />
          </div>
          <div className="min-w-0 pr-4">
            <h1 className="font-display text-[25px] sm:text-[32px] font-bold leading-[1.05] text-ivory text-balance">{opening.title}</h1>
            <p className="mt-1.5 text-[16px] font-semibold leading-tight text-soft">{opening.moves}</p>
            </div>
          <p className="col-span-2 sm:col-span-1 px-4 sm:px-0 text-[17px] leading-snug text-ivory">{opening.hook}</p>
          <div className="col-span-2 sm:col-span-1 sm:col-start-2 px-4 sm:px-0">
            <h2 className="text-[17px] font-semibold text-ivory">What to aim for</h2>
            <ul className="mt-1.5 space-y-1.5 text-[16px] leading-snug text-soft list-[square] pl-5 marker:text-sand">
              {opening.ideas.map((idea) => (
                <li key={idea}>{idea}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <Section
        title="Lines"
        note="The replies people play most, counted from 243,000 Lichess games. Each line is shown once, then you play it from memory."
        aside={`${progress.learned} of ${progress.total} learned`}
      >
        <List>
          {lines.map((line, index) => {
            const item = reviewPlan[getLineKey(opening.id, line)];
            const from = index === 0 ? 0 : branchPoint(lines, index);
            const back = comesBackIn(item, todayKey);
            const due = progress.next?.stage === 'cast' && item && !isKnown(item) && item.due <= todayKey;
            return (
              <Row
                key={line.m}
                onClick={() => open(index, item ? 'cast' : 'learn')}
                testId={`line-${index}`}
                title={<span className="tabular-nums">{written(line.m.split(' '), Math.max(0, from - (from % 2)))}</span>}
                detail={
                  !item
                    ? 'New'
                    : due
                      ? 'Up again today'
                      : back === 0
                        ? 'You know this one'
                        : back === 1
                          ? 'Comes back tomorrow'
                          : `Comes back in ${back} days`
                }
                trail={
                  due ? (
                    <CalendarClock className="w-6 h-6 text-ivory" aria-hidden="true" />
                  ) : item && item.step > 0 ? (
                    <Check className="w-7 h-7 text-win" aria-hidden="true" />
                  ) : undefined
                }
              />
            );
          })}
        </List>
      </Section>
    </Page>
  );
};

/** The opening on screen survives a lesson, so coming back lands in the same place. */
let lastOpening: string | null = null;

export const OpeningsPanel: React.FC<HomeProps> = (props) => {
  const { profile, todayKey, onOpenLesson } = props;
  const [openId, setOpenId] = useState<string | null>(lastOpening);
  const show = (id: string | null) => {
    lastOpening = id;
    setOpenId(id);
  };
  const started = useMemo(() => getStartedOpenings(profile.reviewPlan, todayKey), [profile.reviewPlan, todayKey]);
  const opening = openId ? getOpeningPlan(openId) : undefined;
  if (opening) return <OpeningPage {...props} opening={opening} onBack={() => show(null)} />;

  const { theme, boardColor } = profile.preferences;
  const due = started.reduce((sum, s) => sum + s.progress.due, 0);
  const current = started.find((s) => s.progress.next) ?? null;
  const row = (plan: OpeningPlan) => {
    const progress = getOpeningProgress(plan.id, profile.reviewPlan, todayKey);
    return (
      <Row
        key={plan.id}
        onClick={() => show(plan.id)}
        testId={`opening-${plan.id}`}
        lead={<MiniBoard fen={getFen(plan.id)} orientation={plan.side} theme={theme} boardColor={boardColor} size={72} />}
        title={plan.title}
        detail={
          <>
            <span className="line-clamp-2">{plan.hook}</span>
            {progress.learned > 0 && (
              <span className="mt-1.5 flex items-center gap-2 text-[14px] tabular-nums text-soft">
                <span className="w-20 shrink-0">
                  <Bar value={progress.learned} of={progress.total} label={`${progress.learned} of ${progress.total} lines learned`} />
                </span>
                {progress.due > 0 ? `${progress.due} up again today` : `${progress.learned} of ${progress.total} lines`}
              </span>
            )}
          </>
        }
      />
    );
  };
  return (
    <Page
      action={
        current && (
          <PlayButton
            onClick={() => {
              const lesson = buildLineLesson(current.opening.id, current.progress.next!.index);
              if (lesson) onOpenLesson(lesson, current.progress.next!.stage);
            }}
            testId="continue-opening"
          >
            {current.progress.due > 0 ? `Repeat ${due} ${due === 1 ? 'line' : 'lines'}` : `Next line: ${current.opening.title}`}
          </PlayButton>
        )
      }
    >
      {OPENING_GROUPS.map((group) => (
        <Section key={group.id} title={group.title} note={group.note}>
          <List>{OPENING_PLANS.filter((o) => o.group === group.id).map(row)}</List>
        </Section>
      ))}
    </Page>
  );
};
