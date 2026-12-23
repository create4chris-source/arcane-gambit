import React, { lazy, Suspense, useState } from 'react';
import { Gold } from '../Art';
import horse from '../../art/scenes/horse.webp';
import { Check, Pawn } from '../icons';
import { FIRST_PUZZLE_MOTIF, getBasicsPath, type BasicsStepId } from '../../chess/basics';
import { BOT_TIERS } from '../../chess/bots';
import { getDojoDrillById } from '../../chess/dojo';
import { TRAP_GRIMOIRE_SPELLS } from '../../chess/grimoire';
import { buildLineLesson, getOpeningProgress } from '../../chess/repertoire';
import type { HomeProps } from './types';
import { List, Page, PlayButton, Row, Section, Scene } from './ui';

const HowToPlaySheet = lazy(() => import('../HowToPlaySheet').then((m) => ({ default: m.HowToPlaySheet })));

/** From the rules to beating the first bot, one numbered step at a time. */
export const BasicsPanel: React.FC<HomeProps> = (props) => {
  const { profile, todayKey, onGo, onPractise, onOpenDrill, onOpenLesson, onSelectBot, onStartGame, onPractiseMistakes, mistakes } = props;
  const [rulesOpen, setRulesOpen] = useState(false);
  const path = getBasicsPath(profile, todayKey);
  const next = path.find((s) => !s.done);
  const done = path.filter((s) => s.done).length;

  const playFirstBot = () => {
    onSelectBot(BOT_TIERS[0].id);
    onStartGame('bot', 'w', undefined, BOT_TIERS[0].id);
  };
  const start = (id: BasicsStepId) => {
    switch (id) {
      case 'rules':
        return setRulesOpen(true);
      case 'mate-one':
        return onPractise(FIRST_PUZZLE_MOTIF);
      case 'queen-mate':
        return onOpenDrill(getDojoDrillById('dojo-kq-mate'));
      case 'rook-mate':
        return onOpenDrill(getDojoDrillById('dojo-kr-box'));
      case 'four-move': {
        const lesson = TRAP_GRIMOIRE_SPELLS.find((t) => t.id === 'scholars-mate-crush');
        return lesson && onOpenLesson(lesson, 'learn');
      }
      case 'board':
        return onGo('learn', 'vision');
      case 'opening': {
        const at = getOpeningProgress('italian', profile.reviewPlan, todayKey).next;
        const lesson = buildLineLesson('italian', at?.index ?? 0);
        return lesson && onOpenLesson(lesson, at?.stage ?? 'learn');
      }
      case 'mistake':
        return mistakes.length > 0 ? onPractiseMistakes() : onGo('puzzles', 'mistakes');
      default:
        return playFirstBot();
    }
  };

  return (
    <Page
      scene={
        <Scene
          art={horse}
          focus="82% 50%"
          title={next ? 'From the rules to your first win' : 'You know the basics'}
          note={next ? 'Take the steps in order. Each one takes a few minutes.' : 'Every step is done. Openings, attacks and endgames are next.'}
          aside={`${done} of ${path.length}`}
        />
      }
      action={
        <PlayButton onClick={() => (next ? start(next.id) : onGo('learn', 'openings'))} testId="next-basics">
          {next ? next.title : 'Go on with openings'}
        </PlayButton>
      }
    >
      <section>
        <List>
          {path.map((step, i) => (
            <Row
              key={step.id}
              onClick={() => start(step.id)}
              testId={`basics-${step.id}`}
              selected={step.id === next?.id}
              lead={
                step.done ? (
                  <Gold of="check" label="Done" />
                ) : step.id === next?.id ? (
                  <Gold of="pawn" className="w-14 h-14" />
                ) : (
                  <span className="font-display text-[32px] font-bold leading-none tabular-nums text-mute">{i + 1}</span>
                )
              }
              title={step.title}
              detail={step.why}
              trail={!step.done && step.count && step.count.now > 0 ? `${step.count.now} of ${step.count.of}` : undefined}
            />
          ))}
        </List>
      </section>
      {rulesOpen && (
        <Suspense fallback={null}>
          <HowToPlaySheet
            open
            playLabel="Done"
            onRead={props.onRulesRead}
            onClose={() => setRulesOpen(false)}
            onPlay={() => setRulesOpen(false)}
          />
        </Suspense>
      )}
    </Page>
  );
};
