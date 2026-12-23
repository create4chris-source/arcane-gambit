import React, { useState } from 'react';
import { Check, Star } from 'lucide-react';
import { Chess, type Color } from 'chess.js';
import { ENDGAME_DOJO_DRILLS, getTotalDojoStars, MAX_DOJO_STARS } from '../../chess/dojo';
import { getMasteredTrapCount, TOTAL_GRIMOIRE_SPELLS, TRAP_GRIMOIRE_SPELLS } from '../../chess/grimoire';
import type { GrimoireSection, TrapSpell } from '../../chess/types';
import { MiniBoard } from '../MiniBoard';
import { BasicsPanel } from './BasicsPanel';
import { OpeningsPanel } from './OpeningsPanel';
import type { HomeProps } from './types';
import { Choice, List, Page, PlayButton, Row, Section } from './ui';
import { VisionTrainer } from './VisionTrainer';

const pictures = new Map<string, string>();
/** The position the lesson ends in, which is what people recognise it by. */
function lessonPicture(lesson: TrapSpell): string {
  let fen = pictures.get(lesson.id);
  if (!fen) {
    const chess = lesson.startFen ? new Chess(lesson.startFen) : new Chess();
    for (const { uci } of lesson.steps) chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    fen = chess.fen();
    pictures.set(lesson.id, fen);
  }
  return fen;
}

/** Where each opening trap belongs, by its first moves. */
const GROUPS: { title: string; has: (first: string, reply: string) => boolean }[] = [
  { title: 'After 1.e4 e5', has: (first, reply) => first === 'e2e4' && reply === 'e7e5' },
  { title: 'Other replies to 1.e4', has: (first, reply) => first === 'e2e4' && reply !== 'e7e5' },
  { title: 'After 1.d4', has: (first) => first === 'd2d4' },
  { title: 'Other first moves', has: (first) => first !== 'e2e4' && first !== 'd2d4' },
];

type Filter = 'all' | Color;
const Lessons: React.FC<HomeProps & { section: GrimoireSection }> = ({ section, profile, onOpenLesson, onGo }) => {
  const [filter, setFilter] = useState<Filter>('all');
  const { theme, boardColor } = profile.preferences;
  const all = TRAP_GRIMOIRE_SPELLS.filter((t) => t.section === section);
  const progress = profile.grimoireProgress;
  const shown = all.filter((t) => filter === 'all' || t.playsAs === filter);
  const next = shown.find((t) => !progress[t.id]?.mastered) ?? shown[0];
  const nextStage = progress[next?.id]?.learned ? 'cast' : 'learn';
  const groups =
    section === 'opening'
      ? GROUPS.map(({ title, has }) => ({ title, lessons: shown.filter((t) => has(t.steps[0].uci, t.steps[1].uci)) })).filter((g) => g.lessons.length > 0)
      : [{ title: '', lessons: shown }];
  const renderLesson = (lesson: TrapSpell) => {
    const record = progress[lesson.id];
    return (
      <Row
        key={lesson.id}
        onClick={() => onOpenLesson(lesson, record?.learned && !record.mastered ? 'cast' : 'learn')}
        testId={`lesson-${lesson.id}`}
        lead={<MiniBoard fen={lessonPicture(lesson)} orientation={lesson.playsAs} theme={theme} boardColor={boardColor} size={76} />}
        title={lesson.title}
        detail={
          <>
            <span className="line-clamp-2">{lesson.hook}</span>
            <span className="mt-1 block text-[12px] text-[#C8CFDC]">
              {lesson.playsAs === 'w' ? 'White' : 'Black'}, {lesson.moveCount} moves
              {record?.learned && !record.mastered && ', now play it from memory'}
            </span>
          </>
        }
        trail={record?.mastered ? <Check className="w-5 h-5 text-[#8CE8C2]" aria-label="Mastered" /> : undefined}
      />
    );
  };
  return (
    <Page
      action={
        next && (
          <PlayButton onClick={() => onOpenLesson(next, nextStage)} testId="next-lesson">
            {nextStage === 'learn' ? 'Learn' : 'Play from memory'}: {next.title}
          </PlayButton>
        )
      }
    >
      <Section
        title={section === 'opening' ? 'Opening traps' : 'Ways to attack the king'}
        note="First you are shown each move and why. Then you play it from memory."
        aside={`${all.filter((t) => progress[t.id]?.mastered).length} of ${all.length}`}
      >
        <div className="mb-3">
          <Choice
            label="Show lessons for"
            value={filter}
            options={[
              { id: 'all', label: 'All' },
              { id: 'w', label: 'As White' },
              { id: 'b', label: 'As Black' },
            ]}
            onChange={setFilter}
          />
        </div>
        <div className="space-y-5">
          {groups.map((group) => (
            <div key={group.title}>
              {group.title && (
                <h3 className="mb-2 flex items-baseline justify-between text-[14px] font-semibold text-[#C8CFDC]">
                  <span>{group.title}</span>
                  <span className="text-[13px] font-normal tabular-nums text-[#9AA3B5]">{group.lessons.length}</span>
                </h3>
              )}
              <List>{group.lessons.map(renderLesson)}</List>
            </div>
          ))}
        </div>
      </Section>
      {section === 'attack' && (
        <p className="text-[13px] text-[#9AA3B5]">
          {getMasteredTrapCount(progress)} of {TOTAL_GRIMOIRE_SPELLS} lessons mastered, opening traps included.{' '}
          <button type="button" onClick={() => onGo('learn', 'traps')} className="min-h-[44px] font-semibold text-[#F0D27A] cursor-pointer">
            See the traps
          </button>
        </p>
      )}
    </Page>
  );
};

const CATEGORY_NAMES: Record<string, string> = {
  Checkmate: 'Basic checkmates',
  'Pawn Endgame': 'Pawns',
  'Rook Endgame': 'Rooks',
  'Queen Endgame': 'Queens',
  'Bishop Endgame': 'Bishops',
};
const CATEGORIES = [...new Set(ENDGAME_DOJO_DRILLS.map((d) => d.category))];

const Endgames: React.FC<HomeProps> = ({ profile, onOpenDrill }) => {
  const { dojoProgress, preferences } = profile;
  const next = ENDGAME_DOJO_DRILLS.find((d) => !dojoProgress[d.id]) ?? ENDGAME_DOJO_DRILLS.find((d) => dojoProgress[d.id]?.stars < 3);
  return (
    <Page
      action={
        next && (
          <PlayButton onClick={() => onOpenDrill(next)} testId="next-drill">
            Next: {next.title}
          </PlayButton>
        )
      }
    >
      {CATEGORIES.map((category, i) => (
        <Section
          key={category}
          title={CATEGORY_NAMES[category] ?? category}
          note={i === 0 ? 'Play each ending out against the engine. Fewer moves earn more stars.' : undefined}
          aside={i === 0 ? `${getTotalDojoStars(dojoProgress)} of ${MAX_DOJO_STARS} stars` : undefined}
        >
          <List>
            {ENDGAME_DOJO_DRILLS.filter((d) => d.category === category).map((drill) => {
              const stars = dojoProgress[drill.id]?.stars ?? 0;
              return (
                <Row
                  key={drill.id}
                  onClick={() => onOpenDrill(drill)}
                  testId={`drill-${drill.id}`}
                  lead={
                    <MiniBoard
                      fen={drill.fen}
                      orientation={drill.playerColor}
                      theme={preferences.theme}
                      boardColor={preferences.boardColor}
                      size={64}
                    />
                  }
                  title={drill.title}
                  detail={<span className="line-clamp-2">{drill.subtitle}</span>}
                  trail={
                    <span className="flex" role="img" aria-label={`${stars} of 3 stars`}>
                      {[1, 2, 3].map((n) => (
                        <Star key={n} className={`w-4 h-4 ${n <= stars ? 'text-[#E8C967] fill-[#E8C967]' : 'text-white/25'}`} />
                      ))}
                    </span>
                  }
                />
              );
            })}
          </List>
        </Section>
      ))}
    </Page>
  );
};

export const LearnTab: React.FC<HomeProps> = (props) => {
  switch (props.place.segments.learn) {
    case 'basics':
      return <BasicsPanel {...props} />;
    case 'traps':
      return <Lessons key="opening" {...props} section="opening" />;
    case 'attacks':
      return <Lessons key="attack" {...props} section="attack" />;
    case 'endgames':
      return <Endgames {...props} />;
    case 'vision':
      return <VisionTrainer {...props} />;
    default:
      return <OpeningsPanel {...props} />;
  }
};
