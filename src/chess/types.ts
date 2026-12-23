import type { HumanLevel } from './maia/pick';
import type { Chess, Color, PieceSymbol, Square } from 'chess.js';
import type { ClockTimes, TimeControlId } from './clock';

export type GameMode = 'bot' | 'tower' | 'whatsapp_rivalry' | 'pass_and_play' | 'analysis' | 'live';

export type ThemeId = 'gothic' | 'ice' | 'cardboard';

/** 'theme' keeps the colours that belong to the chosen setting. */
export type BoardColorId =
  | 'theme'
  | 'green'
  | 'walnut'
  | 'blue'
  | 'sand'
  | 'grey'
  | 'purple'
  | 'emerald'
  | 'cherry'
  | 'ocean'
  | 'rose'
  | 'marble'
  | 'midnight'
  | 'amber'
  | 'mint'
  | 'contrast';

export type RushMode = 'three' | 'five' | 'survival';
export type RushBests = Record<RushMode, number>;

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

/** 2d is the carved set seen from above, classic the plain flat board most chess apps use. */
export type ViewMode = '3d' | '2d' | 'classic';

export type GuidedPlayMode = 'off' | 'nudge' | 'aura';

export interface CriticalPositionHint {
  isCritical: boolean;
  winningMoveCount: number;
  dropCp: number;
  keyPieceSquare: Square | null;
}

export interface GrandPrixParticipant {
  id: string; // 'player' or BotTier.id
  name: string;
  elo: number;
  isPlayer: boolean;
  botId?: string;
}

export type GrandPrixResult = '1-0' | '0-1' | '1/2-1/2';

export interface GrandPrixPairing {
  round: number; // 1..5
  whiteId: string;
  blackId: string;
  result: GrandPrixResult | null;
  simulated?: boolean;
}

export interface GrandPrixState {
  id: string;
  createdAtIso: string;
  currentRound: number; // 1..5
  status: 'active' | 'completed';
  participants: GrandPrixParticipant[];
  pairings: GrandPrixPairing[];
  lastRoundHighlights: string[];
  winnerId: string | null;
  championRewarded: boolean;
}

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
    color: '#22E3D8',
    bgColor: '#12C9BF',
    textColor: '#021F1D',
    order: 0,
  },
  great: {
    id: 'great',
    label: 'Great Move',
    symbol: '!',
    color: '#6FBBFF',
    bgColor: '#3B97F2',
    textColor: '#03101F',
    order: 1,
  },
  best: {
    id: 'best',
    label: 'Best',
    symbol: '★',
    color: '#A8EC2F',
    bgColor: '#90D816',
    textColor: '#111F02',
    order: 2,
  },
  excellent: {
    id: 'excellent',
    label: 'Excellent',
    symbol: '✓',
    color: '#43E394',
    bgColor: '#1FC071',
    textColor: '#031A0E',
    order: 3,
  },
  good: {
    id: 'good',
    label: 'Good',
    symbol: '○',
    color: '#93D67C',
    bgColor: '#56993F',
    textColor: '#FFFFFF',
    order: 4,
  },
  book: {
    id: 'book',
    label: 'Book',
    symbol: 'B',
    color: '#8FA6FF',
    bgColor: '#7F98FF',
    textColor: '#060C2A',
    order: 5,
  },
  inaccuracy: {
    id: 'inaccuracy',
    label: 'Inaccuracy',
    symbol: '?!',
    color: '#FFCB3D',
    bgColor: '#FFC21F',
    textColor: '#1E1400',
    order: 6,
  },
  mistake: {
    id: 'mistake',
    label: 'Mistake',
    symbol: '?',
    color: '#FF9A2E',
    bgColor: '#FF8A14',
    textColor: '#1E0D00',
    order: 7,
  },
  blunder: {
    id: 'blunder',
    label: 'Blunder',
    symbol: '??',
    color: '#FF625C',
    bgColor: '#E2222B',
    textColor: '#FFFFFF',
    order: 8,
  },
};

export interface BotEngineProfile {
  moveTimeMs: number;
  /**
   * Omitted = full strength. Otherwise the bot looks `depth` plies ahead and picks between its top
   * `candidates`; a higher temperature means bigger mistakes, more often. Stockfish's own strength
   * limiter is not used because its weaker settings randomly ignore free pieces.
   */
  human?: { depth: number; candidates: number; temperatureCp: number };
}

export interface BotTier {
  id: string;
  tier: number;
  name: string;
  elo: number;
  depth: number;
  timeBudgetMs: number;
  useQuiescence: boolean;
  useOpeningBook: boolean;
  blunderChance: number;
  /** Plays with a network trained on people of this rating. The engine settings are for when it is not on the phone yet. */
  maia?: HumanLevel;
  /** How this tier plays when Stockfish is available. */
  engine: BotEngineProfile;
  noiseCp: number;
  aggression: number;
  description: string;
  accentColor: string;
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
  /** True until the engine has graded the move; the UI must not show a grade while set. */
  pending?: boolean;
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
  grandPrixRound?: number | null;
  grandPrixRank?: number | null;
  grandPrixWonTournament?: boolean;
  grandPrixTrophiesTotal?: number;
  /** Rewind or suggestions were used, so the result did not count towards Elo. */
  unrated?: boolean;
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
  grandPrixRound?: number | null;
  rewindUsed?: boolean;
  timeControl?: TimeControlId;
  clock?: ClockTimes;
}

export interface UserPreferences {
  theme: ThemeId;
  pieceFinish: PieceFinishId;
  viewMode: ViewMode;
  muted: boolean;
  showEvalBar: boolean;
  threatRadar: boolean;
  /** The player switched threats themselves. Until then they stay off, also for saves from when they were on by default. */
  threatsChosen?: boolean;
  autoFlipPassAndPlay: boolean;
  /** Same phone, flat on the table: the far player's pieces and name are upside down for the near one. */
  facePlayers: boolean;
  trainingMode: boolean;
  instantPremoves: boolean;
  touchMoveIronman: boolean;
  guidedPlayMode: GuidedPlayMode;
  boardColor: BoardColorId;
  /** Shows the engine's move before you play. Only ever used against bots and on the free board. */
  moveSuggestions: boolean;
  /** Ask before a move that gives a piece away, in games against bots without a clock. */
  safetyCheck: boolean;
  /** Show every section of the home screens, also to a new player. */
  showAll?: boolean;
  timeControl: TimeControlId;
  /** The player picked their own clock. Until then every game starts with the usual ten minutes. */
  clockChosen?: boolean;
  liveTimeControl: TimeControlId;
  /** Short buzzes on moves, on phones that have them. */
  vibration: boolean;
  /** Ask before each move in a live game, so a slip of the finger does no harm. */
  confirmMoves: boolean;
  /** A pawn that reaches the last row becomes a queen without asking. */
  autoQueen: boolean;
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
  rating: number;
  /** Puzzles that moved the rating. */
  rated: number;
  rushBest: RushBests;
  /** Puzzles got wrong and not yet known, newest last. */
  missedIds: string[];
  /** The last day that was missed without breaking the streak. */
  restDay: string | null;
}

/** When something the player got wrong comes back. */
export interface ReviewItem {
  /** Clean answers in a row. */
  step: number;
  /** Local YYYY-MM-DD, or empty once it is known. */
  due: string;
  at: number;
}
export type ReviewPlan = Record<string, ReviewItem>;

/** The player's place on the weekly boards. */
export interface BoardStanding {
  /** Public nickname, or null while not taking part. */
  name: string | null;
  /** Proves to the server that later scores come from the same player. Never shown. */
  secret: string | null;
  /** When the player last joined, renamed or left. */
  changedAt: number;
  /** The Monday these scores belong to. */
  week: string;
  best: RushBests;
  /** Rated puzzles this week. */
  rated: number;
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
  /** Set when the position comes from the player's own game: the move they played there. */
  mistake?: { uci: string; san: string };
}

export interface RivalProfile {
  id: string;
  name: string;
  wins: number;
  losses: number;
  draws: number;
  gamesPlayed: number;
  accuracySum: number;
  /** 2 once the sum uses the scoring in review.ts. Older sums were plain averages and read too high. */
  accuracyScale?: 2;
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
  | 'dojo-two-bishops'
  | 'dojo-ladder'
  | 'dojo-bishop-knight'
  | 'dojo-opposition-defense'
  | 'dojo-rook-pawn'
  | 'dojo-breakthrough'
  | 'dojo-triangulation'
  | 'dojo-outside-passer'
  | 'dojo-reti'
  | 'dojo-rook-skewer'
  | 'dojo-vancura'
  | 'dojo-queen-vs-pawn'
  | 'dojo-queen-stalemate'
  | 'dojo-queen-vs-rook'
  | 'dojo-wrong-bishop';

export type DojoObjective =
  | 'checkmate'
  | 'promote_safely'
  | 'hold_draw'
  | 'win_pawn_or_promote'
  | 'win_piece'
  | 'stop_pawn';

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
  category: 'Checkmate' | 'Pawn Endgame' | 'Rook Endgame' | 'Queen Endgame' | 'Bishop Endgame';
  difficulty: 'Fundamentals' | 'Intermediate' | 'Master';
  fen: string;
  playerColor: Color;
  objective: DojoObjective;
  objectiveLabel: string;
  maxMoves: number;
  starThresholds: [number, number, number]; // [3-star max moves, 2-star max moves, 1-star max moves]
  openingTip: string;
  /** Position-aware squares and tip, for drills that keep their coaching with their data. */
  coach?: (chess: Chess, playerMovesPlayed: number) => { squares: DojoOverlaySquare[]; tip: string };
}

export type TrapSpellId =
  | 'scholars-mate-crush'
  | 'fried-liver-attack'
  | 'legals-mate-trap'
  | 'blackburne-shilling-gambit'
  | 'englund-gambit-trap'
  | 'halosar-trap'
  | 'stafford-gambit'
  | 'noahs-ark-trap'
  | LessonSpellId;

export type LessonSpellId =
  | 'stop-fried-liver'
  | 'petrov-copycat'
  | 'damiano-punish'
  | 'fishing-pole'
  | 'mortimer-trap'
  | 'vienna-gambit'
  | 'siberian-trap'
  | 'caro-smothered'
  | 'tennison-gambit'
  | 'qga-punish'
  | 'elephant-trap'
  | 'lasker-trap'
  | 'kieninger-trap'
  | 'back-rank-deflection'
  | 'smothered-mate'
  | 'anastasia-mate'
  | 'arabian-mate'
  | 'boden-mate'
  | 'opera-mate'
  | 'greek-gift'
  | 'royal-fork'
  | 'windmill'
  | 'double-bishop-sacrifice'
  | 'scholars-mate'
  | 'kings-gambit-declined'
  | 'tarrasch-trap'
  | 'dresden-trap'
  | 'ruy-exchange-h5'
  | 'greco-italian'
  | 'philidor-qd5'
  | 'traxler-mate'
  | 'petrov-qe2'
  | 'berlin-discovery'
  | 'latvian-punish'
  | 'wurzburger-trap'
  | 'milner-barry-trap'
  | 'caro-advance-cage'
  | 'reti-tartakower'
  | 'sicilian-smothered'
  | 'sicilian-qa4'
  | 'magnus-smith-trap'
  | 'morra-queen-win'
  | 'dragon-ne6'
  | 'scandinavian-bb5'
  | 'alekhine-hunt'
  | 'modern-bxf7'
  | 'greco-owen'
  | 'rubinstein-trap'
  | 'cambridge-springs-trap'
  | 'fajarowicz-trap'
  | 'trompowsky-qa5'
  | 'london-punish-b2'
  | 'london-beat-bf5'
  | 'dutch-bg6'
  | 'froms-gambit'
  | 'fools-mate';

/** Openings start from move one. Attacks start from a middlegame position. */
export type GrimoireSection = 'opening' | 'attack';

export type GrimoireStage = 'learn' | 'cast';

export interface TrapStep {
  uci: string; // e.g. 'e2e4', 'e1c1'
  color: Color;
  headline: string;
  explanation: string; // Plain-English coaching on why opponent takes bait / why this move crushes
  baitSquare?: Square; // Optional extra square to softly highlight (e.g. hanging Queen / vulnerable f7)
}

export interface TrapSpell {
  id: TrapSpellId | `line:${string}`;
  order: number;
  title: string;
  openingFamily: string;
  playsAs: Color;
  moveCount: number;
  hook: string;
  finisherLabel: string; // e.g. "Forced Checkmate", "Bishop Trapped", "Queen Fork"
  steps: TrapStep[];
  section: GrimoireSection;
  /** Start position for lessons that do not begin at move one. */
  startFen?: string;
  /** How sound the idea is and what to do when the opponent does not fall for it. */
  caution?: string;
  /** Set when this is one line of the opening trainer. It is kept in the review plan, not with the lessons. */
  line?: { openingId: string; index: number; total: number; verdict: string };
}

export interface GrimoireTrapRecord {
  learned: boolean;
  mastered: boolean;
  flawless?: boolean;
  masteredAtIso?: string;
}

export type GrimoireProgress = Record<string, GrimoireTrapRecord>;

export interface PlayerProfile {
  displayName: string;
  elo: number;
  eloHistory: { dateIso: string; elo: number }[];
  unlockedBadges: string[];
  profileBorder: ProfileBorderId;
  unlockedProfileBorders: ProfileBorderId[];
  gamesPlayed: number;
  /** The player has said how well they play, which set the first rating. */
  levelChosen?: boolean;
  wins: number;
  draws: number;
  losses: number;
  preferences: UserPreferences;
  puzzleStats: PuzzleStats;
  towerProgress: TowerProgress;
  rivals: RivalProfile[];
  dojoProgress: DojoProgress;
  grimoireProgress: GrimoireProgress;
  grandPrix: GrandPrixState | null;
  grandPrixTrophies: number;
  /** Mistakes from the player's own games that they have since solved. */
  practicedMistakes: string[];
  /** Mistakes, missed puzzles and opening lines that come back after a while. */
  reviewPlan: ReviewPlan;
  /** What was done today, for the day's plan. */
  today: import('./todayRecord').TodayRecord;
  /** The rules were read to the end. */
  rulesRead: boolean;
  /** Most squares found in one round of board vision. */
  visionBest: number;
  board: BoardStanding;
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

export interface WorkerDetectCriticalPositionRequest {
  id: number;
  type: 'detect_critical_position';
  fen: string;
}

export type WorkerRequest =
  | WorkerBestMoveRequest
  | WorkerEvaluateMoveRequest
  | WorkerEvalPositionRequest
  | WorkerDetectMotifsRequest
  | WorkerDetectCriticalPositionRequest;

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
      type: 'critical_position_result';
      hint: CriticalPositionHint;
    }
  | {
      id: number;
      type: 'error';
      message: string;
    };
