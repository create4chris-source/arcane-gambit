import type { Color } from 'chess.js';
import type { EvaluatedMove, MatchSummary, PlayerProfile } from './types';
import { CURATED_PUZZLES } from './puzzles';

export type DnaAxisId =
  | 'opening'
  | 'tactics'
  | 'endgame'
  | 'blunderResistance'
  | 'aggression';

export interface DnaAxisMetric {
  id: DnaAxisId;
  label: string;
  shortLabel: string;
  score: number; // 0..100
  sampleCount: number;
  hasDirectSample: boolean;
  detail: string;
}

export type WizardArchetypeId =
  | 'uncharted_initiate'
  | 'grandmaster_architect'
  | 'chaos_tactician'
  | 'endgame_reaper'
  | 'iron_fortress'
  | 'gambit_trickster';

export interface WizardArchetype {
  id: WizardArchetypeId;
  title: string;
  subtitle: string;
  dominantAxis: DnaAxisId | null;
  accentHex: string;
}

export type DnaTargetAction =
  | {
      type: 'puzzle';
      puzzleId: string;
      puzzleTitle: string;
      motif: string;
    }
  | {
      type: 'bot_match';
      botId: string;
      botName: string;
      trainingMode: boolean;
    };

export interface WeaknessPrescription {
  weakestAxis: DnaAxisId;
  weakestLabel: string;
  weakestScore: number;
  diagnosis: string;
  ctaLabel: string;
  action: DnaTargetAction;
}

export interface WizardDnaReport {
  hasData: boolean;
  isProvisional: boolean;
  matchesAnalyzed: number;
  playerMovesAnalyzed: number;
  overallAccuracy: number;
  brilliantCount: number;
  greatCount: number;
  bestCount: number;
  blunderCount: number;
  checkCount: number;
  captureCount: number;
  forwardAttackCount: number;
  axes: DnaAxisMetric[];
  strongestAxis: DnaAxisId;
  weakestAxis: DnaAxisId;
  archetype: WizardArchetype;
  prescription: WeaknessPrescription;
}

const ARCHETYPES_BY_AXIS: Record<DnaAxisId, WizardArchetype> = {
  opening: {
    id: 'grandmaster_architect',
    title: 'Grandmaster Architect',
    subtitle: 'Builds disciplined positional foundations straight from Move 1.',
    dominantAxis: 'opening',
    accentHex: '#D4AF37',
  },
  tactics: {
    id: 'chaos_tactician',
    title: 'Chaos Tactician',
    subtitle: 'Thrives in sharp combinations, hidden forks, and tactical storms.',
    dominantAxis: 'tactics',
    accentHex: '#1BADA6',
  },
  endgame: {
    id: 'endgame_reaper',
    title: 'Endgame Reaper',
    subtitle: 'Outlasts rivals and converts late-game technical edges cleanly.',
    dominantAxis: 'endgame',
    accentHex: '#A78BFA',
  },
  blunderResistance: {
    id: 'iron_fortress',
    title: 'Iron Fortress',
    subtitle: 'Calm under pressure, denying counterplay with airtight defense.',
    dominantAxis: 'blunderResistance',
    accentHex: '#5C8BB0',
  },
  aggression: {
    id: 'gambit_trickster',
    title: 'Gambit Trickster',
    subtitle: 'Relentless forward pressure with fearless checks, raids, and captures.',
    dominantAxis: 'aggression',
    accentHex: '#E58F2A',
  },
};

const UNCHARTED_ARCHETYPE: WizardArchetype = {
  id: 'uncharted_initiate',
  title: 'Uncharted Initiate',
  subtitle: 'Complete a match to awaken your offline 5-axis Wizard’s DNA.',
  dominantAxis: null,
  accentHex: '#D4AF37',
};

const TACTICS_PUZZLE_POOL = [
  'puz-07-royal-cavalry',
  'puz-08-midnight-fork',
  'puz-10-bishop-skewer',
  'puz-11-discovered-crown',
  'puz-18-absolute-pin',
  'puz-22-deflection-overloaded',
];

const ENDGAME_PUZZLE_POOL = [
  'puz-20-underpromotion-fork',
  'puz-12-file-skewer',
  'puz-05-twin-rook-battery',
  'puz-06-obsidian-battery',
  'puz-01-citadel-back-rank',
  'puz-03-arabian-corner',
];

const AGGRESSION_PUZZLE_POOL = [
  'puz-19-legals-trap',
  'puz-09-opera-house',
  'puz-17-bodens-cross',
  'puz-21-reti-double-check',
  'puz-23-gilded-clearance',
  'puz-24-philidor-legacy',
];

function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function squareRank(sq: string): number {
  const rankChar = sq?.[1];
  const parsed = Number(rankChar);
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Detects whether a move represents an active forward attack into the enemy half of the board.
 */
export function isForwardAttackMove(move: Pick<EvaluatedMove, 'color' | 'from' | 'to' | 'piece'>): boolean {
  if (move.piece === 'k') return false;
  const fromRank = squareRank(move.from);
  const toRank = squareRank(move.to);
  if (!fromRank || !toRank) return false;

  if (move.color === 'w') {
    return toRank > fromRank && toRank >= 5;
  }
  return toRank < fromRank && toRank <= 4;
}

function getMoveFullNumber(ply: number): number {
  return Math.ceil(Math.max(1, ply) / 2);
}

function extractPlayerMoves(matchHistory: MatchSummary[]): {
  playerMoves: EvaluatedMove[];
  matchesWithMoves: number;
} {
  const playerMoves: EvaluatedMove[] = [];
  let matchesWithMoves = 0;

  for (const match of matchHistory) {
    if (!Array.isArray(match.moves) || match.moves.length === 0) continue;
    const targetColor: Color = match.playerColor ?? 'w';
    const ownMoves = match.moves.filter((m) => m.color === targetColor);
    if (ownMoves.length > 0) {
      matchesWithMoves++;
      playerMoves.push(...ownMoves);
    }
  }

  return { playerMoves, matchesWithMoves };
}

function pickTargetedPuzzle(poolIds: string[], solvedIds: string[]) {
  const unsolvedId = poolIds.find((id) => !solvedIds.includes(id)) ?? poolIds[0];
  const found = CURATED_PUZZLES.find((p) => p.id === unsolvedId);
  return found ?? CURATED_PUZZLES[0];
}

function buildPrescription(
  weakestAxis: DnaAxisId,
  axesById: Record<DnaAxisId, DnaAxisMetric>,
  solvedIds: string[],
  blunderRatePct: number,
  hasData: boolean,
): WeaknessPrescription {
  if (!hasData) {
    const starterPuzzle = pickTargetedPuzzle(TACTICS_PUZZLE_POOL, solvedIds);
    return {
      weakestAxis: 'tactics',
      weakestLabel: 'Calibration Needed',
      weakestScore: 50,
      diagnosis: 'Finish your first rated match or warm up with a curated tactical puzzle to profile your playstyle.',
      ctaLabel: `Warm Up: ${starterPuzzle.title}`,
      action: {
        type: 'puzzle',
        puzzleId: starterPuzzle.id,
        puzzleTitle: starterPuzzle.title,
        motif: starterPuzzle.motif,
      },
    };
  }

  const metric = axesById[weakestAxis];

  switch (weakestAxis) {
    case 'opening':
      return {
        weakestAxis,
        weakestLabel: metric.label,
        weakestScore: metric.score,
        diagnosis: `Early-game slip: your moves 1–10 average ${metric.score}% accuracy before the middlegame begins.`,
        ctaLabel: 'Practice Opening vs Guild Scholar',
        action: {
          type: 'bot_match',
          botId: 'scholar',
          botName: 'Seraphina Veil',
          trainingMode: true,
        },
      };

    case 'tactics': {
      const puz = pickTargetedPuzzle(TACTICS_PUZZLE_POOL, solvedIds);
      return {
        weakestAxis,
        weakestLabel: metric.label,
        weakestScore: metric.score,
        diagnosis: `Missed sharp tactics: only ${metric.score}% of your moves land Best, Great, or Brilliant precision.`,
        ctaLabel: `Drill ${puz.motif} Puzzle`,
        action: {
          type: 'puzzle',
          puzzleId: puz.id,
          puzzleTitle: puz.title,
          motif: puz.motif,
        },
      };
    }

    case 'endgame': {
      const puz = pickTargetedPuzzle(ENDGAME_PUZZLE_POOL, solvedIds);
      const diagnosis = metric.hasDirectSample
        ? `Late-game fatigue: your accuracy past move 30 dips to ${metric.score}% when every tempo counts.`
        : `Untested deep endgames: sharpen conversion past move 30 with crisp rook & pawn drills.`;
      return {
        weakestAxis,
        weakestLabel: metric.label,
        weakestScore: metric.score,
        diagnosis,
        ctaLabel: `Drill Endgame: ${puz.title}`,
        action: {
          type: 'puzzle',
          puzzleId: puz.id,
          puzzleTitle: puz.title,
          motif: puz.motif,
        },
      };
    }

    case 'blunderResistance':
      return {
        weakestAxis,
        weakestLabel: metric.label,
        weakestScore: metric.score,
        diagnosis: `One-move oversights: ${blunderRatePct.toFixed(1)}% of your moves are blunders — train blunder checks with Rewind on.`,
        ctaLabel: 'Play Defense Drill (Rewind On)',
        action: {
          type: 'bot_match',
          botId: 'tactician',
          botName: 'Bramwell Stonehand',
          trainingMode: true,
        },
      };

    case 'aggression': {
      const puz = pickTargetedPuzzle(AGGRESSION_PUZZLE_POOL, solvedIds);
      return {
        weakestAxis,
        weakestLabel: metric.label,
        weakestScore: metric.score,
        diagnosis: `Passive initiative (${metric.score}/100): you rarely force checks or forward attacks against rival kings.`,
        ctaLabel: `Launch Attack Puzzle: ${puz.title}`,
        action: {
          type: 'puzzle',
          puzzleId: puz.id,
          puzzleTitle: puz.title,
          motif: puz.motif,
        },
      };
    }
  }
}

/**
 * Pure 100% offline calculation of the player's 5-axis Wizard's Chess DNA
 * derived strictly from IndexedDB matchHistory & profile stats.
 */
export function computeWizardDna(
  profile: PlayerProfile,
  matchHistory: MatchSummary[],
): WizardDnaReport {
  const { playerMoves, matchesWithMoves } = extractPlayerMoves(matchHistory);
  const totalMoves = playerMoves.length;
  const solvedIds = profile.puzzleStats?.solvedIds ?? [];

  if (totalMoves === 0) {
    const neutralAxes: DnaAxisMetric[] = [
      {
        id: 'opening',
        label: 'Opening Precision',
        shortLabel: 'Opening',
        score: 50,
        sampleCount: 0,
        hasDirectSample: false,
        detail: 'Moves 1–10 accuracy · no games yet',
      },
      {
        id: 'tactics',
        label: 'Tactical Vision',
        shortLabel: 'Tactics',
        score: 50,
        sampleCount: 0,
        hasDirectSample: false,
        detail: 'Best / Great / Brilliant rate · no games yet',
      },
      {
        id: 'endgame',
        label: 'Endgame Mastery',
        shortLabel: 'Endgame',
        score: 50,
        sampleCount: 0,
        hasDirectSample: false,
        detail: 'Accuracy past move 30 · no games yet',
      },
      {
        id: 'blunderResistance',
        label: 'Blunder Resistance',
        shortLabel: 'Fortress',
        score: 50,
        sampleCount: 0,
        hasDirectSample: false,
        detail: 'Inverse blunder rate · no games yet',
      },
      {
        id: 'aggression',
        label: 'Aggression Index',
        shortLabel: 'Aggression',
        score: 50,
        sampleCount: 0,
        hasDirectSample: false,
        detail: 'Checks, captures & forward raids · no games yet',
      },
    ];

    const axesById = Object.fromEntries(neutralAxes.map((a) => [a.id, a])) as Record<
      DnaAxisId,
      DnaAxisMetric
    >;

    return {
      hasData: false,
      isProvisional: true,
      matchesAnalyzed: 0,
      playerMovesAnalyzed: 0,
      overallAccuracy: 0,
      brilliantCount: 0,
      greatCount: 0,
      bestCount: 0,
      blunderCount: 0,
      checkCount: 0,
      captureCount: 0,
      forwardAttackCount: 0,
      axes: neutralAxes,
      strongestAxis: 'opening',
      weakestAxis: 'tactics',
      archetype: UNCHARTED_ARCHETYPE,
      prescription: buildPrescription('tactics', axesById, solvedIds, 0, false),
    };
  }

  // Overall accuracy
  const overallAccuracySum = playerMoves.reduce((sum, m) => sum + (Number.isFinite(m.accuracy) ? m.accuracy : 0), 0);
  const overallAccuracy = clampScore(overallAccuracySum / totalMoves);

  // 1. Opening Precision (Moves 1–10)
  const openingMoves = playerMoves.filter((m) => getMoveFullNumber(m.ply) <= 10);
  const openingScore =
    openingMoves.length > 0
      ? clampScore(
          openingMoves.reduce((sum, m) => sum + m.accuracy, 0) / openingMoves.length,
        )
      : overallAccuracy;

  // 2. Tactical Vision (Best / Great / Brilliant move rate)
  let brilliantCount = 0;
  let greatCount = 0;
  let bestCount = 0;
  let blunderCount = 0;
  let checkCount = 0;
  let captureCount = 0;
  let forwardAttackCount = 0;
  let aggressionWeightSum = 0;

  for (const m of playerMoves) {
    if (m.classification === 'brilliant') brilliantCount++;
    else if (m.classification === 'great') greatCount++;
    else if (m.classification === 'best') bestCount++;
    else if (m.classification === 'blunder') blunderCount++;

    const isChk = Boolean(m.isCheck || m.isCheckmate);
    const isCap = Boolean(m.captured);
    const isFwd = isForwardAttackMove(m);

    if (isChk) checkCount++;
    if (isCap) captureCount++;
    if (isFwd) forwardAttackCount++;

    // Per-move aggression contribution capped at 1.0 so frequency stays bounded & expressive
    let moveAggr = 0;
    if (isChk) moveAggr += 0.95;
    if (isCap) moveAggr += 0.72;
    if (isFwd) moveAggr += 0.48;
    aggressionWeightSum += Math.min(1, moveAggr);
  }

  const tacticalHits = brilliantCount + greatCount + bestCount;
  const tacticalRate = tacticalHits / totalMoves;
  const tacticsScore = clampScore(tacticalRate * 100);

  // 3. Endgame Mastery (Accuracy past move 30; graceful late-phase fallback if no match reached move 31+)
  const endgameMoves = playerMoves.filter((m) => getMoveFullNumber(m.ply) > 30);
  const lateMiddlegameMoves = playerMoves.filter((m) => getMoveFullNumber(m.ply) > 20);
  const hasDirectEndgame = endgameMoves.length > 0;
  const endgameScore = hasDirectEndgame
    ? clampScore(
        endgameMoves.reduce((sum, m) => sum + m.accuracy, 0) / endgameMoves.length,
      )
    : lateMiddlegameMoves.length > 0
      ? clampScore(
          (lateMiddlegameMoves.reduce((sum, m) => sum + m.accuracy, 0) /
            lateMiddlegameMoves.length) *
            0.96,
        )
      : clampScore(overallAccuracy * 0.92);

  // 4. Blunder Resistance (Inverse of Blunder rate, calibrated so 0% = 100 and 20% = 56)
  const blunderRate = blunderCount / totalMoves;
  const blunderRatePct = blunderRate * 100;
  const blunderResistanceScore = clampScore((1 - blunderRate * 2.2) * 100);

  // 5. Aggression Index (Frequency of checks, captures, and forward attacks into enemy territory)
  const aggressionScore = clampScore((aggressionWeightSum / totalMoves) * 135);

  const axes: DnaAxisMetric[] = [
    {
      id: 'opening',
      label: 'Opening Precision',
      shortLabel: 'Opening',
      score: openingScore,
      sampleCount: openingMoves.length,
      hasDirectSample: openingMoves.length > 0,
      detail:
        openingMoves.length > 0
          ? `${openingScore}% avg · ${openingMoves.length} opening moves`
          : `${openingScore}% baseline`,
    },
    {
      id: 'tactics',
      label: 'Tactical Vision',
      shortLabel: 'Tactics',
      score: tacticsScore,
      sampleCount: totalMoves,
      hasDirectSample: true,
      detail:
        brilliantCount > 0
          ? `${tacticsScore}% Best/Great/Brilliant · ${brilliantCount} !!`
          : `${tacticsScore}% Best/Great/Brilliant (${tacticalHits}/${totalMoves})`,
    },
    {
      id: 'endgame',
      label: 'Endgame Mastery',
      shortLabel: 'Endgame',
      score: endgameScore,
      sampleCount: endgameMoves.length,
      hasDirectSample: hasDirectEndgame,
      detail: hasDirectEndgame
        ? `${endgameScore}% avg · ${endgameMoves.length} moves past move 30`
        : 'Est. from late moves (no move 30+ yet)',
    },
    {
      id: 'blunderResistance',
      label: 'Blunder Resistance',
      shortLabel: 'Fortress',
      score: blunderResistanceScore,
      sampleCount: totalMoves,
      hasDirectSample: true,
      detail:
        blunderCount === 0
          ? `0.0% blunder rate · spotless defense`
          : `${blunderRatePct.toFixed(1)}% blunder rate · ${blunderCount} ${blunderCount === 1 ? 'blunder' : 'blunders'}`,
    },
    {
      id: 'aggression',
      label: 'Aggression Index',
      shortLabel: 'Aggression',
      score: aggressionScore,
      sampleCount: totalMoves,
      hasDirectSample: true,
      detail: `${checkCount} checks · ${captureCount} captures · ${forwardAttackCount} raids`,
    },
  ];

  // Strongest axis drives the Playstyle Archetype (tie-break favors distinctive active styles)
  const strongPriority: DnaAxisId[] = [
    'tactics',
    'opening',
    'endgame',
    'aggression',
    'blunderResistance',
  ];
  const axesById = Object.fromEntries(axes.map((a) => [a.id, a])) as Record<
    DnaAxisId,
    DnaAxisMetric
  >;

  let strongestAxis: DnaAxisId = strongPriority[0];
  for (const id of strongPriority) {
    if (axesById[id].score > axesById[strongestAxis].score) {
      strongestAxis = id;
    }
  }

  // Weakest axis drives the #1 weakness diagnosis & 1-tap targeted practice jump
  const weakPriority: DnaAxisId[] = [
    'blunderResistance',
    'tactics',
    'opening',
    'endgame',
    'aggression',
  ];
  let weakestAxis: DnaAxisId = weakPriority[0];
  for (const id of weakPriority) {
    if (axesById[id].score < axesById[weakestAxis].score) {
      weakestAxis = id;
    }
  }

  return {
    hasData: true,
    isProvisional: matchesWithMoves < 3,
    matchesAnalyzed: matchesWithMoves,
    playerMovesAnalyzed: totalMoves,
    overallAccuracy,
    brilliantCount,
    greatCount,
    bestCount,
    blunderCount,
    checkCount,
    captureCount,
    forwardAttackCount,
    axes,
    strongestAxis,
    weakestAxis,
    archetype: ARCHETYPES_BY_AXIS[strongestAxis],
    prescription: buildPrescription(weakestAxis, axesById, solvedIds, blunderRatePct, true),
  };
}
