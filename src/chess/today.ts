import { ENDGAME_DOJO_DRILLS } from './dojo';
import { TRAP_GRIMOIRE_SPELLS } from './grimoire';
import { CURATED_PUZZLES, LICHESS_MOTIF_NOTES } from './puzzles';
import { buildLineLesson, getStartedOpenings } from './repertoire';
import type { EndgameDrill, GrimoireStage, PlayerProfile, TrapSpell } from './types';

/** The kind of puzzle that goes wrong most, once two or more of a kind have. */
export function findWeakMotif(missedIds: string[]): string | null {
  const recent = new Set(missedIds.slice(-60));
  const counts = new Map<string, number>();
  for (const p of CURATED_PUZZLES) {
    if (recent.has(p.id) && p.motif in LICHESS_MOTIF_NOTES) counts.set(p.motif, (counts.get(p.motif) ?? 0) + 1);
  }
  const [worst] = [...counts].sort((a, b) => b[1] - a[1]);
  return worst && worst[1] >= 2 ? worst[0] : null;
}

export type TodayLesson =
  | { kind: 'line'; lesson: TrapSpell; stage: GrimoireStage; repeat: boolean }
  | { kind: 'lesson'; lesson: TrapSpell; stage: GrimoireStage }
  | { kind: 'drill'; drill: EndgameDrill };

/** One short thing to learn: a line that is due, or else the next step of what was begun. */
export function pickTodayLesson(profile: PlayerProfile, today: string): TodayLesson | null {
  const started = getStartedOpenings(profile.reviewPlan, today);
  const open = started.find((s) => s.progress.due > 0) ?? started.find((s) => s.progress.next);
  const day = Number(today.slice(-2));
  // New lines and other lessons take turns, but a line that is due always comes first
  if (open && (open.progress.due > 0 || day % 2 === 0)) {
    const lesson = buildLineLesson(open.opening.id, open.progress.next!.index);
    if (lesson) return { kind: 'line', lesson, stage: open.progress.next!.stage, repeat: open.progress.due > 0 };
  }
  const drill = ENDGAME_DOJO_DRILLS.find((d) => !profile.dojoProgress[d.id]);
  const lesson = TRAP_GRIMOIRE_SPELLS.find((t) => !profile.grimoireProgress[t.id]?.mastered);
  if (drill && (day % 3 === 0 || !lesson)) return { kind: 'drill', drill };
  if (lesson) return { kind: 'lesson', lesson, stage: profile.grimoireProgress[lesson.id]?.learned ? 'cast' : 'learn' };
  if (!open?.progress.next) return null;
  const line = buildLineLesson(open.opening.id, open.progress.next.index);
  return line && { kind: 'line', lesson: line, stage: open.progress.next.stage, repeat: false };
}
