import type { Color } from 'chess.js';
import type { Leaderboard } from '../../hooks/useLeaderboard';
import type { SyncControls } from '../../hooks/useSync';
import type {
  EndgameDrill,
  GameMode,
  GrimoireStage,
  MatchSummary,
  PlayerProfile,
  ProfileBorderId,
  RushMode,
  SavedGameState,
  TacticalPuzzle,
  TrapSpell,
  UserPreferences,
} from '../../chess/types';
import type { LevelId } from '../../chess/level';
import type { HomePlace, HomeSegment, HomeTab } from './places';

export interface HomeProps {
  place: HomePlace;
  onGo: (tab: HomeTab, segment?: HomeSegment) => void;
  profile: PlayerProfile;
  matchHistory: MatchSummary[];
  onUpdatePrefs: (patch: Partial<UserPreferences>) => void;

  savedGame: SavedGameState | null;
  onResumeGame: () => void;
  /** Name of the friend in an unfinished live game, empty if nobody joined yet, null if there is none. */
  savedLiveFriend: string | null;
  isLiveFriendWaiting: boolean;
  onRejoinLive: () => void;

  botId: string;
  onSelectBot: (id: string) => void;
  onChooseLevel: (level: LevelId) => void;
  playerColor: Color;
  onSelectColor: (color: Color) => void;
  onStartGame: (mode: GameMode, color: Color, startFen?: string | null, against?: string) => void;
  towerFloor: number;
  onSelectTowerFloor: (floor: number) => void;
  onStartTower: (floor: number, trial: boolean) => void;
  onStartTournament: () => void;
  onPlayTournamentRound: (round: number, botId: string, color: Color) => void;

  dailyPuzzle: TacticalPuzzle | null;
  dailySolvedToday: boolean;
  activeStreak: number;
  onOpenPuzzle: (puzzle: TacticalPuzzle, isDaily: boolean) => void;
  onPractise: (motif: string | null) => void;
  onStartRush: (mode: RushMode) => void;
  /** The player's own mistakes that are due now, and how many come back on a later day. */
  mistakes: TacticalPuzzle[];
  laterMistakes: number;
  todayKey: string;
  onPractiseMistakes: () => void;
  /** Puzzles that went wrong, split the same way. */
  missedPuzzles: { due: TacticalPuzzle[]; later: number };
  onRetryMissed: () => void;
  board: Leaderboard;

  onOpenDrill: (drill: EndgameDrill) => void;
  onOpenLesson: (lesson: TrapSpell, stage: GrimoireStage) => void;
  onVisionScore: (score: number) => void;
  onRulesRead: () => void;

  playerName: string;
  onChangePlayerName: (name: string) => void;
  friendName: string;
  onChangeFriendName: (name: string) => void;
  onSaveFriend: (name: string) => void;
  onStartLive: (color: Color) => Promise<void>;
  onFindOpponent: () => void;
  liveError: string | null;
  onStartWhatsApp: (color: Color) => void;

  onOpenDna: () => void;
  onOpenReview: (summary: MatchSummary) => void;
  onImported: (summary: MatchSummary) => void;
  onSelectProfileBorder: (border: ProfileBorderId) => void;
  sync: SyncControls;
}
