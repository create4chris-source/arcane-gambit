import { Chess, type Color, type Square } from 'chess.js';
import type { EvaluatedMove, PieceFinishId, ProfileBorderId, TowerProgress, TowerTrialId } from './types';

export const CAMPAIGN_COMPLETION_BADGE_ID = 'campaign_completion';
export const CAMPAIGN_COMPLETION_BADGE_NAME = 'Beat the whole Tower';
export const ARCHMAGE_PROFILE_BORDER_ID: ProfileBorderId = 'archmage';

export interface TowerTrialSpec {
  id: TowerTrialId;
  name: string;
  description: string;
  accentColor: string;
  perMoveSeconds?: number;
  rapidTotalSeconds?: number;
  disablesRewind?: boolean;
  sealsRadarAndEval?: boolean;
  enablesFogOfWar?: boolean;
}

export interface TowerFloorSpec {
  floor: number;
  botId: string;
  realmTitle: string;
  rewardFinishId: PieceFinishId;
  trial: TowerTrialSpec | null;
}

export interface PieceFinishSpec {
  id: PieceFinishId;
  name: string;
  subtitle: string;
  unlockFloor: number | null; // null = always unlocked
  swatchGradient: string;
  accentHex: string;
}

export const PIECE_FINISHES: PieceFinishSpec[] = [
  {
    id: 'theme_default',
    name: 'Match the setting',
    subtitle: 'Pieces that go with the setting you chose',
    unlockFloor: null,
    swatchGradient: 'linear-gradient(135deg, #EEF3FF 0%, #133DB4 55%, #D8AE09 100%)',
    accentHex: '#D8AE09',
  },
  {
    id: 'weathered_marble',
    name: 'Marble',
    subtitle: 'White marble and dark stone with bronze rings',
    unlockFloor: 1,
    swatchGradient: 'linear-gradient(135deg, #EDE7DB 0%, #8E877D 52%, #2B2B30 100%)',
    accentHex: '#DBCFBB',
  },
  {
    id: 'molten_obsidian',
    name: 'Ember glass',
    subtitle: 'Black glass with glowing orange cracks',
    unlockFloor: 2,
    swatchGradient: 'linear-gradient(135deg, #26181D 0%, #FF6A1A 52%, #141118 100%)',
    accentHex: '#FF7828',
  },
  {
    id: 'celestial_jade',
    name: 'Jade',
    subtitle: 'Light and dark green jade with gold',
    unlockFloor: 3,
    swatchGradient: 'linear-gradient(135deg, #9DECD4 0%, #057D66 56%, #00362B 100%)',
    accentHex: '#12CBA4',
  },
  {
    id: 'astral_silver',
    name: 'Silver',
    subtitle: 'Bright silver and blue steel',
    unlockFloor: 4,
    swatchGradient: 'linear-gradient(135deg, #EDF4FF 0%, #73A4E4 52%, #192C49 100%)',
    accentHex: '#92C5FE',
  },
  {
    id: 'eclipse_onyx',
    name: 'Amethyst',
    subtitle: 'Ivory and black with glowing violet lines',
    unlockFloor: 5,
    swatchGradient: 'linear-gradient(135deg, #DACAF9 0%, #8022FE 54%, #15102b 100%)',
    accentHex: '#A78AFD',
  },
  {
    id: 'sovereign_gold',
    name: 'Pure gold',
    subtitle: 'Polished gold, and black with gold edges',
    unlockFloor: 6,
    swatchGradient: 'linear-gradient(135deg, #FFF3B0 0%, #D8AE09 52%, #4A3100 100%)',
    accentHex: '#FFD126',
  },
];

export const TOWER_FLOORS: TowerFloorSpec[] = [
  {
    floor: 1,
    botId: 'novice',
    realmTitle: 'The gate',
    rewardFinishId: 'weathered_marble',
    trial: null,
  },
  {
    floor: 2,
    botId: 'tactician',
    realmTitle: 'The courtyard',
    rewardFinishId: 'molten_obsidian',
    trial: {
      id: 'blitz_torch',
      name: '45 seconds a move',
      description: 'You have 45 seconds for each move. Run out and you lose the game.',
      accentColor: '#FF7828',
      perMoveSeconds: 45,
    },
  },
  {
    floor: 3,
    botId: 'scholar',
    realmTitle: 'The library',
    rewardFinishId: 'celestial_jade',
    trial: {
      id: 'no_second_chances',
      name: 'No rewind',
      description: 'You cannot take a move back.',
      accentColor: '#D8051B',
      disablesRewind: true,
    },
  },
  {
    floor: 4,
    botId: 'enchanter',
    realmTitle: 'The hidden room',
    rewardFinishId: 'astral_silver',
    trial: {
      id: 'blind_radar',
      name: 'No help',
      description: 'Threats and the evaluation bar stay hidden.',
      accentColor: '#4B8CBD',
      sealsRadarAndEval: true,
    },
  },
  {
    floor: 5,
    botId: 'master',
    realmTitle: 'The misty stairs',
    rewardFinishId: 'eclipse_onyx',
    trial: {
      id: 'fog_of_war',
      name: 'Fog',
      description: 'You only see enemy pieces your own pieces can reach.',
      accentColor: '#A78AFD',
      enablesFogOfWar: true,
    },
  },
  {
    floor: 6,
    botId: 'archmage',
    realmTitle: 'The top',
    rewardFinishId: 'sovereign_gold',
    trial: {
      id: 'archmage_crucible',
      name: '3 minutes in all',
      description: 'You have 3 minutes for the whole game and cannot take a move back.',
      accentColor: '#FFD126',
      rapidTotalSeconds: 180,
      disablesRewind: true,
    },
  },
];

export const DEFAULT_TOWER_PROGRESS: TowerProgress = {
  highestUnlockedFloor: 1,
  clearedFloors: [],
  trialClearedFloors: [],
  unlockedFinishes: ['theme_default'],
  campaignCompleted: false,
};

export function getTowerFloor(floor: number): TowerFloorSpec {
  return TOWER_FLOORS.find((f) => f.floor === floor) ?? TOWER_FLOORS[0];
}

export function getPieceFinish(id: PieceFinishId | string | undefined): PieceFinishSpec {
  return PIECE_FINISHES.find((f) => f.id === id) ?? PIECE_FINISHES[0];
}

export function normalizeTowerProgress(raw?: Partial<TowerProgress> | null): TowerProgress {
  const highest = Math.min(6, Math.max(1, Number(raw?.highestUnlockedFloor) || 1));
  const cleared = Array.isArray(raw?.clearedFloors)
    ? Array.from(new Set(raw.clearedFloors.filter((n) => Number.isInteger(n) && n >= 1 && n <= 6))).sort((a, b) => a - b)
    : [];
  const trialCleared = Array.isArray(raw?.trialClearedFloors)
    ? Array.from(new Set(raw.trialClearedFloors.filter((n) => Number.isInteger(n) && n >= 2 && n <= 6))).sort((a, b) => a - b)
    : [];
  const finishSet = new Set<PieceFinishId>(['theme_default']);
  if (Array.isArray(raw?.unlockedFinishes)) {
    for (const f of raw.unlockedFinishes) {
      if (PIECE_FINISHES.some((spec) => spec.id === f)) {
        finishSet.add(f);
      }
    }
  }
  // Ensure any cleared floor's finish is always unlocked
  for (const fl of cleared) {
    finishSet.add(getTowerFloor(fl).rewardFinishId);
  }
  const maxUnlockedFromClears = cleared.length > 0 ? Math.min(6, Math.max(...cleared) + 1) : 1;
  const campaignCompleted = Boolean(raw?.campaignCompleted || cleared.includes(6));
  return {
    highestUnlockedFloor: Math.max(highest, maxUnlockedFromClears),
    clearedFloors: cleared,
    trialClearedFloors: trialCleared,
    unlockedFinishes: Array.from(finishSet),
    campaignCompleted,
  };
}

export interface TowerVictoryProfileAwards {
  unlockedBadges?: string[];
  unlockedProfileBorders?: ProfileBorderId[];
  profileBorder?: ProfileBorderId;
}

export interface TowerVictoryResult {
  nextProgress: TowerProgress;
  newlyUnlockedFloor: number | null;
  newlyUnlockedFinish: PieceFinishId | null;
  newlyUnlockedCampaignBadge: boolean;
  newlyUnlockedProfileBorder: ProfileBorderId | null;
  nextUnlockedBadges: string[];
  nextUnlockedProfileBorders: ProfileBorderId[];
  nextProfileBorder: ProfileBorderId;
}

export function recordTowerVictory(
  progress: TowerProgress,
  floor: number,
  trialEnabled: boolean,
  profileAwards?: TowerVictoryProfileAwards,
): TowerVictoryResult {
  const norm = normalizeTowerProgress(progress);
  const spec = getTowerFloor(floor);

  const clearedSet = new Set(norm.clearedFloors);
  clearedSet.add(spec.floor);

  const trialSet = new Set(norm.trialClearedFloors);
  if (trialEnabled && spec.trial) {
    trialSet.add(spec.floor);
  }

  const nextHighest = Math.min(6, Math.max(norm.highestUnlockedFloor, spec.floor + 1));
  const newlyUnlockedFloor = nextHighest > norm.highestUnlockedFloor ? nextHighest : null;

  const hadFinish = norm.unlockedFinishes.includes(spec.rewardFinishId);
  const finishSet = new Set<PieceFinishId>(norm.unlockedFinishes);
  finishSet.add(spec.rewardFinishId);
  const newlyUnlockedFinish = hadFinish ? null : spec.rewardFinishId;

  // One-time Floor 6 Campaign Completion badge & exclusive Archmage profile border
  const existingBadges = Array.isArray(profileAwards?.unlockedBadges)
    ? profileAwards.unlockedBadges
    : [];
  const badgeSet = new Set<string>(existingBadges);

  const existingBorders: ProfileBorderId[] = Array.isArray(profileAwards?.unlockedProfileBorders)
    ? profileAwards.unlockedProfileBorders
    : ['default'];
  const borderSet = new Set<ProfileBorderId>(['default', ...existingBorders]);

  let nextProfileBorder: ProfileBorderId =
    profileAwards?.profileBorder && borderSet.has(profileAwards.profileBorder)
      ? profileAwards.profileBorder
      : 'default';

  const conqueredApex = spec.floor === 6;
  const alreadyEarnedCampaignBadge =
    norm.campaignCompleted || badgeSet.has(CAMPAIGN_COMPLETION_BADGE_ID);
  const alreadyEarnedArchmageBorder =
    norm.campaignCompleted || borderSet.has(ARCHMAGE_PROFILE_BORDER_ID);

  let newlyUnlockedCampaignBadge = false;
  let newlyUnlockedProfileBorder: ProfileBorderId | null = null;

  if (conqueredApex) {
    if (!alreadyEarnedCampaignBadge) {
      newlyUnlockedCampaignBadge = true;
    }
    badgeSet.add(CAMPAIGN_COMPLETION_BADGE_ID);

    if (!alreadyEarnedArchmageBorder) {
      newlyUnlockedProfileBorder = ARCHMAGE_PROFILE_BORDER_ID;
      nextProfileBorder = ARCHMAGE_PROFILE_BORDER_ID;
    }
    borderSet.add(ARCHMAGE_PROFILE_BORDER_ID);
  }

  return {
    nextProgress: {
      highestUnlockedFloor: nextHighest,
      clearedFloors: Array.from(clearedSet).sort((a, b) => a - b),
      trialClearedFloors: Array.from(trialSet).sort((a, b) => a - b),
      unlockedFinishes: Array.from(finishSet),
      campaignCompleted: norm.campaignCompleted || conqueredApex,
    },
    newlyUnlockedFloor,
    newlyUnlockedFinish,
    newlyUnlockedCampaignBadge,
    newlyUnlockedProfileBorder,
    nextUnlockedBadges: Array.from(badgeSet),
    nextUnlockedProfileBorders: Array.from(borderSet),
    nextProfileBorder,
  };
}

const FILES = 'abcdefgh';
const KNIGHT_OFFSETS: [number, number][] = [
  [-2, -1], [-2, 1], [-1, -2], [-1, 2],
  [1, -2], [1, 2], [2, -1], [2, 1],
];
const KING_OFFSETS: [number, number][] = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [0, 1],
  [1, -1],  [1, 0],  [1, 1],
];
const BISHOP_DIRS: [number, number][] = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const ROOK_DIRS: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const QUEEN_DIRS: [number, number][] = [...BISHOP_DIRS, ...ROOK_DIRS];

function toSquare(row: number, col: number): Square | null {
  if (row < 0 || row > 7 || col < 0 || col > 7) return null;
  return (FILES[col] + String(8 - row)) as Square;
}

/**
 * Computes Floor 5 "Fog of War" visibility from the player's pieces:
 * - Every friendly-occupied square is visible.
 * - Every square legally reachable or attacked by a friendly piece (including pawn captures,
 *   double-step advances, knight leaps, slider sight rays up to the first blocker, and king ring)
 *   is visible.
 * - Enemy pieces outside visibleSquares are shrouded in dark mist until spotted.
 */
export function computeFogOfWarVisibility(
  fen: string,
  viewerColor: Color,
): {
  visibleSquares: Set<Square>;
  shroudedEnemySquares: Square[];
} {
  const visibleSquares = new Set<Square>();
  const shroudedEnemySquares: Square[] = [];

  let chess: Chess;
  try {
    chess = new Chess(fen);
  } catch {
    return { visibleSquares, shroudedEnemySquares };
  }

  const board = chess.board();
  const enemySquares: Square[] = [];

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;
      const sq = toSquare(r, c)!;
      if (piece.color !== viewerColor) {
        enemySquares.push(sq);
        continue;
      }

      // Friendly piece's own square is always visible
      visibleSquares.add(sq);

      if (piece.type === 'p') {
        const step = viewerColor === 'w' ? -1 : 1;
        const startRow = viewerColor === 'w' ? 6 : 1;
        // Forward 1 square (always sighted even if blocked)
        const f1 = toSquare(r + step, c);
        if (f1) {
          visibleSquares.add(f1);
          // Forward 2 squares from starting rank if f1 is empty
          if (r === startRow && !board[r + step][c]) {
            const f2 = toSquare(r + step * 2, c);
            if (f2) visibleSquares.add(f2);
          }
        }
        // Diagonal capture/attack sight squares
        const dL = toSquare(r + step, c - 1);
        const dR = toSquare(r + step, c + 1);
        if (dL) visibleSquares.add(dL);
        if (dR) visibleSquares.add(dR);
      } else if (piece.type === 'n') {
        for (const [dr, dc] of KNIGHT_OFFSETS) {
          const target = toSquare(r + dr, c + dc);
          if (target) visibleSquares.add(target);
        }
      } else if (piece.type === 'k') {
        for (const [dr, dc] of KING_OFFSETS) {
          const target = toSquare(r + dr, c + dc);
          if (target) visibleSquares.add(target);
        }
      } else {
        const dirs =
          piece.type === 'b' ? BISHOP_DIRS : piece.type === 'r' ? ROOK_DIRS : QUEEN_DIRS;
        for (const [dr, dc] of dirs) {
          let nr = r + dr;
          let nc = c + dc;
          while (nr >= 0 && nr <= 7 && nc >= 0 && nc <= 7) {
            const target = toSquare(nr, nc)!;
            visibleSquares.add(target);
            if (board[nr][nc]) break; // Sight ray stops at first piece (revealing it!)
            nr += dr;
            nc += dc;
          }
        }
      }
    }
  }

  for (const enemySq of enemySquares) {
    if (!visibleSquares.has(enemySq)) {
      shroudedEnemySquares.push(enemySq);
    }
  }

  return { visibleSquares, shroudedEnemySquares };
}

/**
 * What the player may know about a move during Fog of War. An enemy move that ends in the mist
 * keeps its secrets; if it took one of the player's pieces, only the capture square is named.
 */
export function concealMoveInFog(move: EvaluatedMove, viewerColor: Color): EvaluatedMove {
  if (move.color === viewerColor || move.isCheckmate) return move;
  if (computeFogOfWarVisibility(move.fenAfter, viewerColor).visibleSquares.has(move.to)) return move;
  return {
    ...move,
    san: move.captured ? `?x${move.to}` : '???',
    classification: 'good',
    explanation: move.captured
      ? `Something in the fog took on ${move.to}.`
      : 'Your opponent moved somewhere in the fog.',
    bestMoveUci: null,
    bestMoveSan: null,
    openingName: undefined,
    pending: true,
  };
}

export function formatClockMs(ms: number): string {
  const clamped = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
