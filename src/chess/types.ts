import type { Color, PieceSymbol, Square } from 'chess.js';

export type GameMode = 'bot' | 'tower' | 'whatsapp_rivalry' | 'pass_and_play' | 'analysis';

export type ThemeId = 'gothic' | 'ice' | 'cardboard';

export type PieceFinishId =
  | 'theme_default'
  | 'weathered_marble'
  | 'molten_obsidian'
  | 'celestial_jade'
  | 'astral_silver'
  | 'eclipse_onyx'
  | 'sovereign_gold';

export type TowerTrialId =
  | 'blitz_torch'
  | 'no_second_chances'
  | 'blind_radar'
  | 'fog_of_war'
  | 'archmage_crucible';

export type ProfileBorderId = 'default' | 'archmage';

export type ViewMode = '3d' | '2d';

export type MoveClassification =
  | 'brilliant'
  | 'great'
  | 'best'
  | 'excellent'
  | 'good'
  | 'book'
  | 'inaccuracy'
  | 'mistake'
  | 'blunder';

export interface ClassificationMeta {
  id: MoveClassification;
  label: string;
  symbol: string;
  color: string;
  bgColor: string;
  textColor: string;
  order: number;
}

export const CLASSIFICATION_META: Record<MoveClassification, ClassificationMeta> = {
  brilliant: {
    id: 'brilliant',
    label: 'Brilliant',
    symbol: '!!',
    color: '#1BADA6',
    bgColor: '#1BADA6',
    textColor: '#051A19',
    order: 0,
  },
  great: {
    id: 'great',
    label: 'Great Move',
    symbol: '!',
    color: '#5C8BB0',
    bgColor: '#5C8BB0',
    textColor: '#FFFFFF',
    order: 1,
  },
  best: {
    id: 'best',
    label: 'Best',
    symbol: '★',
    color: '#96BC4B',
    bgColor: '#96BC4B',
    textColor: '#0E1A04',
    order: 2,
  },
  excellent: {
    id: 'excellent',
    label: 'Excellent',
    symbol: '✓',
    color: '#96BC4B',
    bgColor: '#7FA33D',
    textColor: '#FFFFFF',
    order: 3,
  },
  good: {
    id: 'good',
    label: 'Good',
    symbol: '○',
    color: '#96AF8B',
    bgColor: '#6C8464',
    textColor: '#FFFFFF',
    order: 4,
  },
  book: {
    id: 'book',
    label: 'Book',
    symbol: '📖',
    color: '#A88865',
    bgColor: '#A88865',
    textColor: '#171009',
    order: 5,
  },
  inaccuracy: {
    id: 'inaccuracy',
    label: 'Inaccuracy',
    symbol: '?!',
    color: '#F0C15C',
    bgColor: '#F0C15C',
    textColor: '#1C1302',
    order: 6,
  },
  mistake: {
    id: 'mistake',
    label: 'Mistake',
    symbol: '?',
    color: '#E58F2A',
    bgColor: '#E58F2A',
    textColor: '#1A0D02',
    order: 7,
  },
  blunder: {
    id: 'blunder',
    label: 'Blunder',
    symbol: '??',
    color: '#CA3431',
    bgColor: '#CA3431',
    textColor: '#FFFFFF',
    order: 8,
  },
};

export interface BotTier {
  id: string;
  tier: number;
  name: string;
  title: string;
  elo: number;
  eloLabel: string;
  depth: number;
  timeBudgetMs: number;
  useQuiescence: boolean;
  useOpeningBook: boolean;
  blunderChance: number;
  noiseCp: number;
  aggression: number;
  description: string;
  accentColor: string;
  badgeName: string;
}

export interface EvaluatedMove {
  ply: number;
  color: Color;
  san: string;
  uci: string;
  from: Square;
  to: Square;
  piece: PieceSymbol;
  captured?: PieceSymbol;
  promotion?: PieceSymbol;
  fenBefore: string;
  fenAfter: string;
  classification: MoveClassification;
  evalBeforeCp: number; // White's perspective in centipawns
  evalAfterCp: number;  // White's perspective in centipawns
  mateIn?: number | null; // Positive = White mates in N, Negative = Black mates in N
  cpLoss: number;
  accuracy: number; // 0..100 for this single move
  bestMoveUci: string | null;
  bestMoveSan: string | null;
  explanation: string;
  openingName?: string | null;
  isCheck: boolean;
  isCheckmate: boolean;
  isCastle: boolean;
  isEnPassant?: boolean;
  isDraw?: boolean;
}

export interface LastMoveVisual {
  from: Square;
  to: Square;
  color?: Color;
  captured?: boolean;
  capturedPiece?: PieceSymbol;
  isCheck?: boolean;
  isCheckmate?: boolean;
  isDraw?: boolean;
  isCastle?: boolean;
  castleRookFrom?: Square | null;
  castleRookTo?: Square | null;
  promotion?: PieceSymbol;
  isEnPassant?: boolean;
  enPassantCapturedSquare?: Square | null;
  defeatedKingSquare?: Square | null;
  piece?: PieceSymbol;
  classification?: MoveClassification;
  nonce: number;
}

export interface ThreatInfo {
  hangingSquares: Square[]; // Undefended & attacked
  attackedValuableSquares: Square[]; // Attacked by lower-value piece
  checkedKingSquare: Square | null;
  attackersBySquare: Partial<Record<Square, Square[]>>;
}

export type TacticalMotifType =
  | 'royal_fork'
  | 'fork'
  | 'absolute_pin'
  | 'skewer'
  | 'discovered_check';

export interface TacticalMotif {
  type: TacticalMotifType;
  label: string;
  attackerSquare: Square;
  targetSquares: Square[];
  movedFromSquare?: Square;
  movedToSquare?: Square;
  nonce?: number;
}

export interface EvalScore {
  cp: number; // Always from White's perspective
  mateIn: number | null; // Positive = White mates in N, Negative = Black mates in N
  bestMoveUci: string | null;
  bestMoveSan: string | null;
  depth: number;
}

export type MatchResult = 'win' | 'loss' | 'draw';

export interface PremoveSpec {
  from: Square;
  to: Square;
}

export interface MatchSummary {
  id: string;
  dateIso: string;
  mode: GameMode;
  botId: string | null;
  botName: string;
  botElo: number;
  playerColor: Color;
  result: MatchResult;
  resultReason: string;
  pgn: string;
  whiteAccuracy: number;
  blackAccuracy: number;
  eloBefore: number;
  eloAfter: number;
  eloDelta: number;
  totalPlies: number;
  openingName: string;
  moves: EvaluatedMove[];
  towerFloor?: number | null;
  towerTrialId?: TowerTrialId | null;
  newlyUnlockedFloor?: number | null;
  newlyUnlockedFinish?: PieceFinishId | null;
  newlyUnlockedCampaignBadge?: boolean;
  newlyUnlockedProfileBorder?: ProfileBorderId | null;
  whiteName?: string;
  blackName?: string;
  rivalName?: string;
  rivalryMatchId?: string;
  shareHashUrl?: string;
  ironmanTouchMove?: boolean;
}

export interface SavedGameState {
  fen: string;
  pgn: string;
  mode: GameMode;
  botId: string;
  playerColor: Color;
  trainingMode: boolean;
  moves: EvaluatedMove[];
  openingName: string;
  evalCp: number;
  mateIn: number | null;
  updatedAt: number;
  towerFloor?: number | null;
  towerTrialEnabled?: boolean;
  towerClockRemainingMs?: number | null;
  whiteName?: string;
  blackName?: string;
  rivalryMatchId?: string;
  rivalryLastMoveTs?: number;
  ironmanTouchMove?: boolean;
}

export interface UserPreferences {
  theme: ThemeId;
  pieceFinish: PieceFinishId;
  viewMode: ViewMode;
  muted: boolean;
  showEvalBar: boolean;
  threatRadar: boolean;
  autoFlipPassAndPlay: boolean;
  trainingMode: boolean;
  instantPremoves: boolean;
  touchMoveIronman: boolean;
}

export interface TowerProgress {
  highestUnlockedFloor: number; // 1..6
  clearedFloors: number[];
  trialClearedFloors: number[];
  unlockedFinishes: PieceFinishId[];
  campaignCompleted: boolean;
}

export interface PuzzleStats {
  currentStreak: number;
  bestStreak: number;
  lastSolvedDailyDate: string | null; // Local YYYY-MM-DD
  solvedIds: string[];
  totalSolved: number;
}

export interface TacticalPuzzle {
  id: string;
  title: string;
  motif: string;
  rating: number;
  fen: string; // Starting FEN before optional setupMoveUci
  setupMoveUci?: string; // Optional opponent blunder played on entry for context
  solutionUci: string[]; // Alternating: [playerMove1, opponentReply1, playerMove2, ...]
  explanation: string;
}

export interface RivalProfile {
  id: string;
  name: string;
  wins: number;
  losses: number;
  draws: number;
  gamesPlayed: number;
  accuracySum: number;
  brilliantMoves: number;
  lastPlayedIso: string;
}

export interface WhatsAppMatchPayload {
  v: 1;
  id: string;
  pgn: string;
  w: string;
  b: string;
  t: ThemeId;
  ts: number;
  lc?: MoveClassification;
}

export type DojoDrillId =
  | 'dojo-kq-mate'
  | 'dojo-kr-box'
  | 'dojo-opposition'
  | 'dojo-rule-of-square'
  | 'dojo-lucena'
  | 'dojo-philidor'
  | 'dojo-zugzwang'
  | 'dojo-two-bishops';

export type DojoObjective =
  | 'checkmate'
  | 'promote_safely'
  | 'hold_draw'
  | 'win_pawn_or_promote';

export interface DojoDrillRecord {
  stars: 1 | 2 | 3;
  bestMoves: number;
  completions: number;
  lastCompletedIso: string;
}

export type DojoProgress = Record<string, DojoDrillRecord>;

export interface DojoOverlaySquare {
  square: Square;
  tone: 'gold' | 'cyan' | 'emerald' | 'amber';
  label?: string;
}

export interface RuleOfSquareBounds {
  pawnSquare: Square;
  queenSquare: Square;
  minFile: number; // 0..7 (a..h)
  maxFile: number; // 0..7
  minRank: number; // 0..7 (1..8)
  maxRank: number; // 0..7
  kingInside: boolean;
  enemyKingSquare: Square;
}

export interface DojoCoachGuide {
  squares: DojoOverlaySquare[];
  ruleOfSquare?: RuleOfSquareBounds | null;
  tip: string;
}

export interface EndgameDrill {
  id: DojoDrillId;
  order: number;
  title: string;
  subtitle: string;
  category: 'Checkmate' | 'Pawn Endgame' | 'Rook Endgame' | 'Tactical Trap';
  difficulty: 'Fundamentals' | 'Intermediate' | 'Master';
  fen: string;
  playerColor: Color;
  objective: DojoObjective;
  objectiveLabel: string;
  maxMoves: number;
  starThresholds: [number, number, number]; // [3-star max moves, 2-star max moves, 1-star max moves]
  openingTip: string;
}

export interface PlayerProfile {
  displayName: string;
  elo: number;
  eloHistory: { dateIso: string; elo: number }[];
  unlockedBadges: string[];
  profileBorder: ProfileBorderId;
  unlockedProfileBorders: ProfileBorderId[];
  gamesPlayed: number;
  wins: number;
  draws: number;
  losses: number;
  preferences: UserPreferences;
  puzzleStats: PuzzleStats;
  towerProgress: TowerProgress;
  rivals: RivalProfile[];
  dojoProgress: DojoProgress;
}

export interface WorkerBestMoveRequest {
  id: number;
  type: 'best_move';
  fen: string;
  botId: string;
}

export interface WorkerEvaluateMoveRequest {
  id: number;
  type: 'evaluate_move';
  fenBefore: string;
  moveUci: string;
  fenAfter: string;
  moveHistoryUci: string[];
}

export interface WorkerEvalPositionRequest {
  id: number;
  type: 'eval_position';
  fen: string;
  depth?: number;
}

export interface WorkerDetectMotifsRequest {
  id: number;
  type: 'detect_motifs';
  fenBefore: string;
  moveUci: string;
  fenAfter: string;
}

export type WorkerRequest =
  | WorkerBestMoveRequest
  | WorkerEvaluateMoveRequest
  | WorkerEvalPositionRequest
  | WorkerDetectMotifsRequest;

export type WorkerResponse =
  | {
      id: number;
      type: 'best_move_result';
      uci: string | null;
      san: string | null;
      evalCp: number;
      mateIn: number | null;
      depth: number;
      isBook: boolean;
      openingName: string | null;
    }
  | {
      id: number;
      type: 'evaluate_move_result';
      classification: MoveClassification;
      evalBeforeCp: number;
      evalAfterCp: number;
      mateIn: number | null;
      cpLoss: number;
      accuracy: number;
      bestMoveUci: string | null;
      bestMoveSan: string | null;
      explanation: string;
      openingName: string | null;
    }
  | {
      id: number;
      type: 'eval_position_result';
      evalCp: number;
      mateIn: number | null;
      bestMoveUci: string | null;
      bestMoveSan: string | null;
      depth: number;
    }
  | {
      id: number;
      type: 'detect_motifs_result';
      motif: TacticalMotif | null;
    }
  | {
      id: number;
      type: 'error';
      message: string;
    };
