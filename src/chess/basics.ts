import { getOpeningProgress } from './repertoire';
import type { PlayerProfile } from './types';

export type BasicsStepId = 'rules' | 'mate-one' | 'queen-mate' | 'four-move' | 'board' | 'opening' | 'rook-mate' | 'game' | 'mistake' | 'beat';

export interface BasicsStep {
  id: BasicsStepId;
  title: string;
  why: string;
  done: boolean;
  /** How far along a step is that takes more than one go. */
  count?: { now: number; of: number };
}

/** Puzzles of this kind are open to someone who has just learned the rules. */
export const FIRST_PUZZLE_MOTIF = 'Mate in 1';
const FIRST_PUZZLES = 5;
const BOARD_GOAL = 10;

/** The way from the rules to beating the first bot. Everything is read from what the player has done. */
export function getBasicsPath(profile: PlayerProfile, today: string): BasicsStep[] {
  const { puzzleStats, dojoProgress, grimoireProgress, visionBest } = profile;
  const count = (now: number, of: number) => ({ now: Math.min(now, of), of });
  return [
    {
      id: 'rules',
      title: 'How the pieces move',
      why: 'Ten small boards you can try yourself, from the pawn to checkmate.',
      done: profile.rulesRead || profile.wins > 0,
    },
    {
      id: 'mate-one',
      title: 'Finish the game in one move',
      why: 'Five positions where one move is checkmate. This is how games are won.',
      done: puzzleStats.solvedIds.length >= FIRST_PUZZLES,
      count: count(puzzleStats.solvedIds.length, FIRST_PUZZLES),
    },
    {
      id: 'queen-mate',
      title: 'Win with a queen',
      why: 'One queen is enough to win, if you know how to use her with the king.',
      done: Boolean(dojoProgress['dojo-kq-mate']),
    },
    {
      id: 'four-move',
      title: 'The four-move checkmate',
      why: 'Many beginners try it. See how it works, so nobody catches you with it.',
      done: Boolean(grimoireProgress['scholars-mate-crush']?.learned),
    },
    {
      id: 'board',
      title: 'Know the squares',
      why: `Find ${BOARD_GOAL} squares in 30 seconds. Lessons and moves will be much easier to follow.`,
      done: visionBest >= BOARD_GOAL,
      count: count(visionBest, BOARD_GOAL),
    },
    {
      id: 'opening',
      title: 'Your first opening',
      why: 'A good way to begin every game as White, the Italian.',
      done: getOpeningProgress('italian', profile.reviewPlan, today).learned > 0 || Object.keys(profile.reviewPlan).some((k) => k.startsWith('line:')),
    },
    {
      id: 'game',
      title: 'Play your first game',
      why: 'The first bot makes plenty of mistakes. You are warned before you give a piece away.',
      done: profile.gamesPlayed > 0,
    },
    {
      id: 'mistake',
      title: 'Fix a mistake',
      why: 'After a game, your big slips turn into puzzles. Put one right.',
      done: profile.practicedMistakes.length > 0,
    },
    {
      id: 'rook-mate',
      title: 'Win with a rook',
      why: 'The ending you will need most often.',
      done: Boolean(dojoProgress['dojo-kr-box']),
    },
    {
      id: 'beat',
      title: 'Beat the first bot',
      why: 'When you manage this, you can really play.',
      done: profile.unlockedBadges.includes('novice') || profile.towerProgress.clearedFloors.includes(1),
    },
  ];
}
