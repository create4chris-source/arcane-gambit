import { Chess, type Color } from 'chess.js';
import openingLines from './openingLines.json';
import { describeOpeningMove } from './openingNotes';
import { isDue, isKnown, review } from './spacing';
import { noteToday } from './todayRecord';
import type { PlayerProfile, ReviewPlan, TrapSpell, TrapStep } from './types';

export interface OpeningPlan {
  id: string;
  side: Color;
  group: 'white' | 'white-replies' | 'black-e4' | 'black-d4';
  title: string;
  /** The first moves, written out. */
  moves: string;
  /** Who it suits. */
  hook: string;
  /** What to aim for once the lines run out. */
  ideas: string[];
}

export const OPENING_GROUPS: { id: OpeningPlan['group']; title: string; note: string }[] = [
  { id: 'white', title: 'As White', note: 'Pick one to begin with. The Italian and the London are the easiest to start with.' },
  { id: 'white-replies', title: 'As White, when Black avoids 1…e5', note: 'You need these if you start with the king’s pawn.' },
  { id: 'black-e4', title: 'As Black against 1.e4', note: 'Pick one. This is what you will meet most often.' },
  { id: 'black-d4', title: 'As Black against 1.d4', note: 'Pick one of these too, and you have an answer to nearly everything.' },
];

export const OPENING_PLANS: OpeningPlan[] = [
  {
    id: 'italian', side: 'w', group: 'white', title: 'Italian Game', moves: '1.e4 e5 2.Nf3 Nc6 3.Bc4',
    hook: 'Quick development and a safe king. A good first opening.',
    ideas: ['Castle early, then play d4 when it is well prepared.', 'The bishop on c4 looks at f7, the weakest square near Black’s king.', 'A knight often travels d2, f1, g3 to join the attack.'],
  },
  {
    id: 'london', side: 'w', group: 'white', title: 'London System', moves: '1.d4 and 2.Bf4',
    hook: 'The same calm set-up against almost everything.',
    ideas: ['Bring the dark bishop out before you play e3.', 'Pawns on d4, e3 and c3 hold the centre together.', 'A knight on e5 is the start of most attacks.'],
  },
  {
    id: 'queens-gambit', side: 'w', group: 'white', title: 'Queen’s Gambit', moves: '1.d4 d5 2.c4',
    hook: 'Fight for the centre with a pawn Black cannot really keep.',
    ideas: ['If Black takes on c4, you get the pawn back and own the centre.', 'Rooks belong on c1 and d1.', 'Pressure on d5 is what the opening is about.'],
  },
  {
    id: 'scotch', side: 'w', group: 'white', title: 'Scotch Game', moves: '1.e4 e5 2.Nf3 Nc6 3.d4',
    hook: 'Open the centre at once and play for activity.',
    ideas: ['Your pieces get out fast, so look for quick threats.', 'The queen or a bishop often supports the knight on d4.', 'Castle before the centre opens any further.'],
  },
  {
    id: 'vienna', side: 'w', group: 'white', title: 'Vienna Game', moves: '1.e4 e5 2.Nc3',
    hook: 'Fewer people know it, and it can turn into a fierce attack with f4.',
    ideas: ['The f4 push opens lines towards the black king.', 'The bishop usually goes to c4.', 'Do not rush if Black answers with d5. Finish your development.'],
  },
  {
    id: 'ruy-lopez', side: 'w', group: 'white', title: 'Ruy Lopez', moves: '1.e4 e5 2.Nf3 Nc6 3.Bb5',
    hook: 'The classic. Slow pressure that champions still use.',
    ideas: ['The bishop leans on the knight that guards e5.', 'Prepare d4 with c3 and a rook on e1.', 'Keep the bishop. It is worth walking back to a4 and c2.'],
  },
  {
    id: 'anti-sicilian', side: 'w', group: 'white-replies', title: 'Against the Sicilian', moves: '1.e4 c5 2.c3',
    hook: 'A sound way around the mountain of Sicilian theory.',
    ideas: ['c3 prepares d4, so you get a broad pawn centre.', 'If the d-pawns come off, your pieces are the more active ones.', 'Push e5 when it chases the knight from f6.'],
  },
  {
    id: 'anti-french', side: 'w', group: 'white-replies', title: 'Against the French', moves: '1.e4 e6 2.d4 d5 3.e5',
    hook: 'Take space and make Black’s light bishop suffer.',
    ideas: ['Guard d4 with c3 and a knight. It is Black’s target.', 'You have more room on the king’s side, so attack there.', 'Trade pieces only when it helps you hold the centre.'],
  },
  {
    id: 'anti-caro', side: 'w', group: 'white-replies', title: 'Against the Caro-Kann', moves: '1.e4 c6 2.d4 d5 3.e5',
    hook: 'Gain space first and develop behind it.',
    ideas: ['Black’s bishop comes out to f5. You can chase it or trade it.', 'Your pawn on e5 keeps the knight away from f6.', 'Develop calmly. The extra space does not go away.'],
  },
  {
    id: 'anti-scandinavian', side: 'w', group: 'white-replies', title: 'Against the Scandinavian', moves: '1.e4 d5 2.exd5',
    hook: 'Win time by attacking the queen when it comes out early.',
    ideas: ['Each attack on the queen brings out one of your pieces.', 'Take the centre with d4.', 'Castle, then look for ways to open the game.'],
  },
  {
    id: 'e4-e5', side: 'b', group: 'black-e4', title: 'Classical 1…e5', moves: '1.e4 e5',
    hook: 'Meet the centre with the centre. A good first defence.',
    ideas: ['Bring out both knights and castle quickly.', 'Watch f7. Early attacks usually aim there.', 'Free your game with d5 when you can.'],
  },
  {
    id: 'caro-kann', side: 'b', group: 'black-e4', title: 'Caro-Kann', moves: '1.e4 c6 2.d4 d5',
    hook: 'Very solid, and the light bishop gets out.',
    ideas: ['Bring the bishop to f5 or g4 before you play e6.', 'Strike at the centre with c5 once you have developed.', 'Endings are usually fine for you.'],
  },
  {
    id: 'french', side: 'b', group: 'black-e4', title: 'French Defence', moves: '1.e4 e6 2.d4 d5',
    hook: 'A closed fight where you attack White’s centre.',
    ideas: ['Hit d4 with c5, Nc6 and Qb6.', 'The bishop on c8 is slow. Try to trade it.', 'f6 breaks up the white centre later on.'],
  },
  {
    id: 'sicilian-dragon', side: 'b', group: 'black-e4', title: 'Sicilian Dragon', moves: '1.e4 c5 2.Nf3 d6 with g6',
    hook: 'Sharp and full of attacks. For players who like a fight.',
    ideas: ['The bishop on g7 is your best piece. Do not give it away cheaply.', 'Use the half-open c-file for your rook.', 'If White castles on the queen’s side, attack there fast.'],
  },
  {
    id: 'scandinavian', side: 'b', group: 'black-e4', title: 'Scandinavian', moves: '1.e4 d5',
    hook: 'You choose the opening from move one. Little to learn.',
    ideas: ['Keep the queen on a5 or d6, out of the way of the knights.', 'Bring the light bishop out, then play e6 and c6.', 'c6 gives the queen a way back.'],
  },
  {
    id: 'queens-gambit-declined', side: 'b', group: 'black-d4', title: 'Queen’s Gambit Declined', moves: '1.d4 d5 2.c4 e6',
    hook: 'Hold the centre and develop. Hard to break.',
    ideas: ['Nf6, Be7 and castling come first.', 'Free your game with c5 or by taking on c4 at the right time.', 'The bishop on c8 often goes to b7.'],
  },
  {
    id: 'kings-indian', side: 'b', group: 'black-d4', title: 'King’s Indian', moves: '1.d4 Nf6 2.c4 g6',
    hook: 'Let White have the centre, then hit back.',
    ideas: ['Castle first, then strike with e5 or c5.', 'When the centre is closed, push f5 and attack the king.', 'The bishop on g7 comes alive once the centre opens.'],
  },
];

export interface OpeningLine {
  /** Moves in SAN. */
  m: string;
  /** How many of 1000 games with this opening go this way. */
  w: number;
  /** Where it leaves the player, in centipawns. */
  e: number;
  /** For each move the other side chose, how many of 100 players choose it. */
  p: number[];
}

const LINES = openingLines as Record<string, OpeningLine[]>;

export const getOpeningPlan = (id: string): OpeningPlan | undefined => OPENING_PLANS.find((o) => o.id === id);
export const getOpeningLines = (id: string): OpeningLine[] => LINES[id] ?? [];
export const getLineKey = (openingId: string, line: OpeningLine): string => `line:${openingId}:${line.m.replaceAll(' ', '')}`;

export interface OpeningProgress {
  total: number;
  /** Lines played from memory at least once. */
  learned: number;
  known: number;
  /** Learned lines that are up again today. */
  due: number;
  /** What to train now, and whether it is shown first or asked at once. Null when nothing is due. */
  next: { index: number; stage: 'learn' | 'cast' } | null;
}

export function getOpeningProgress(openingId: string, plan: ReviewPlan, today: string): OpeningProgress {
  const lines = getOpeningLines(openingId);
  const items = lines.map((line) => plan[getLineKey(openingId, line)]);
  const due = items.flatMap((item, i) => (item && isDue(item, today) ? [i] : [])).sort((a, b) => (items[a]!.due < items[b]!.due ? -1 : 1));
  const fresh = items.findIndex((item) => !item);
  return {
    total: lines.length,
    learned: items.filter((item) => item && item.step > 0).length,
    known: items.filter(isKnown).length,
    due: due.length,
    next: due.length > 0 ? { index: due[0], stage: 'cast' } : fresh >= 0 ? { index: fresh, stage: 'learn' } : null,
  };
}

/** The openings the player has begun, the ones with work waiting first. */
export function getStartedOpenings(plan: ReviewPlan, today: string): { opening: OpeningPlan; progress: OpeningProgress }[] {
  const begun = new Set(Object.keys(plan).filter((k) => k.startsWith('line:')).map((k) => k.split(':')[1]));
  return OPENING_PLANS.filter((o) => begun.has(o.id))
    .map((opening) => ({ opening, progress: getOpeningProgress(opening.id, plan, today) }))
    .sort((a, b) => b.progress.due - a.progress.due);
}

/** Books a line that was played from memory. */
export const recordLine = (profile: PlayerProfile, key: string, clean: boolean, today?: string): PlayerProfile => ({
  ...noteToday(profile, 'lessons', today),
  reviewPlan: review(clean ? profile.reviewPlan : review(profile.reviewPlan, key, false, today), key, true, today),
});

const verdict = (cp: number): string => {
  if (cp >= 150) return 'This way the other side has already gone wrong, and you are winning.';
  if (cp >= 60) return 'You come out of it clearly better.';
  if (cp >= 20) return 'You come out of it a little better.';
  if (cp > -45) return 'It leads to an even game.';
  return 'White keeps a small edge, as usual, but your position is sound.';
};

/** Turns a line into a lesson for the lesson player. */
export function buildLineLesson(openingId: string, index: number): TrapSpell | null {
  const opening = getOpeningPlan(openingId);
  const line = getOpeningLines(openingId)[index];
  if (!opening || !line) return null;
  const chess = new Chess();
  let lastTo: string | undefined;
  let choice = 0;
  const steps: TrapStep[] = line.m.split(' ').map((san) => {
    const fen = chess.fen();
    const move = chess.move(san);
    const uci = move.from + move.to + (move.promotion ?? '');
    const mine = move.color === opening.side;
    const note = describeOpeningMove(fen, uci, lastTo);
    lastTo = move.captured ? move.to : undefined;
    const share = mine ? 0 : (line.p[choice++] ?? 0);
    return {
      uci,
      color: move.color,
      headline: `Play ${move.san}`,
      explanation: share > 0 && share < 100 ? `${note} ${share} of 100 players choose this.` : note,
    };
  });
  return {
    id: getLineKey(openingId, line) as `line:${string}`,
    order: index + 1,
    title: opening.title,
    openingFamily: opening.moves,
    playsAs: opening.side,
    moveCount: steps.filter((s) => s.color === opening.side).length,
    hook: opening.hook,
    finisherLabel: 'Line learned',
    steps,
    section: 'opening',
    caution: opening.ideas[index % opening.ideas.length],
    line: { openingId, index, total: getOpeningLines(openingId).length, verdict: verdict(line.e) },
  };
}
