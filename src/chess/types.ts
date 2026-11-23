import type { Color, PieceSymbol, Square } from 'chess.js';

export type GameMode = 'bot' | 'pass_and_play' | 'analysis';

export type ThemeId = 'gothic' | 'ice' | 'cardboard';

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
}

export interface ThreatInfo {
  hangingSquares: Square[]; // Undefended & attacked
  attackedValuableSquares: Square[]; // Attacked by lower-value piece
  checkedKingSquare: Square | null;
  attackersBySquare: Partial<Record<Square, Square[]>>;
}

export interface EvalScore {
  cp: number; // Always from White's perspective
  mateIn: number | null; // Positive = White mates in N, Negative = Black mates in N
  bestMoveUci: string | null;
  bestMoveSan: string | null;
  depth: number;
}

export interface MatchSummary {
  id: string;
  dateIso: string;
  mode: GameMode;
  botId: string | null;
  botName: string;
  botElo: number;
  playerColor: Color;
  result: 'win' | 'loss' | 'draw';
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
}

export interface UserPreferences {
  theme: ThemeId;
  viewMode: ViewMode;
  muted: boolean;
  showEvalBar: boolean;
  threatRadar: boolean;
  autoFlipPassAndPlay: boolean;
  trainingMode: boolean;
}

export interface PlayerProfile {
  elo: number;
  eloHistory: { dateIso: string; elo: number }[];
  unlockedBadges: string[];
  gamesPlayed: number;
  wins: number;
  draws: number;
  losses: number;
  preferences: UserPreferences;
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

export type WorkerRequest =
  | WorkerBestMoveRequest
  | WorkerEvaluateMoveRequest
  | WorkerEvalPositionRequest;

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
      type: 'error';
      message: string;
    };
