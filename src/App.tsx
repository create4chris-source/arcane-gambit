import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, DEFAULT_POSITION, type Color, type Square } from 'chess.js';
import { getBotById, lastBotGame, suggestBotId, TOO_MANY_LOSSES } from './chess/bots';
import { withLevel, type LevelId } from './chess/level';
import { engineClient } from './chess/engineClient';
import { createGrandPrixTournament } from './chess/grandPrix';
import { hasTimeToThink } from './chess/clock';
import { decodeWhatsAppMatchPayload } from './chess/rivalry';
import { getResultDelayMs } from './chess/specialMoves';
import { canSuggestMoves, isFriendMode } from './chess/help';
import { concealMoveInFog } from './chess/tower';
import type {
  EvaluatedMove,
  GameMode,
  MatchSummary,
  PlayerProfile,
  ProfileBorderId,
  SavedGameState,
  ViewMode,
} from './chess/types';
import { collectMistakes, getDueMistakes } from './chess/mistakes';
import { AppModalSheets, type EndView } from './components/AppModalSheets';
import { SafetyPrompt, type SafetyWarning } from './components/SafetyPrompt';
import { ConfirmDialog, type ConfirmRequest } from './components/ConfirmDialog';
import { LiveJoinSheet, LiveRematchBar, LiveSearchDialog, LiveWaitingCard } from './components/LivePanels';
import { ClassicBoard } from './components/Art';
import type { LastMoveVisual } from './chess/types';
import { CheckmateCinematic } from './components/CheckmateCinematic';
import { EvalBar } from './components/EvalBar';
import { HighlightReelOverlay } from './components/HighlightReelOverlay';
import { NoticeContext } from './components/GameParts';
import { ChallengeSheet } from './components/ChallengeSheet';
import { HomeScreen } from './components/home/HomeScreen';
import { goTo, START_PLACE, type HomePlace, type HomeSegment, type HomeTab } from './components/home/places';
import type { FinishGame, PlayMove } from './hooks/matchTypes';
import { useMediaQuery } from './hooks/useMediaQuery';
import { useAfterMove } from './hooks/useAfterMove';
import { useDojoSession } from './hooks/useDojoSession';
import { useGrimoireSession } from './hooks/useGrimoireSession';
import { useCriticalHint } from './hooks/useCriticalHint';
import { useEnPassantNotice } from './hooks/useEnPassantNotice';
import { useGameEndDelay } from './hooks/useGameEndDelay';
import { usePremove } from './hooks/usePremove';
import { useTacticalMotif } from './hooks/useTacticalMotif';
import { useGameClock } from './hooks/useGameClock';
import { useHighlightReel } from './hooks/useHighlightReel';
import { useSync } from './hooks/useSync';
import { useLiveGame } from './hooks/useLiveGame';
import { useModeLaunchers } from './hooks/useModeLaunchers';
import { useLeaderboard } from './hooks/useLeaderboard';
import { usePuzzleSession, type AppScreenState } from './hooks/usePuzzleSession';
import { useTowerMode } from './hooks/useTowerMode';
import { useVoiceCommand } from './hooks/useVoiceCommand';
import { useWhatsAppRivalry } from './hooks/useWhatsAppRivalry';
import { audioEngine } from './services/audio';
import { setVibration } from './services/haptics';
import {
  DEFAULT_PROFILE,
  loadActiveGame,
  loadMatchHistory,
  loadProfile,
  saveMatchSummary,
  saveProfile,
} from './services/storage';
import { useBoardView } from './hooks/useBoardView';
import { useSuggestions } from './hooks/useSuggestions';
import { useGameFinish } from './hooks/useGameFinish';
import { useBotTurn } from './hooks/useBotTurn';
import { usePlayerMove } from './hooks/usePlayerMove';
import { useSquareTap } from './hooks/useSquareTap';
import { useLiveBoard } from './hooks/useLiveBoard';
import { useEndGameActions } from './hooks/useEndGameActions';
import { useStartOver } from './hooks/useStartOver';
import { useBackAndKeys } from './hooks/useBackAndKeys';
import { gamePlates } from './components/GamePlates';
import { gameNotice } from './components/GameNotice';
import { GameHeader } from './components/GameHeader';
import { GameBoard, loadScene3D } from './components/GameBoard';
import { GameFooter } from './components/GameFooter';
import { GameSidebars } from './components/GameSidebars';

export default function App() {
  // Core chess instance managed via ref + synced fen string for React renders
  const chessRef = useRef<Chess>(new Chess());
  const gameSessionIdRef = useRef<number>(1);
  const moveNonceRef = useRef<number>(1);

  const [screen, setScreen] = useState<AppScreenState>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') return 'playing';
    }
    return 'title';
  });

  // Persistent Player Profile & Match History
  const [profile, setProfile] = useState<PlayerProfile>(DEFAULT_PROFILE);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [matchHistory, setMatchHistory] = useState<MatchSummary[]>([]);
  const [savedGame, setSavedGame] = useState<SavedGameState | null>(null);

  // Match Configuration
  const [mode, setMode] = useState<GameMode>('bot');
  const [botId, setBotId] = useState<string>('scholar');
  const [playerColor, setPlayerColor] = useState<Color>('w');
  const [orientation, setOrientation] = useState<Color>('w');

  // Active Match State
  const [fen, setFen] = useState<string>(() => chessRef.current.fen());
  const [moves, setMoves] = useState<EvaluatedMove[]>([]);
  const [openingName, setOpeningName] = useState<string>('');
  const [evalCp, setEvalCp] = useState<number>(15);
  const [mateIn, setMateIn] = useState<number | null>(null);
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [lastMoveVisual, setLastMoveVisual] = useState<LastMoveVisual | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{ from: Square; to: Square } | null>(
    null,
  );

  // Instant Premoves & Touch-Move Ironman competitive gameplay state
  const premove = usePremove();
  const { origin: premoveOrigin, queued: queuedPremove, queuedRef: queuedPremoveRef, clear: clearPremoveState } = premove;
  const [touchMoveLockedSquare, setTouchMoveLockedSquare] = useState<Square | null>(null);
  const ironmanEligibleRef = useRef<boolean>(false);
  // Rewinding makes a bot game unrated
  const rewindUsedRef = useRef<boolean>(false);
  const { schedule: scheduleGameEnd, skip: skipGameEnd, pendingRef: pendingEndRef } = useGameEndDelay(gameSessionIdRef);
  // Bot moves are graded in the background while the player thinks
  const botGradesRef = useRef<Map<string, Partial<EvaluatedMove>>>(new Map());
  const pendingBotGradeRef = useRef<Promise<void> | null>(null);
  const finalizedSessionRef = useRef<number>(0);
  const instantPremovesRef = useRef<boolean>(DEFAULT_PROFILE.preferences.instantPremoves);
  instantPremovesRef.current = profile.preferences.instantPremoves;

  const clearCompetitiveTurnState = useCallback(() => {
    clearPremoveState();
    setTouchMoveLockedSquare(null);
  }, [clearPremoveState]);

  const restoreIronmanEligible = useCallback((eligible: boolean) => {
    ironmanEligibleRef.current = eligible;
  }, []);

  // Async Engine States
  const [isBotThinking, setIsBotThinking] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);

  // HUD / Controls States
  const [coachExpanded, setCoachExpanded] = useState(false);
  const [showBestMoveArrow, setShowBestMoveArrow] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmRequest, setConfirmRequest] = useState<ConfirmRequest | null>(null);
  const [safetyWarning, setSafetyWarning] = useState<(SafetyWarning & { arrow: { from: Square; to: Square } | null }) | null>(null);
  /** Whether a move that gives a piece away is asked about first. Read when a move is made. */
  const safetyOnRef = useRef(false);
  const confirmMovesRef = useRef(false);
  confirmMovesRef.current = profile.preferences.confirmMoves;
  const profileRef = useRef(profile);
  profileRef.current = profile;
  const savedGameRef = useRef(savedGame);
  savedGameRef.current = savedGame;
  const matchHistoryRef = useRef(matchHistory);
  matchHistoryRef.current = matchHistory;
  /** A WhatsApp game lives in its link, so it never takes the place of another unfinished game. */
  const keepsOtherSave = useCallback(
    (playing: GameMode) =>
      playing === 'whatsapp_rivalry' && Boolean(savedGameRef.current) && savedGameRef.current?.mode !== 'whatsapp_rivalry',
    [],
  );
  const [dnaDrawerOpen, setDnaDrawerOpen] = useState(false);
  // The home needs no 3D, so the engine is fetched once the page is up and quiet
  const wants3D = profile.preferences.viewMode === '3d';
  useEffect(() => {
    if (!profileLoaded || !wants3D) return;
    const timer = window.setTimeout(() => void loadScene3D().catch(() => {}), 2500);
    return () => window.clearTimeout(timer);
  }, [profileLoaded, wants3D]);
  const isNarrow = useMediaQuery('(max-width: 639px) and (orientation: portrait)');
  const isShort = useMediaQuery('(orientation: landscape) and (max-height: 500px)');
  /** On a phone a finished game first shows a small card. A larger screen has room for the report beside the board. */
  const [endView, setEndView] = useState<EndView>('report');
  const isPhoneRef = useRef(false);
  isPhoneRef.current = isNarrow || isShort;
  const [homePlace, setHomePlace] = useState<HomePlace>(START_PLACE);
  const goHomeTab = useCallback((tab: HomeTab, segment?: HomeSegment) => {
    audioEngine.playUiClick();
    setHomePlace((prev) => goTo(prev, tab, segment));
  }, []);
  /** An earlier position being looked at during a game, or null for the live one. */
  const [peekPly, setPeekPly] = useState<number | null>(null);
  const activeGrandPrixRoundRef = useRef<number | null>(null);
  const [resetCameraNonce, setResetCameraNonce] = useState(0);

  // Post-Game Review, Replay Scrubber & Cinematic Highlight Reel
  const [reviewSummary, setReviewSummary] = useState<MatchSummary | null>(null);
  const importedGame = reviewSummary?.id.startsWith('import_') ? reviewSummary : null;
  /** Set further down. A finished WhatsApp link opens its review through it. */
  const openReviewRef = useRef<(summary: MatchSummary) => void>(() => {});
  const [replayPly, setReplayPly] = useState<number>(0);

  const highlightReel = useHighlightReel({
    summary: reviewSummary,
    onSyncReplayPly: setReplayPly,
  });

  const { motif: activeTacticalMotif, isShown: motifBannerVisible, detect: detectAndTriggerMotif, clear: clearTacticalMotif } =
    useTacticalMotif(gameSessionIdRef);

  const movesRef = useRef<EvaluatedMove[]>(moves);
  movesRef.current = moves;
  const withBotGrades = useCallback(
    (list: EvaluatedMove[]) =>
      list.map((m) => {
        const grade = m.pending ? botGradesRef.current.get(`${m.ply}|${m.fenAfter}`) : undefined;
        return grade ? { ...m, ...grade } : m;
      }),
    [],
  );
  const executePlayerMoveRef = useRef<PlayMove>(async () => {});
  const finalizeGameRef = useRef<FinishGame>(async () => {});

  // Modular Wizard's Tower Campaign hook
  const tower = useTowerMode({
    chessRef,
    gameSessionIdRef,
    movesRef,
    finalizeGameRef,
    profile,
    mode,
    screen,
    reviewSummary,
    menuOpen,
    isBotThinking,
    playerColor,
    fen,
    setMode,
    setBotId,
    setPlayerColor,
    setOrientation,
    setFen,
    setMoves,
    setOpeningName,
    setEvalCp,
    setMateIn,
    setSelectedSquare,
    setLastMoveVisual,
    setPendingPromotion,
    setIsBotThinking,
    setIsEvaluating,
    setCoachExpanded,
    setShowBestMoveArrow,
    setReviewSummary,
    setScreen,
    setSavedGame,
  });

  // Modular Serverless WhatsApp Rivalry & Local Friend Rivalry hook
  const rivalry = useWhatsAppRivalry({
    chessRef,
    gameSessionIdRef,
    moveNonceRef,
    finalizeGameRef,
    mode,
    playerColor,
    moves,
    profile,
    setProfile,
    setMode,
    setPlayerColor,
    setOrientation,
    setTowerClockMs: tower.setTowerClockMs,
    setFen,
    setMoves,
    setOpeningName,
    setEvalCp,
    setMateIn,
    setSelectedSquare,
    setLastMoveVisual,
    setPendingPromotion,
    setIsBotThinking,
    setIsEvaluating,
    setCoachExpanded,
    setShowBestMoveArrow,
    setReviewSummary,
    setMenuOpen,
    setScreen,
    setSavedGame,
    openFinishedMatch: ({ id, pgn }) => {
      const plies = pgn ? pgn.split(' ').filter((token) => !/^\d+\.$/.test(token)).length : 0;
      const finished = matchHistoryRef.current.find((m) => m.rivalryMatchId === id && m.totalPlies === plies);
      if (finished) openReviewRef.current(finished);
      return Boolean(finished);
    },
  });

  // Modular Daily & Practice Puzzle Session hook
  const puzzle = usePuzzleSession({
    chessRef,
    gameSessionIdRef,
    moveNonceRef,
    profile,
    setProfile,
    setFen,
    setOrientation,
    setSelectedSquare,
    setPendingPromotion,
    setIsBotThinking,
    setIsEvaluating,
    setReviewSummary,
    setMenuOpen,
    setShowBestMoveArrow,
    setLastMoveVisual,
    setScreen,
    onMoveCommitted: detectAndTriggerMotif,
  });

  const board = useLeaderboard(profile, setProfile, profileLoaded && (screen === 'title' || Boolean(puzzle.rush?.finished)));
  useEffect(() => setVibration(profile.preferences.vibration), [profile.preferences.vibration]);

  // The player's own mistakes from finished and imported games, as positions to solve
  const mistakes = useMemo(() => collectMistakes(matchHistory), [matchHistory]);
  const { due: openMistakes, later: laterMistakes } = useMemo(
    () => getDueMistakes(mistakes, profile.practicedMistakes, profile.reviewPlan, puzzle.todayKey),
    [mistakes, profile.practicedMistakes, profile.reviewPlan, puzzle.todayKey],
  );

  const live = useLiveGame();
  const liveSnapshot = live.snapshot;
  const sync = useSync(profileLoaded, screen === 'title', ({ profile: synced, history }) => {
    setProfile(synced);
    setMatchHistory(history);
    rivalry.setPlayerName(synced.displayName || 'You');
    tower.setTowerFloor(synced.towerProgress.highestUnlockedFloor);
  });
  // No engine help of any kind while two people are playing each other
  const liveSealed = mode === 'live' && !reviewSummary;
  const friendSealed = isFriendMode(mode) && !reviewSummary;

  const clock = useGameClock({
    chessRef,
    plies: moves.length,
    enabled: (mode === 'bot' || mode === 'pass_and_play') && screen === 'playing' && !reviewSummary,
    paused: menuOpen,
    onFlag: (loser, winnerCanMate) => {
      gameSessionIdRef.current++; // drops a bot move that is still being worked out
      setIsBotThinking(false);
      setIsEvaluating(false);
      setSelectedSquare(null);
      setPendingPromotion(null);
      const winnerIsWhite = loser === 'b';
      const winnerIsPlayer = mode === 'bot' ? loser !== playerColor : winnerIsWhite;
      const loserName =
        mode === 'bot'
          ? loser === playerColor
            ? 'You'
            : activeBot.name
          : winnerIsWhite
            ? rivalry.rivalryBlackName
            : rivalry.rivalryWhiteName;
      finalizeGameRef.current(
        movesRef.current,
        `${loserName} ran out of time${winnerCanMate ? '' : '. Draw, not enough pieces to win'}`,
        winnerCanMate ? (winnerIsPlayer ? 'win' : 'loss') : 'draw',
      );
    },
  });

  // The clock of an earlier game stays set, but the Tower and friend links do not use it
  const isClockInPlay = clock.hasClock && (mode === 'bot' || mode === 'pass_and_play');
  const inTournament = activeGrandPrixRoundRef.current !== null;
  const suggestionsAllowed = !reviewSummary && canSuggestMoves(mode, inTournament);
  const suggestionsOn = suggestionsAllowed && profile.preferences.moveSuggestions;
  const [suggestion, setSuggestion] = useState<{ fen: string; from: Square; to: Square } | null>(null);
  const [helpNote, setHelpNote] = useState<string | null>(null);

  // Modular Offline Endgame Dojo Session hook (drills played out against Stockfish)
  const dojo = useDojoSession({
    chessRef,
    gameSessionIdRef,
    moveNonceRef,
    setProfile,
    setFen,
    setOrientation,
    setSelectedSquare,
    setPendingPromotion,
    setIsBotThinking,
    setIsEvaluating,
    setReviewSummary,
    setMenuOpen,
    setShowBestMoveArrow,
    setLastMoveVisual,
    setScreen,
    onMoveCommitted: detectAndTriggerMotif,
  });

  // Modular Offline Trap Grimoire Session hook (opening and attack lessons, 2 stages: Learn & Cast Live)
  const grimoire = useGrimoireSession({
    chessRef,
    gameSessionIdRef,
    moveNonceRef,
    setProfile,
    setFen,
    setOrientation,
    setSelectedSquare,
    setPendingPromotion,
    setIsBotThinking,
    setIsEvaluating,
    setReviewSummary,
    setMenuOpen,
    setShowBestMoveArrow,
    setLastMoveVisual,
    setScreen,
    onMoveCommitted: detectAndTriggerMotif,
  });

  const engineHelpSealed = tower.trialSealsRadarAndEval || friendSealed;
  const effectiveThreatRadar = !engineHelpSealed && profile.preferences.threatRadar;
  const effectiveShowEvalBar = !engineHelpSealed && profile.preferences.showEvalBar;

  const activeBot = useMemo(
    () => getBotById(mode === 'tower' ? tower.activeTowerSpec.botId : botId),
    [mode, tower.activeTowerSpec.botId, botId],
  );

  // An older game opened for review has its own mode and opponent
  const shownMode = reviewSummary?.mode ?? mode;
  const shownBot = reviewSummary?.botId ? getBotById(reviewSummary.botId) : activeBot;

  // Mirror screen state to document.body.dataset.state for clean state-machine observability
  useEffect(() => {
    document.body.dataset.state = menuOpen && screen === 'playing' ? 'paused' : screen;
    if (screen === 'title') {
      clearTacticalMotif();
    }
  }, [screen, menuOpen, clearTacticalMotif]);

  // Ensure any motif auto-clear timer is released cleanly on unmount
  useEffect(() => clearTacticalMotif, [clearTacticalMotif]);

  // Clear touch-move lock whenever board position advances/resets
  useEffect(() => {
    setTouchMoveLockedSquare(null);
  }, [fen]);

  // Keep premove/touch-move competitive flags synchronized cleanly across screens & preference toggles
  useEffect(() => {
    if (screen !== 'playing' || reviewSummary) {
      clearCompetitiveTurnState();
      return;
    }
    if (!profile.preferences.instantPremoves) {
      clearPremoveState();
    }
    if (!profile.preferences.touchMoveIronman) {
      setTouchMoveLockedSquare(null);
      ironmanEligibleRef.current = false;
    } else if (moves.length === 0) {
      ironmanEligibleRef.current = true;
    }
  }, [
    screen,
    reviewSummary,
    moves.length,
    profile.preferences.instantPremoves,
    profile.preferences.touchMoveIronman,
    clearCompetitiveTurnState,
    clearPremoveState,
  ]);

  // Helper to update preferences and persist immediately
  const updatePrefs = useCallback((patch: Partial<PlayerProfile['preferences']>) => {
    setProfile((prev) => {
      const next: PlayerProfile = {
        ...prev,
        preferences: {
          ...prev.preferences,
          ...patch,
        },
      };
      if (patch.muted !== undefined) {
        audioEngine.setMuted(patch.muted);
      }
      saveProfile(next).catch(() => {});
      return next;
    });
  }, []);

  const handleSelectProfileBorder = useCallback((profileBorder: ProfileBorderId) => {
    audioEngine.playUiClick();
    setProfile((prev) => {
      if (profileBorder !== 'default' && !prev.unlockedProfileBorders.includes(profileBorder)) {
        return prev;
      }
      const next: PlayerProfile = { ...prev, profileBorder };
      saveProfile(next).catch(() => {});
      return next;
    });
  }, []);

  // Load persisted profile, match history & unfinished game from IndexedDB/localStorage on mount
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [loadedProfile, loadedHistory, loadedSaved] = await Promise.all([
        loadProfile(),
        loadMatchHistory(),
        loadActiveGame(),
      ]);
      if (cancelled) return;
      setProfile(loadedProfile);
      setBotId(suggestBotId(loadedProfile.elo, lastBotGame(loadedHistory)));
      // Someone new finds the basics first when they open Learn
      if (loadedProfile.gamesPlayed === 0) setHomePlace((prev) => ({ ...prev, segments: { ...prev.segments, learn: 'basics' } }));
      setProfileLoaded(true);
      // Asks the browser not to clear saved progress when the phone runs low on space
      navigator.storage?.persist?.().catch(() => {});
      rivalry.setPlayerName(loadedProfile.displayName || 'You');
      if (loadedProfile.rivals.length > 0) {
        rivalry.setFriendName((prev) => prev || loadedProfile.rivals[0].name);
      }
      tower.setTowerFloor(loadedProfile.towerProgress.highestUnlockedFloor);
      audioEngine.setMuted(loadedProfile.preferences.muted);
      setMatchHistory(loadedHistory);
      matchHistoryRef.current = loadedHistory; // read below, before the next render

      if (loadedSaved && loadedSaved.moves.length > 0) {
        setSavedGame(loadedSaved);
      }

      // Check for an incoming serverless WhatsApp Rivalry `#match=...` hash link
      if (typeof window !== 'undefined' && window.location.hash) {
        const decoded = decodeWhatsAppMatchPayload(window.location.hash);
        if (decoded) {
          rivalry.lastWrittenHashRef.current = window.location.hash;
          rivalry.loadIncomingHashRef.current(decoded);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Back on the home screen after losing to the same bot again and again, an easier one is picked
  useEffect(() => {
    if (screen !== 'title') return;
    const last = lastBotGame(matchHistoryRef.current);
    if (last?.result === 'loss' && last.losses >= TOO_MANY_LOSSES) setBotId(suggestBotId(profileRef.current.elo, last));
  }, [screen]);

  const {
    displayedFen,
    displayedLastMove,
    legalTargetSquares,
    peekedMove,
    latestMove,
    fogState,
    material,
    shownMotif,
    coachMove,
    shownOpeningName,
    captureTargetSquares,
    threats,
    bestMoveArrow,
  } = useBoardView({
    peekPly,
    screen,
    reviewSummary,
    moves,
    setPeekPly,
    highlightReel,
    replayPly,
    fen,
    tower,
    playerColor,
    puzzle,
    activeTacticalMotif,
    isBotThinking,
    dojo,
    grimoire,
    selectedSquare,
    chessRef,
    openingName,
    safetyWarning,
    suggestionsOn,
    suggestion,
    showBestMoveArrow,
    engineHelpSealed,
    lastMoveVisual,
  });

  const enPassantBannerVisible = useEnPassantNotice(displayedFen, screen === 'title' ? null : displayedLastMove);

  const criticalHint = useCriticalHint(
    fen,
    profile.preferences.guidedPlayMode !== 'off' &&
      screen === 'playing' &&
      !reviewSummary &&
      !highlightReel.isPlaying &&
      !isFriendMode(mode) &&
      !isBotThinking &&
      !chessRef.current.isGameOver() &&
      ((mode !== 'bot' && mode !== 'tower') || chessRef.current.turn() === playerColor),
  );

  // Moves are graded as they are played, but a position of one's own needs a first look
  const isFreshCustomStart = screen === 'playing' && moves.length === 0 && fen !== DEFAULT_POSITION;
  useEffect(() => {
    if (!isFreshCustomStart) return;
    let cancelled = false;
    engineClient
      .evaluatePosition(fen)
      .then((found) => {
        if (cancelled) return;
        setEvalCp(found.evalCp);
        setMateIn(found.mateIn);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isFreshCustomStart, fen]);

  const { toggleSuggestions } = useSuggestions({
    suggestionsOn,
    screen,
    isBotThinking,
    chessRef,
    mode,
    playerColor,
    fen,
    rewindUsedRef,
    setSuggestion,
    helpNote,
    setHelpNote,
    profile,
    updatePrefs,
  });

  // Load the engine early, then let it study each position while the player is thinking so that
  // their move can be graded the moment it lands.
  useEffect(() => {
    const timer = window.setTimeout(() => engineClient.warmUp(), 600);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (screen !== 'playing' || reviewSummary || isBotThinking) return;
    const isHumanTurn =
      (mode !== 'bot' && mode !== 'tower' && mode !== 'whatsapp_rivalry' && mode !== 'live') ||
      chessRef.current.turn() === playerColor;
    if (isHumanTurn) engineClient.prepare(fen);
  }, [fen, screen, mode, playerColor, reviewSummary, isBotThinking]);

  useEffect(() => {
    if (moves.length === 0) {
      // A game from another starting position is never rated
      rewindUsedRef.current = chessRef.current.fen() !== DEFAULT_POSITION;
      botGradesRef.current.clear();
    }
  }, [moves.length]);

  const { finalizeGame, openReview } = useGameFinish({
    setReviewSummary,
    setMatchHistory,
    profileRef,
    setProfile,
    gameSessionIdRef,
    setOrientation,
    setEndView,
    setReplayPly,
    setScreen,
    openReviewRef,
    finalizedSessionRef,
    pendingBotGradeRef,
    movesRef,
    withBotGrades,
    chessRef,
    mode,
    live,
    playerColor,
    rivalry,
    activeBot,
    rewindUsedRef,
    tower,
    activeGrandPrixRoundRef,
    openingName,
    ironmanEligibleRef,
    keepsOtherSave,
    setSavedGame,
    isPhoneRef,
    profile,
  });

  finalizeGameRef.current = finalizeGame;

  const { triggerBotTurn } = useBotTurn({
    mode,
    tower,
    botId,
    playerColor,
    chessRef,
    setIsBotThinking,
    gameSessionIdRef,
    clock,
    queuedPremoveRef,
    openingName,
    setOpeningName,
    evalCp,
    setMoves,
    setFen,
    setEvalCp,
    setMateIn,
    moveNonceRef,
    setLastMoveVisual,
    pendingBotGradeRef,
    botGradesRef,
    detectAndTriggerMotif,
    profile,
    ironmanEligibleRef,
    rewindUsedRef,
    activeGrandPrixRoundRef,
    setSavedGame,
    clearPremoveState,
    scheduleGameEnd,
    finalizeGame,
    instantPremovesRef,
    executePlayerMoveRef,
    premove,
  });

  const { executePlayerMove } = usePlayerMove({
    chessRef,
    safetyOnRef,
    gameSessionIdRef,
    movesRef,
    setPendingPromotion,
    setSafetyWarning,
    executePlayerMoveRef,
    mode,
    confirmMovesRef,
    live,
    tower,
    botId,
    playerColor,
    setSelectedSquare,
    setTouchMoveLockedSquare,
    clearPremoveState,
    setShowBestMoveArrow,
    openingName,
    setOpeningName,
    evalCp,
    mateIn,
    setMoves,
    setFen,
    setLastMoveVisual,
    moveNonceRef,
    detectAndTriggerMotif,
    profile,
    setOrientation,
    rivalry,
    setIsEvaluating,
    withBotGrades,
    setEvalCp,
    setMateIn,
    ironmanEligibleRef,
    rewindUsedRef,
    activeGrandPrixRoundRef,
    clock,
    keepsOtherSave,
    setSavedGame,
    scheduleGameEnd,
    finalizeGame,
    triggerBotTurn,
  });

  executePlayerMoveRef.current = executePlayerMove;
  // A fast clock leaves no time for questions, and touch-move means the piece has to move anyway
  safetyOnRef.current =
    profile.preferences.safetyCheck &&
    (mode === 'bot' || mode === 'tower') &&
    !engineHelpSealed &&
    (!isClockInPlay || hasTimeToThink(clock.controlId)) &&
    tower.towerClockMs === null &&
    !profile.preferences.touchMoveIronman;
  // The question belongs to one position
  useEffect(() => setSafetyWarning(null), [fen, screen]);

  // Optional Wizard Voice Command (Web Speech API, gracefully hidden on unsupported browsers)
  const voiceCanAcceptMove =
    screen === 'playing' &&
    !reviewSummary &&
    !highlightReel.isPlaying &&
    !chessRef.current.isGameOver() &&
    (mode === 'bot' || mode === 'tower'
      ? !isBotThinking && chessRef.current.turn() === playerColor
      : mode === 'whatsapp_rivalry' || mode === 'live'
        ? chessRef.current.turn() === playerColor
        : true);

  const voiceCommand = useVoiceCommand({
    enabled: screen === 'playing' && !reviewSummary && !highlightReel.isPlaying,
    canAcceptMove: voiceCanAcceptMove,
    fen,
    touchMoveLockedSquare,
    pendingPromotion,
    onExecuteMove: executePlayerMove,
  });

  const { handleSquareClick } = useSquareTap({
    chessRef,
    selectedSquare,
    legalTargetSquares,
    setPendingPromotion,
    setSelectedSquare,
    peekedMove,
    setPeekPly,
    screen,
    puzzle,
    dojo,
    grimoire,
    reviewSummary,
    mode,
    isBotThinking,
    playerColor,
    profile,
    premove,
    touchMoveLockedSquare,
    setTouchMoveLockedSquare,
    executePlayerMove,
    clearPremoveState,
  });

  // Unified Mode Launchers, Resume, Undo & Wizard's DNA Target Jump hook
  const launchers = useModeLaunchers({
    chessRef,
    gameSessionIdRef,
    moveNonceRef,
    rewindUsedRef,
    towerClockMsRef: tower.towerClockMsRef,
    mode,
    botId,
    playerColor,
    playerName: rivalry.playerName,
    friendName: rivalry.friendName,
    rivalryWhiteName: rivalry.rivalryWhiteName,
    rivalryBlackName: rivalry.rivalryBlackName,
    rivalryMatchId: rivalry.rivalryMatchId,
    rivalryLastMoveTs: rivalry.rivalryLastMoveTs,
    rivalryMinPlyForUndo: rivalry.rivalryMinPlyForUndo,
    towerFloor: tower.towerFloor,
    towerTrialEnabled: tower.towerTrialEnabled,
    activeTowerBotId: tower.activeTowerSpec.botId,
    trialDisablesRewind: tower.trialDisablesRewind,
    profile,
    savedGame,
    moves,
    reviewSummary,
    dailyPuzzleId: puzzle.dailyPuzzle?.id ?? null,
    setProfile,
    setMode,
    setBotId,
    setPlayerColor,
    setOrientation,
    setTowerFloor: tower.setTowerFloor,
    setTowerTrialEnabled: tower.setTowerTrialEnabled,
    setTowerClockMs: tower.setTowerClockMs,
    setRivalryWhiteName: rivalry.setRivalryWhiteName,
    setRivalryBlackName: rivalry.setRivalryBlackName,
    setRivalryMatchId: rivalry.setRivalryMatchId,
    setRivalryLastMoveTs: rivalry.setRivalryLastMoveTs,
    setRivalryMinPlyForUndo: rivalry.setRivalryMinPlyForUndo,
    setFen,
    setMoves,
    setOpeningName,
    setEvalCp,
    setMateIn,
    setSelectedSquare,
    setLastMoveVisual,
    setPendingPromotion,
    setIsBotThinking,
    setIsEvaluating,
    setCoachExpanded,
    setShowBestMoveArrow,
    setReviewSummary,
    setMenuOpen,
    setDnaDrawerOpen,
    setScreen,
    setSavedGame,
    updatePrefs,
    syncWhatsAppHash: rivalry.syncWhatsAppHash,
    handleStartTowerFloor: tower.handleStartTowerFloor,
    handleStartWhatsAppRivalry: rivalry.handleStartWhatsAppRivalry,
    launchPuzzle: puzzle.launchPuzzle,
    onClearCompetitiveState: clearCompetitiveTurnState,
    onRestoreIronman: restoreIronmanEligible,
    triggerBotTurn,
    resetClock: clock.reset,
    clockForSave: clock.forSave,
    finishGame: (finished) => void finalizeGameRef.current(finished),
    keepsOtherSave,
  });

  useLiveBoard({
    liveSnapshot,
    live,
    chessRef,
    gameSessionIdRef,
    rivalry,
    setMode,
    setPlayerColor,
    setOrientation,
    tower,
    clock,
    setFen,
    setMoves,
    setOpeningName,
    setEvalCp,
    setMateIn,
    setSelectedSquare,
    clearCompetitiveTurnState,
    setLastMoveVisual,
    setPendingPromotion,
    setIsBotThinking,
    setIsEvaluating,
    setCoachExpanded,
    setShowBestMoveArrow,
    setReviewSummary,
    setMenuOpen,
    setScreen,
    finalizeGameRef,
    executePlayerMoveRef,
    mode,
    screen,
    movesRef,
  });

  const reviewMistakes = useMemo(
    () =>
      reviewSummary
        ? getDueMistakes(collectMistakes([reviewSummary]), profile.practicedMistakes, profile.reviewPlan, puzzle.todayKey).due
        : [],
    [reviewSummary, profile.practicedMistakes, profile.reviewPlan, puzzle.todayKey],
  );
  const handlePractiseMistakes = (list: typeof mistakes) => {
    const activeId = puzzle.activePuzzle?.id;
    const next = list.find((m) => m.id !== activeId) ?? list[0];
    if (next) puzzle.launchPuzzle(next, false);
  };

  // Open Wizard's DNA Player Profile Drawer
  const handleOpenDnaDrawer = useCallback(() => {
    audioEngine.playUiClick();
    setDnaDrawerOpen(true);
  }, []);

  const handleStartNewGrandPrix = useCallback(() => {
    audioEngine.playUiClick();
    activeGrandPrixRoundRef.current = null;
    setProfile((prev) => {
      const freshGp = createGrandPrixTournament(
        rivalry.playerName || prev.displayName,
        prev.elo,
      );
      const updated = { ...prev, grandPrix: freshGp };
      saveProfile(updated);
      return updated;
    });
  }, [rivalry.playerName]);

  const handleLaunchGrandPrixRound = useCallback(
    (round: number, opponentBotId: string, color: Color) => {
      audioEngine.playUiClick();
      if (savedGame && savedGame.grandPrixRound === round) {
        // This round was already begun, so it goes on from where it stood
        activeGrandPrixRoundRef.current = round;
        launchers.handleResumeSavedMatch();
        return;
      }
      startOverSavedRef.current(() => {
        setReviewSummary(null);
        activeGrandPrixRoundRef.current = round;
        launchers.handleSwitchGameMode('bot', opponentBotId, color);
      });
    },
    [launchers, savedGame],
  );

  const handleReturnToTitle = useCallback(
    (playClick = false) => {
      if (playClick) audioEngine.playUiClick();
      if (pendingEndRef.current?.session === gameSessionIdRef.current) {
        // The game is decided and only its last animation is still playing, so it must be counted
        setMenuOpen(false);
        skipGameEnd();
        return;
      }
      gameSessionIdRef.current++;
      activeGrandPrixRoundRef.current = null;
      clearCompetitiveTurnState();
      setIsBotThinking(false);
      setReviewSummary(null);
      puzzle.endRush();
      setScreen('title');
    },
    [clearCompetitiveTurnState, puzzle.endRush, skipGameEnd],
  );

  const { handleResignAndReview, handleOfferDraw } = useEndGameActions({
    movesRef,
    gameSessionIdRef,
    latestMove,
    evalCp,
    mateIn,
    playerColor,
    finalizeGameRef,
    setHelpNote,
    activeBot,
    mode,
    live,
    setConfirmRequest,
    rewindUsedRef,
    tower,
  });

  const { startOverSavedRef, startOverSaved, startTower, playAgain } = useStartOver({
    profileRef,
    setProfile,
    setMatchHistory,
    savedGame,
    setConfirmRequest,
    activeGrandPrixRoundRef,
    rewindUsedRef,
    clearCompetitiveTurnState,
    tower,
    rivalry,
    importedGame,
    launchers,
    botId,
  });

  /** Leaves whatever is open for one section of the home screen. */
  const openHome = (tab: HomeTab, segment?: HomeSegment) => {
    setHomePlace((prev) => goTo(prev, tab, segment));
    handleReturnToTitle(true);
  };

  const updatePrefsWithClick = (patch: Partial<PlayerProfile['preferences']>) => {
    updatePrefs(patch);
    audioEngine.playUiClick();
  };

  const handleChooseLevel = (level: LevelId) => {
    audioEngine.playUiClick();
    const next = withLevel(profileRef.current, level);
    setProfile(next);
    setBotId(suggestBotId(next.elo));
    void saveProfile(next);
  };

  const handleVisionScore = (score: number) => {
    if (score <= profileRef.current.visionBest) return;
    setProfile((prev) => {
      const next: PlayerProfile = { ...prev, visionBest: Math.max(prev.visionBest, score) };
      saveProfile(next).catch(() => {});
      return next;
    });
  };

  const handleRulesRead = () => {
    if (profileRef.current.rulesRead) return;
    setProfile((prev) => {
      const next: PlayerProfile = { ...prev, rulesRead: true };
      saveProfile(next).catch(() => {});
      return next;
    });
  };

  useBackAndKeys({
    screen,
    mode,
    liveSnapshot,
    setConfirmRequest,
    handleReturnToTitle,
    pendingPromotion,
    setPendingPromotion,
    highlightReel,
    live,
    sync,
    profileLoaded,
    setHomePlace,
    reviewSummary,
    isClockInPlay,
    tower,
    queuedPremoveRef,
    premove,
    clearPremoveState,
    setMenuOpen,
  });

  // Build paired move rows for desktop Move Sheet
  const moveRows = useMemo(() => {
    const src = reviewSummary
      ? reviewSummary.moves
      : fogState
        ? moves.map((m) => concealMoveInFog(m, playerColor))
        : friendSealed
          ? moves.map((m): EvaluatedMove => ({ ...m, classification: 'good' }))
          : moves;
    const rows: { num: number; white?: EvaluatedMove; black?: EvaluatedMove }[] = [];
    for (let i = 0; i < src.length; i += 2) {
      rows.push({
        num: i / 2 + 1,
        white: src[i],
        black: src[i + 1],
      });
    }
    return rows;
  }, [moves, reviewSummary, fogState, friendSealed, playerColor]);

  const canUndo =
    !reviewSummary &&
    !tower.trialDisablesRewind &&
    mode !== 'live' &&
    moves.length > 0 &&
    ((mode !== 'bot' && mode !== 'tower') || moves.some((m) => m.color === playerColor)) &&
    (mode === 'whatsapp_rivalry'
      ? moves.length > rivalry.rivalryMinPlyForUndo
      : (mode !== 'bot' && mode !== 'tower') || profile.preferences.trainingMode);

  const currentTurn = new Chess(peekedMove ? fen : displayedFen).turn();

  // The phone lies flat between two people, so each gets a strip of their own at their end
  const faceToFace =
    screen === 'playing' && mode === 'pass_and_play' && profile.preferences.facePlayers && !reviewSummary && !highlightReel.isPlaying;
  const viewMode = faceToFace && profile.preferences.viewMode === '3d' ? '2d' : profile.preferences.viewMode;
  const chooseView = (next: ViewMode) => {
    audioEngine.playUiClick();
    updatePrefs({ viewMode: next });
  };
  const { tablePlayer, playerPlate } = gamePlates({
    rivalry,
    orientation,
    currentTurn,
    material,
    clock,
    importedGame,
    shownMode,
    reviewSummary,
    playerColor,
    mode,
    liveSnapshot,
    moves,
    live,
    displayedLastMove,
    shownBot,
    isBotThinking,
    handleResignAndReview,
    voiceCommand,
  });

  const topColor: Color = orientation === 'w' ? 'b' : 'w';
  const isFlat = viewMode !== '3d' && !highlightReel.isPlaying;
  const hasCoach = screen !== 'playing' || !friendSealed;

  // The result of a puzzle or lesson waits for the last move, and closes to leave the board in view
  const hasResult =
    (screen === 'puzzle' && !puzzle.rush && puzzle.puzzleFeedback === 'solved') ||
    (screen === 'dojo' && dojo.dojoStatus !== 'playing') ||
    (screen === 'grimoire' && grimoire.status !== 'playing');
  const [isResultDue, showResultNow] = useAfterMove(hasResult, getResultDelayMs(Boolean(displayedLastMove?.isCheckmate)));
  const [resultClosed, setResultClosed] = useState(false);
  useEffect(() => setResultClosed(false), [hasResult]);
  const closedResult = isResultDue && resultClosed;
  const nextPuzzle = () => {
    if (puzzle.activePuzzle?.mistake && openMistakes.length > 0) handlePractiseMistakes(openMistakes);
    else if (puzzle.retrying && puzzle.missedPuzzles.due.length > 0) void puzzle.launchMissed();
    else void puzzle.launchPractice(puzzle.isDailySession ? null : puzzle.practiceMotif);
  };

  const showsReview = Boolean(reviewSummary) && endView !== 'card';
  const { notice, mateKey, mateTone } = gameNotice({
    displayedLastMove,
    screen,
    mode,
    playerColor,
    moves,
    activeBot,
    rivalry,
    reviewSummary,
    highlightReel,
    displayedFen,
    latestMove,
    voiceCommand,
    helpNote,
    queuedPremove,
    touchMoveLockedSquare,
    enPassantBannerVisible,
    shownMotif,
    motifBannerVisible,
    criticalHint,
    profile,
  });

  const hasStrip = screen !== 'playing' ? !showsReview : !faceToFace && !friendSealed;

  // Whose pieces can be picked up by dragging
  const dragColor: Color | null =
    reviewSummary || highlightReel.isPlaying
      ? null
      : screen === 'puzzle'
        ? puzzle.puzzlePlayerColor
        : screen === 'playing' && !(mode === 'pass_and_play' || mode === 'analysis')
          ? playerColor
          : currentTurn;

  return (
    <ClassicBoard.Provider value={profile.preferences.viewMode === 'classic'}>
    <NoticeContext.Provider value={notice}>
    <div className="relative w-full h-[100dvh] overflow-hidden bg-void text-ivory flex flex-col">
      {/* Main Interactive Workspace */}
      <div className="relative flex-1 min-h-0 flex flex-col lg:flex-row">
        {/* The coach, the board between its two players, and the controls */}
        {/* On wide screens the review stands beside the board, not on it */}
        <div
          data-flat={isFlat || undefined}
          data-quiet={!hasCoach || undefined}
          data-review={showsReview || undefined}
          className={`game-column relative flex-1 min-w-0 min-h-0 flex flex-col short:flex-row ${
            reviewSummary && !highlightReel.isPlaying ? 'md:roomy:pr-[420px]' : ''
          }`}
        >
          {notice && !hasStrip && <div className="notice-shelf slab game-row">{notice}</div>}
          <GameHeader
            screen={screen}
            puzzle={puzzle}
            handleReturnToTitle={handleReturnToTitle}
            currentTurn={currentTurn}
            profile={profile}
            updatePrefs={updatePrefs}
            closedResult={closedResult}
            nextPuzzle={nextPuzzle}
            dojo={dojo}
            setResultClosed={setResultClosed}
            grimoire={grimoire}
            faceToFace={faceToFace}
            tablePlayer={tablePlayer}
            topColor={topColor}
            isShort={isShort}
            orientation={orientation}
            highlightReel={highlightReel}
            mode={mode}
            reviewSummary={reviewSummary}
            tower={tower}
            playerColor={playerColor}
            isBotThinking={isBotThinking}
            rivalry={rivalry}
            latestMove={latestMove}
            moves={moves}
            chessRef={chessRef}
            launchers={launchers}
            liveSealed={liveSealed}
            liveSnapshot={liveSnapshot}
            live={live}
            playerPlate={playerPlate}
            friendSealed={friendSealed}
            coachMove={coachMove}
            effectiveShowEvalBar={effectiveShowEvalBar}
            isNarrow={isNarrow}
            shownOpeningName={shownOpeningName}
            isEvaluating={isEvaluating}
            coachExpanded={coachExpanded}
            setCoachExpanded={setCoachExpanded}
            showBestMoveArrow={showBestMoveArrow}
            setShowBestMoveArrow={setShowBestMoveArrow}
            canUndo={canUndo}
          />
          <div
            data-board-stage
            className={`relative min-h-0 flex items-stretch justify-center ${isNarrow ? 'flex-col' : ''}`}
          >
            {(screen === 'playing' || (reviewSummary && !showsReview)) && !highlightReel.isPlaying && (
              <EvalBar
                evalCp={latestMove ? latestMove.evalAfterCp : evalCp}
                mateIn={latestMove ? latestMove.mateIn ?? null : mateIn}
                orientation={orientation}
                visible={effectiveShowEvalBar}
                horizontal={isNarrow}
                isMate={Boolean(latestMove?.isCheckmate)}
              />
            )}

            <div data-board className="relative flex-1 min-w-0 min-h-0 overflow-hidden">
              <GameBoard
                profileLoaded={profileLoaded}
                screen={screen}
                viewMode={viewMode}
                highlightReel={highlightReel}
                displayedFen={displayedFen}
                orientation={orientation}
                profile={profile}
                fogState={fogState}
                playerColor={playerColor}
                selectedSquare={selectedSquare}
                legalTargetSquares={legalTargetSquares}
                captureTargetSquares={captureTargetSquares}
                displayedLastMove={displayedLastMove}
                effectiveThreatRadar={effectiveThreatRadar}
                threats={threats}
                bestMoveArrow={bestMoveArrow}
                reviewSummary={reviewSummary}
                premoveOrigin={premoveOrigin}
                queuedPremove={queuedPremove}
                touchMoveLockedSquare={touchMoveLockedSquare}
                grimoire={grimoire}
                dojo={dojo}
                shownMotif={shownMotif}
                voiceCommand={voiceCommand}
                criticalHint={criticalHint}
                resetCameraNonce={resetCameraNonce}
                handleSquareClick={handleSquareClick}
                faceToFace={faceToFace}
                showsReview={showsReview}
                closedResult={closedResult}
                moves={moves}
                rewindUsedRef={rewindUsedRef}
                dragColor={dragColor}
                latestMove={latestMove}
              />
              {liveSealed && liveSnapshot && (
                <LiveWaitingCard
                  snapshot={liveSnapshot}
                  inviteUrl={live.inviteUrl}
                  onEnableAlerts={live.enableAlerts}
                  onCancel={() => handleReturnToTitle(true)}
                />
              )}

              <CheckmateCinematic mateKey={mateKey} tone={mateTone} onSkip={screen === 'playing' ? skipGameEnd : showResultNow} />
            </div>
          </div>

          <GameFooter
            screen={screen}
            puzzle={puzzle}
            profile={profile}
            chooseView={chooseView}
            openHome={openHome}
            setResetCameraNonce={setResetCameraNonce}
            dojo={dojo}
            grimoire={grimoire}
            highlightReel={highlightReel}
            isShort={isShort}
            faceToFace={faceToFace}
            tablePlayer={tablePlayer}
            orientation={orientation}
            playerPlate={playerPlate}
            showsReview={showsReview}
            fogState={fogState}
            moves={moves}
            peekedMove={peekedMove}
            peekPly={peekPly}
            setPeekPly={setPeekPly}
            viewMode={viewMode}
            effectiveThreatRadar={effectiveThreatRadar}
            canUndo={canUndo}
            friendSealed={friendSealed}
            tower={tower}
            liveSealed={liveSealed}
            engineHelpSealed={engineHelpSealed}
            suggestionsAllowed={suggestionsAllowed}
            toggleSuggestions={toggleSuggestions}
            launchers={launchers}
            updatePrefs={updatePrefs}
            setMenuOpen={setMenuOpen}
          />
        </div>

        <GameSidebars
          screen={screen}
          puzzle={puzzle}
          profile={profile}
          openHome={openHome}
          dojo={dojo}
          grimoire={grimoire}
          reviewSummary={reviewSummary}
          shownOpeningName={shownOpeningName}
          moveRows={moveRows}
          engineHelpSealed={engineHelpSealed}
          effectiveThreatRadar={effectiveThreatRadar}
          threats={threats}
        />
      </div>

      {/* Cinematic 3D Highlight Reel HUD (top callout + bottom-right Skip pill) */}
      <HighlightReelOverlay
        isPlaying={highlightReel.isPlaying}
        moments={highlightReel.moments}
        activeIndex={highlightReel.activeIndex}
        phase={highlightReel.phase}
        onSkipToReview={() => highlightReel.stopReel(true)}
      />

      {screen === 'title' && profileLoaded && (
        <HomeScreen
          place={homePlace}
          onGo={goHomeTab}
          profile={profile}
          matchHistory={matchHistory}
          onUpdatePrefs={updatePrefsWithClick}
          savedGame={savedGame}
          onResumeGame={() => {
            activeGrandPrixRoundRef.current = savedGame?.grandPrixRound ?? null;
            launchers.handleResumeSavedMatch();
          }}
          savedLiveFriend={live.saved ? (live.saved.friendId ? live.saved.friendName : '') : null}
          isLiveFriendWaiting={live.isWaitedFor}
          onRejoinLive={() => void live.rejoin()}
          botId={botId}
          onSelectBot={(id) => {
            audioEngine.playUiClick();
            setBotId(id);
          }}
          onChooseLevel={handleChooseLevel}
          playerColor={playerColor}
          onSelectColor={setPlayerColor}
          onStartGame={(nextMode, color, startFen, against) =>
            startOverSaved(() => {
              activeGrandPrixRoundRef.current = null;
              launchers.handleSwitchGameMode(nextMode, against ?? botId, color, startFen);
            })
          }
          towerFloor={tower.towerFloor}
          onSelectTowerFloor={(floor) => {
            audioEngine.playUiClick();
            tower.setTowerFloor(floor);
          }}
          onStartTower={startTower}
          onStartTournament={handleStartNewGrandPrix}
          onPlayTournamentRound={handleLaunchGrandPrixRound}
          dailyPuzzle={puzzle.dailyPuzzle}
          dailySolvedToday={puzzle.dailySolvedToday}
          activeStreak={puzzle.activeStreak}
          onOpenPuzzle={puzzle.launchPuzzle}
          onPractise={(motif) => void puzzle.launchPractice(motif)}
          onStartRush={(rushMode) => void puzzle.launchRush(rushMode)}
          mistakes={openMistakes}
          laterMistakes={laterMistakes}
          missedPuzzles={puzzle.missedPuzzles}
          todayKey={puzzle.todayKey}
          onPractiseMistakes={() => handlePractiseMistakes(openMistakes)}
            onRetryMissed={() => void puzzle.launchMissed()}
          board={board}
          onOpenDrill={dojo.launchDojoDrill}
          onOpenLesson={grimoire.launchTrap}
          onVisionScore={handleVisionScore}
          onRulesRead={handleRulesRead}
          playerName={rivalry.playerName}
          onChangePlayerName={rivalry.handleChangePlayerName}
          friendName={rivalry.friendName}
          onChangeFriendName={rivalry.setFriendName}
          onSaveFriend={rivalry.handleSaveFriend}
          onStartLive={(color) => live.host(rivalry.playerName, color, profile.preferences.liveTimeControl)}
          onFindOpponent={() => void live.findOpponent(profile.elo)}
          liveError={live.error}
          onStartWhatsApp={(color) =>
            startOverSaved(() => {
              activeGrandPrixRoundRef.current = null;
              rivalry.handleStartWhatsAppRivalry(color);
            })
          }
          onOpenDna={handleOpenDnaDrawer}
          onOpenReview={openReview}
          onImported={(summary) => {
            saveMatchSummary(summary).then(setMatchHistory).catch(() => {});
            setOrientation(summary.playerColor);
            setEndView('report');
            setReviewSummary(summary);
            setReplayPly(summary.moves.length);
            setScreen('gameover');
          }}
          onSelectProfileBorder={handleSelectProfileBorder}
          sync={sync}
        />
      )}

      <AppModalSheets
        screen={screen}
        profile={profile}
        mode={mode}
        orientation={orientation}
        currentChessTurn={chessRef.current.turn()}
        playerName={rivalry.playerName}
        matchHistory={matchHistory}
        puzzle={puzzle}
        dojo={dojo}
        grimoire={grimoire}
        suggestionsAllowed={suggestionsAllowed}
        rewindSealed={tower.trialDisablesRewind}
        radarSealed={tower.trialSealsRadarAndEval}
        mistakesLeft={openMistakes.length}
        board={board}
        reviewMistakes={reviewMistakes.length}
        pendingPromotion={pendingPromotion}
        menuOpen={menuOpen}
        dnaDrawerOpen={dnaDrawerOpen}
        reviewSummary={reviewSummary}
        replayPly={replayPly}
        highlightReelPlaying={highlightReel.isPlaying}
        highlightCount={highlightReel.highlightCount}
        resultReady={isResultDue && !resultClosed}
        onCloseResult={() => setResultClosed(true)}
        onNextPuzzle={nextPuzzle}
        endView={endView}
        onEndView={setEndView}
        onGoHome={openHome}
        onLeaveGame={() => handleReturnToTitle(false)}
        onUpdatePrefs={updatePrefsWithClick}
        onPractiseReviewMistakes={() => handlePractiseMistakes(reviewMistakes)}
        onExecutePlayerMove={executePlayerMove}
        onCancelPromotion={() => setPendingPromotion(null)}
        onCloseMenu={() => setMenuOpen(false)}
        onCloseDnaDrawer={() => setDnaDrawerOpen(false)}
        onLaunchDnaTarget={(action) => {
          if (action.type === 'puzzle') {
            launchers.handleLaunchDnaTarget(action);
            return;
          }
          startOverSaved(() => {
            activeGrandPrixRoundRef.current = null;
            launchers.handleLaunchDnaTarget(action);
          });
        }}
        onLaunchDrill={dojo.launchDojoDrill}
        onLaunchLesson={grimoire.launchTrap}
        onFlipBoard={() => setOrientation((o) => (o === 'w' ? 'b' : 'w'))}
        onStartNewMatch={() => {
          if (mode === 'live') {
            live.gameRef.current?.requestRematch();
            return;
          }
          if (reviewSummary?.mode === 'live') {
            openHome('friends', 'live');
            return;
          }
          startOverSaved(() => {
            activeGrandPrixRoundRef.current = null;
            if (reviewSummary) playAgain(reviewSummary);
            else launchers.handleStartNewMatch();
          });
        }}
        onPlayFromHere={(from) => {
          const color = reviewSummary?.playerColor ?? playerColor;
          startOverSaved(() => {
            activeGrandPrixRoundRef.current = null;
            launchers.handleSwitchGameMode('bot', botId, color, from === DEFAULT_POSITION ? null : from);
          });
        }}
        onStartTowerFloor={startTower}
        onOfferDraw={mode === 'bot' && !reviewSummary && moves.length > 0 ? handleOfferDraw : null}
        onResignAndReview={handleResignAndReview}
        onSetReplayPly={setReplayPly}
        onWatchHighlightReel={highlightReel.startReel}
        onCloseReview={() => handleReturnToTitle()}
      />

      {mode === 'live' && screen === 'gameover' && liveSnapshot && (
        <LiveRematchBar snapshot={liveSnapshot} game={live.gameRef.current} />
      )}
      <LiveSearchDialog search={live.search} onCancel={live.stopSearch} />
      <LiveJoinSheet
        open={Boolean(live.invite) && live.invite !== live.secret && profileLoaded}
        isRejoin={live.canRejoinInvite}
        initialName={rivalry.playerName}
        error={live.error}
        onJoin={async (name) => {
          if (name) rivalry.handleChangePlayerName(name);
          await live.join(name || 'You');
        }}
        onDismiss={live.dismissInvite}
      />
      <ChallengeSheet
        ready={profileLoaded && screen === 'title'}
        onAccept={(rushMode, challenge) => puzzle.launchRush(rushMode, challenge)}
      />
      <ConfirmDialog request={confirmRequest} onClose={() => setConfirmRequest(null)} />
      <SafetyPrompt
        warning={safetyWarning}
        onClose={() => setSafetyWarning(null)}
        onTurnOff={() => {
          setSafetyWarning(null);
          updatePrefs({ safetyCheck: false });
        }}
      />
    </div>
    </NoticeContext.Provider>
    </ClassicBoard.Provider>
  );
}
