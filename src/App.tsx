import React, { useCallback, useEffect, useMemo, useRef, useState, lazy, Suspense } from 'react';
import { Chess, type Color, type Move, type PieceSymbol, type Square } from 'chess.js';
import { Crosshair, Shield, Sparkles, Zap } from 'lucide-react';
import { getBotById, suggestBotId } from './chess/bots';
import {
  isPremoveSupportedMode,
  resolvePremoveTap,
  resolveTouchMoveTap,
  validateQueuedPremove,
} from './chess/competitiveRules';
import { engineClient } from './chess/engineClient';
import { createGrandPrixTournament, recordGrandPrixRound } from './chess/grandPrix';
import { computeMaterialState } from './chess/material';
import { identifyOpening } from './chess/openings';
import { computeThreatRadar } from './chess/radar';
import { calculateNewElo, computeReviewAnalytics } from './chess/review';
import {
  decodeWhatsAppMatchPayload,
  extractCompactMovetext,
  recordRivalryMatchResult,
} from './chess/rivalry';
import {
  buildLastMoveVisual,
  deriveCastlingRookSquares,
  deriveEnPassantCapturedSquare,
  findKingSquareOnBoard,
  getGradeHoldMs,
  getGameEndDelayMs,
  getSpecialMoveSfxKind,
} from './chess/specialMoves';
import { computeFogOfWarVisibility, concealMoveInFog, recordTowerVictory } from './chess/tower';
import type {
  CriticalPositionHint,
  EvaluatedMove,
  GameMode,
  MatchSummary,
  PieceFinishId,
  PlayerProfile,
  PremoveSpec,
  ProfileBorderId,
  SavedGameState,
  TacticalMotif,
} from './chess/types';
import { describeMove } from './chess/describe';
import { collectMistakes, getOpenMistakes } from './chess/mistakes';
import { rebuildLiveBoard } from './live/board';
import { AppModalSheets } from './components/AppModalSheets';
import { BoardKeyboard } from './components/BoardKeyboard';
import { ConfirmDialog, type ConfirmRequest } from './components/ConfirmDialog';
import { GameClocks } from './components/GameClocks';
import { LiveGameBar, LiveJoinSheet, LiveRematchBar, LiveSearchDialog, LiveWaitingCard } from './components/LivePanels';
import { BottomDock } from './components/BottomDock';
import { ChessBoard2D } from './components/ChessBoard2D';
import type { LastMoveVisual } from './chess/types';
import { CheckmateCinematic } from './components/CheckmateCinematic';
import { LobbyBackdrop } from './components/LobbyBackdrop';
import { MoveCallout } from './components/MoveCallout';
import { CoachPill } from './components/CoachPill';
import { CriticalPositionPill } from './components/CriticalPositionPill';
import {
  DojoChronicleSidebar,
  GrimoireChronicleSidebar,
  MatchChronicleSidebar,
  PuzzleChronicleSidebar,
} from './components/DesktopSidebars';
import { DojoBanner } from './components/DojoBanner';
import { DojoBottomDock } from './components/DojoBottomDock';
import { EvalBar } from './components/EvalBar';
import { GrimoireBanner } from './components/GrimoireBanner';
import { GrimoireBottomDock } from './components/GrimoireBottomDock';
import { HighlightReelOverlay } from './components/HighlightReelOverlay';
import { OpponentStrip } from './components/OpponentStrip';
import { PuzzleBanner } from './components/PuzzleBanner';
import { PuzzleBottomDock } from './components/PuzzleBottomDock';
import type { TrainingLibraryTab } from './components/PuzzleLibraryModal';
import { TowerHudBanner } from './components/TowerHudBanner';
import { VoiceCommandHud } from './components/VoiceCommandHud';
import { WhatsAppTurnBanner } from './components/WhatsAppTurnBanner';
import { useDojoSession } from './hooks/useDojoSession';
import { useGrimoireSession } from './hooks/useGrimoireSession';
import { useGameClock } from './hooks/useGameClock';
import { useHighlightReel } from './hooks/useHighlightReel';
import { useSync } from './hooks/useSync';
import { useLiveGame } from './hooks/useLiveGame';
import { useModeLaunchers } from './hooks/useModeLaunchers';
import { usePuzzleSession, type AppScreenState } from './hooks/usePuzzleSession';
import { useTowerMode } from './hooks/useTowerMode';
import { useScreenAwake } from './hooks/useScreenAwake';
import { useVoiceCommand } from './hooks/useVoiceCommand';
import { useWhatsAppRivalry } from './hooks/useWhatsAppRivalry';
import { audioEngine } from './services/audio';
import { useBackLayer } from './services/backButton';
import {
  clearActiveGame,
  DEFAULT_PROFILE,
  loadActiveGame,
  loadMatchHistory,
  loadProfile,
  saveActiveGame,
  saveMatchSummary,
  saveProfile,
} from './services/storage';

// Three.js is the largest part of the app, so it loads separately from the interface
const ChessScene3D = lazy(() =>
  import('./components/ChessScene3D').then((m) => ({ default: m.ChessScene3D })),
);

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
  const [premoveOrigin, setPremoveOrigin] = useState<Square | null>(null);
  const [queuedPremove, setQueuedPremove] = useState<PremoveSpec | null>(null);
  const [touchMoveLockedSquare, setTouchMoveLockedSquare] = useState<Square | null>(null);
  const premoveOriginRef = useRef<Square | null>(null);
  const queuedPremoveRef = useRef<PremoveSpec | null>(null);
  const ironmanEligibleRef = useRef<boolean>(false);
  // Rewinding makes a bot game unrated
  const rewindUsedRef = useRef<boolean>(false);
  // Bot moves are graded in the background while the player thinks
  const botGradesRef = useRef<Map<string, Partial<EvaluatedMove>>>(new Map());
  const pendingBotGradeRef = useRef<Promise<void> | null>(null);
  const finalizedSessionRef = useRef<number>(0);
  const instantPremovesRef = useRef<boolean>(DEFAULT_PROFILE.preferences.instantPremoves);
  instantPremovesRef.current = profile.preferences.instantPremoves;

  const clearPremoveState = useCallback(() => {
    premoveOriginRef.current = null;
    queuedPremoveRef.current = null;
    setPremoveOrigin(null);
    setQueuedPremove(null);
  }, []);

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
  const profileRef = useRef(profile);
  profileRef.current = profile;
  const [dnaDrawerOpen, setDnaDrawerOpen] = useState(false);
  const [grandPrixOpen, setGrandPrixOpen] = useState(false);
  const activeGrandPrixRoundRef = useRef<number | null>(null);
  const [criticalHint, setCriticalHint] = useState<CriticalPositionHint | null>(null);
  const [resetCameraNonce, setResetCameraNonce] = useState(0);

  // Post-Game Review, Replay Scrubber & Cinematic Highlight Reel
  const [reviewSummary, setReviewSummary] = useState<MatchSummary | null>(null);
  const importedGame = reviewSummary?.id.startsWith('import_') ? reviewSummary : null;
  const [replayPly, setReplayPly] = useState<number>(0);

  const highlightReel = useHighlightReel({
    summary: reviewSummary,
    onSyncReplayPly: setReplayPly,
  });

  const [enPassantBannerVisible, setEnPassantBannerVisible] = useState<boolean>(false);
  const lastEnPassantBannerKeyRef = useRef<string>('');

  // Real-Time Tactical Motif Detector state (Fork, Absolute Pin, Skewer, Discovered Check)
  const [activeTacticalMotif, setActiveTacticalMotif] = useState<TacticalMotif | null>(null);
  const [motifBannerVisible, setMotifBannerVisible] = useState<boolean>(false);
  const motifNonceRef = useRef<number>(1);
  const motifClearTimerRef = useRef<number | null>(null);

  const clearTacticalMotif = useCallback(() => {
    if (motifClearTimerRef.current !== null) {
      window.clearTimeout(motifClearTimerRef.current);
      motifClearTimerRef.current = null;
    }
    setMotifBannerVisible(false);
    setActiveTacticalMotif(null);
  }, []);

  const detectAndTriggerMotif = useCallback(
    (fenBefore: string, moveUci: string, fenAfter: string, sessionId: number) => {
      engineClient
        .detectMotif(fenBefore, moveUci, fenAfter)
        .then((motif) => {
          if (gameSessionIdRef.current !== sessionId || !motif) return;
          const stamped: TacticalMotif = {
            ...motif,
            nonce: ++motifNonceRef.current,
          };
          audioEngine.playTacticalMotif(stamped.type);
          setActiveTacticalMotif(stamped);
          setMotifBannerVisible(true);

          if (motifClearTimerRef.current !== null) {
            window.clearTimeout(motifClearTimerRef.current);
          }
          motifClearTimerRef.current = window.setTimeout(() => {
            setMotifBannerVisible(false);
            setActiveTacticalMotif(null);
            motifClearTimerRef.current = null;
          }, 1450);
        })
        .catch(() => {});
    },
    [],
  );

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
  const executePlayerMoveRef = useRef<
    (
      from: Square,
      to: Square,
      promotion?: PieceSymbol,
      options?: {
        isPremove?: boolean;
        baseMoves?: EvaluatedMove[];
        modeOverride?: GameMode;
        botIdOverride?: string;
        playerColorOverride?: Color;
        isRemote?: boolean;
      },
    ) => Promise<void>
  >(async () => {});
  const finalizeGameRef = useRef<
    (
      finalMoves: EvaluatedMove[],
      forcedReason?: string,
      forcedResult?: 'win' | 'loss' | 'draw',
    ) => Promise<void>
  >(async () => {});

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

  // The player's own mistakes from finished and imported games, as positions to solve
  const mistakes = useMemo(() => collectMistakes(matchHistory), [matchHistory]);
  const openMistakes = useMemo(
    () => getOpenMistakes(mistakes, profile.practicedMistakes),
    [mistakes, profile.practicedMistakes],
  );

  const live = useLiveGame();
  const liveSnapshot = live.snapshot;
  const sync = useSync(profileLoaded, screen === 'title', ({ profile: synced, history }) => {
    setProfile(synced);
    setMatchHistory(history);
    rivalry.setPlayerName(synced.displayName || 'You');
    tower.setTowerFloor(synced.towerProgress.highestUnlockedFloor);
  });
  // No engine help of any kind while two people are playing each other live
  const liveSealed = mode === 'live' && !reviewSummary;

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
            : activeBot.title
          : winnerIsWhite
            ? rivalry.rivalryBlackName
            : rivalry.rivalryWhiteName;
      finalizeGameRef.current(
        movesRef.current,
        `${loserName} ran out of time${winnerCanMate ? '' : ' · draw, not enough pieces to win'}`,
        winnerCanMate ? (winnerIsPlayer ? 'win' : 'loss') : 'draw',
      );
    },
  });

  const [trainingLibraryTab, setTrainingLibraryTab] = useState<TrainingLibraryTab>('puzzles');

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
    setPuzzleLibraryOpen: puzzle.setPuzzleLibraryOpen,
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
    setPuzzleLibraryOpen: puzzle.setPuzzleLibraryOpen,
    onMoveCommitted: detectAndTriggerMotif,
  });

  const openTrainingLibrary = useCallback(
    (tab: TrainingLibraryTab) => {
      audioEngine.playUiClick();
      setTrainingLibraryTab(tab);
      puzzle.setPuzzleLibraryOpen(true);
    },
    [puzzle.setPuzzleLibraryOpen],
  );

  const engineHelpSealed = tower.trialSealsRadarAndEval || liveSealed;
  const effectiveThreatRadar = !engineHelpSealed && profile.preferences.threatRadar;
  const effectiveShowEvalBar = !engineHelpSealed && profile.preferences.showEvalBar;

  const activeBot = useMemo(
    () => getBotById(mode === 'tower' ? tower.activeTowerSpec.botId : botId),
    [mode, tower.activeTowerSpec.botId, botId],
  );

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
      setBotId(suggestBotId(loadedProfile.elo, loadedProfile.gamesPlayed));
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

  // Compute displayed FEN (Highlight Reel, Post-Game Review scrubber, or live match)
  const displayedFen = useMemo(() => {
    if (highlightReel.isPlaying && highlightReel.activeFen) {
      return highlightReel.activeFen;
    }
    if (reviewSummary) {
      if (replayPly === 0) return new Chess().fen();
      const target = reviewSummary.moves[replayPly - 1];
      return target ? target.fenAfter : fen;
    }
    return fen;
  }, [highlightReel.isPlaying, highlightReel.activeFen, reviewSummary, replayPly, fen]);

  // Tactical Threat Radar, Floor 5 Fog of War visibility, & live captured material derived purely from displayed FEN
  const allThreats = useMemo(() => computeThreatRadar(displayedFen), [displayedFen]);
  const material = useMemo(() => computeMaterialState(displayedFen), [displayedFen]);
  const fogState = useMemo(() => {
    if (!tower.trialEnablesFogOfWar || screen !== 'playing' || reviewSummary) return null;
    return computeFogOfWarVisibility(displayedFen, playerColor);
  }, [tower.trialEnablesFogOfWar, screen, reviewSummary, displayedFen, playerColor]);
  // Nothing on screen may point at an enemy piece that is still hidden in the mist
  const threats = useMemo(() => {
    if (!fogState) return allThreats;
    const seen = (sq: Square) => fogState.visibleSquares.has(sq);
    return {
      ...allThreats,
      hangingSquares: allThreats.hangingSquares.filter(seen),
      attackedValuableSquares: allThreats.attackedValuableSquares.filter(seen),
      checkedKingSquare:
        allThreats.checkedKingSquare && seen(allThreats.checkedKingSquare)
          ? allThreats.checkedKingSquare
          : null,
    };
  }, [allThreats, fogState]);
  const shownMotif =
    fogState &&
    activeTacticalMotif &&
    ![activeTacticalMotif.attackerSquare, ...activeTacticalMotif.targetSquares].every((sq) =>
      fogState.visibleSquares.has(sq),
    )
      ? null
      : activeTacticalMotif;

  // Legal targets for currently selected square
  const { legalTargetSquares, captureTargetSquares } = useMemo(() => {
    const canInteractPlaying = screen === 'playing' && !reviewSummary && !isBotThinking;
    const canInteractPuzzle =
      screen === 'puzzle' && !puzzle.isPuzzleReplying && puzzle.puzzleFeedback !== 'solved';
    const canInteractDojo =
      screen === 'dojo' && !dojo.isDojoThinking && dojo.dojoStatus === 'playing';
    const canInteractGrimoire =
      screen === 'grimoire' && !grimoire.isOpponentMoving && grimoire.status === 'playing';
    if (
      !selectedSquare ||
      (!canInteractPlaying && !canInteractPuzzle && !canInteractDojo && !canInteractGrimoire)
    ) {
      return { legalTargetSquares: [] as Square[], captureTargetSquares: [] as Square[] };
    }
    const legal = chessRef.current.moves({ square: selectedSquare, verbose: true });
    const targets: Square[] = [];
    const captures: Square[] = [];
    for (const m of legal) {
      targets.push(m.to);
      if (m.captured || m.flags.includes('e')) captures.push(m.to);
    }
    return { legalTargetSquares: targets, captureTargetSquares: captures };
  }, [
    selectedSquare,
    fen,
    reviewSummary,
    screen,
    isBotThinking,
    puzzle.isPuzzleReplying,
    puzzle.puzzleFeedback,
    dojo.isDojoThinking,
    dojo.dojoStatus,
    grimoire.isOpponentMoving,
    grimoire.status,
  ]);

  const latestMove = useMemo(() => {
    if (reviewSummary) {
      return replayPly > 0 ? reviewSummary.moves[replayPly - 1] ?? null : null;
    }
    return moves.length > 0 ? moves[moves.length - 1] : null;
  }, [reviewSummary, replayPly, moves]);
  const coachMove = useMemo(
    () => (fogState && latestMove ? concealMoveInFog(latestMove, playerColor) : latestMove),
    [fogState, latestMove, playerColor],
  );
  const shownOpeningName = fogState ? '' : openingName;

  // Best Move / Puzzle Hint Stage-2 / Trap Grimoire Learn Stage translucent arrow (from -> to)
  const bestMoveArrow = useMemo(() => {
    if (highlightReel.isPlaying) {
      return null;
    }
    if (screen === 'grimoire') {
      return grimoire.grimoireArrow;
    }
    if (screen === 'dojo') {
      return dojo.dojoHint;
    }
    if (screen === 'puzzle') {
      if (
        puzzle.puzzleHintLevel >= 2 &&
        puzzle.activePuzzle &&
        puzzle.puzzleFeedback !== 'solved' &&
        !puzzle.isPuzzleReplying
      ) {
        const expected = puzzle.activePuzzle.solutionUci[puzzle.puzzleStepIndex];
        if (expected && expected.length >= 4) {
          return {
            from: expected.slice(0, 2) as Square,
            to: expected.slice(2, 4) as Square,
          };
        }
      }
      return null;
    }

    if (
      !showBestMoveArrow ||
      engineHelpSealed ||
      !coachMove?.bestMoveUci ||
      coachMove.bestMoveUci.length < 4
    ) {
      return null;
    }
    return {
      from: coachMove.bestMoveUci.slice(0, 2) as Square,
      to: coachMove.bestMoveUci.slice(2, 4) as Square,
    };
  }, [
    highlightReel.isPlaying,
    screen,
    grimoire.grimoireArrow,
    dojo.dojoHint,
    puzzle.puzzleHintLevel,
    puzzle.activePuzzle,
    puzzle.puzzleFeedback,
    puzzle.isPuzzleReplying,
    puzzle.puzzleStepIndex,
    showBestMoveArrow,
    engineHelpSealed,
    coachMove,
  ]);

  // Displayed LastMoveVisual (supports Highlight Reel and review scrubber too)
  const displayedLastMove = useMemo<LastMoveVisual | null>(() => {
    if (highlightReel.isPlaying) {
      return highlightReel.activeLastMove;
    }
    if (reviewSummary) {
      if (!latestMove) return null;
      const reviewChess = latestMove.isCheckmate ? new Chess(latestMove.fenAfter) : null;
      const castleRook = latestMove.isCastle
        ? deriveCastlingRookSquares(latestMove.from, latestMove.to, latestMove.color)
        : null;
      return {
        from: latestMove.from,
        to: latestMove.to,
        color: latestMove.color,
        piece: latestMove.piece,
        captured: Boolean(latestMove.captured) || Boolean(latestMove.isEnPassant),
        capturedPiece: latestMove.captured,
        isCheck: latestMove.isCheck,
        isCheckmate: latestMove.isCheckmate,
        isDraw: latestMove.isDraw,
        isCastle: latestMove.isCastle,
        castleRookFrom: castleRook?.rookFrom ?? null,
        castleRookTo: castleRook?.rookTo ?? null,
        promotion: latestMove.promotion,
        isEnPassant: latestMove.isEnPassant,
        enPassantCapturedSquare: latestMove.isEnPassant
          ? deriveEnPassantCapturedSquare(latestMove.from, latestMove.to)
          : null,
        defeatedKingSquare: reviewChess ? findKingSquareOnBoard(reviewChess, reviewChess.turn()) : null,
        classification: latestMove.classification,
        nonce: replayPly,
      };
    }
    return lastMoveVisual;
  }, [
    highlightReel.isPlaying,
    highlightReel.activeLastMove,
    reviewSummary,
    latestMove,
    replayPly,
    lastMoveVisual,
  ]);

  // Crisp "EN PASSANT" micro-banner auto-hide whenever a Phantom Strike lands
  useEffect(() => {
    if (screen === 'title' || !displayedLastMove?.isEnPassant) {
      setEnPassantBannerVisible(false);
      return;
    }
    const key = `${displayedFen}|${displayedLastMove.from}-${displayedLastMove.to}`;
    if (key === lastEnPassantBannerKeyRef.current) return;
    lastEnPassantBannerKeyRef.current = key;
    setEnPassantBannerVisible(true);
    const timer = window.setTimeout(() => {
      setEnPassantBannerVisible(false);
    }, 1650);
    return () => window.clearTimeout(timer);
  }, [displayedFen, displayedLastMove, screen]);

  // Guided Play "Sixth-Sense" Mode: lightweight Web Worker critical turning-point check BEFORE player commits a move
  useEffect(() => {
    const guidedMode = profile.preferences.guidedPlayMode;
    if (
      screen !== 'playing' ||
      reviewSummary ||
      highlightReel.isPlaying ||
      guidedMode === 'off' ||
      mode === 'live' ||
      isBotThinking ||
      chessRef.current.isGameOver()
    ) {
      setCriticalHint(null);
      return;
    }

    const isBotMatch = mode === 'bot' || mode === 'tower';
    if (isBotMatch && chessRef.current.turn() !== playerColor) {
      setCriticalHint(null);
      return;
    }

    let cancelled = false;
    setCriticalHint(null);

    engineClient
      .detectCriticalPosition(fen)
      .then((hint) => {
        if (cancelled) return;
        setCriticalHint(hint.isCritical ? hint : null);
      })
      .catch(() => {
        if (!cancelled) setCriticalHint(null);
      });

    return () => {
      cancelled = true;
    };
  }, [
    fen,
    screen,
    mode,
    playerColor,
    isBotThinking,
    reviewSummary,
    highlightReel.isPlaying,
    profile.preferences.guidedPlayMode,
  ]);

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
      rewindUsedRef.current = false;
      botGradesRef.current.clear();
    }
  }, [moves.length]);

  // Moves played just before the end, or while the app was closed, get their grade in the review
  const gradeLeftovers = useCallback(async (summary: MatchSummary) => {
    const graded = [...summary.moves];
    for (let i = 0; i < graded.length; i++) {
      const move = graded[i];
      if (!move.pending) continue;
      const history = graded.slice(0, i + 1).map((m) => m.uci);
      const result = await engineClient
        .evaluateMove(move.fenBefore, move.uci, move.fenAfter, history)
        .catch(() => null);
      if (result) {
        graded[i] = { ...move, ...result, openingName: result.openingName ?? undefined, pending: false };
      }
    }
    const analytics = computeReviewAnalytics(graded);
    const complete: MatchSummary = {
      ...summary,
      moves: graded,
      whiteAccuracy: analytics.whiteAccuracy,
      blackAccuracy: analytics.blackAccuracy,
    };
    setReviewSummary((shown) => (shown?.id === summary.id ? complete : shown));
    setMatchHistory(await saveMatchSummary(complete));
  }, []);

  // Finish match, compute Elo + unlocked badges + Tower progression + Head-to-Head Rivalry stats
  const finalizeGame = useCallback(
    async (
      playedMoves: EvaluatedMove[],
      forcedReason?: string,
      forcedResult?: 'win' | 'loss' | 'draw',
    ) => {
      const sessionId = gameSessionIdRef.current;
      if (finalizedSessionRef.current === sessionId) return;
      finalizedSessionRef.current = sessionId;
      if (pendingBotGradeRef.current) {
        await Promise.race([
          pendingBotGradeRef.current,
          new Promise((resolve) => setTimeout(resolve, 1500)),
        ]);
        if (gameSessionIdRef.current !== sessionId) return;
      }
      // Read now, because it may have changed while the last grade was awaited
      const profile = profileRef.current;
      // Grades can arrive after the list was handed over, so take the newest ones
      const graded = new Map(movesRef.current.filter((m) => !m.pending).map((m) => [m.ply + m.fenAfter, m]));
      const finalMoves = withBotGrades(playedMoves).map((m) =>
        m.pending ? (graded.get(m.ply + m.fenAfter) ?? m) : m,
      );
      const chess = chessRef.current;
      const isVsBot = mode === 'bot' || mode === 'tower';
      // Someone unknown is not a rival to keep a score against
      const isStranger = mode === 'live' && Boolean(live.gameRef.current?.getSnapshot().stranger);
      const isRivalryMode = mode === 'whatsapp_rivalry' || mode === 'pass_and_play' || mode === 'live';
      let result: 'win' | 'loss' | 'draw' = forcedResult ?? 'draw';
      let reason = forcedReason ?? 'Draw';

      if (!forcedResult) {
        if (chess.isCheckmate()) {
          const winner: Color = chess.turn() === 'w' ? 'b' : 'w';
          if (isVsBot || mode === 'whatsapp_rivalry' || mode === 'live') {
            result = winner === playerColor ? 'win' : 'loss';
          } else {
            result = winner === 'w' ? 'win' : 'loss';
          }
          const winnerLabel = isRivalryMode
            ? winner === 'w'
              ? rivalry.rivalryWhiteName
              : rivalry.rivalryBlackName
            : winner === 'w'
              ? 'White'
              : 'Black';
          reason = `Checkmate · ${winnerLabel} wins`;
        } else if (chess.isStalemate()) {
          result = 'draw';
          reason = 'Draw by Stalemate';
        } else if (chess.isThreefoldRepetition()) {
          result = 'draw';
          reason = 'Draw by Threefold Repetition';
        } else if (chess.isInsufficientMaterial()) {
          result = 'draw';
          reason = 'Draw by Insufficient Material';
        } else if (chess.isDraw()) {
          result = 'draw';
          reason = 'Draw by 50-Move Rule';
        }
      }

      const analytics = computeReviewAnalytics(finalMoves);
      const eloBefore = profile.elo;
      let eloAfter = profile.elo;
      let eloDelta = 0;
      let newlyUnlockedFloor: number | null = null;
      let newlyUnlockedFinish: PieceFinishId | null = null;
      let newlyUnlockedCampaignBadge = false;
      let newlyUnlockedProfileBorder: ProfileBorderId | null = null;
      let grandPrixRound: number | null = null;
      let grandPrixRank: number | null = null;
      let grandPrixWonTournament = false;
      let grandPrixTrophiesTotal = profile.grandPrixTrophies;
      const activeRivalName =
        mode === 'whatsapp_rivalry' || mode === 'live'
          ? playerColor === 'w'
            ? rivalry.rivalryBlackName
            : rivalry.rivalryWhiteName
          : mode === 'pass_and_play'
            ? rivalry.rivalryBlackName
            : undefined;

      if (isVsBot) {
        if (!rewindUsedRef.current) {
          const calc = calculateNewElo(profile.elo, activeBot.elo, result);
          eloAfter = calc.newElo;
          eloDelta = calc.delta;
        }

        let nextBadges =
          result === 'win' && !profile.unlockedBadges.includes(activeBot.id)
            ? [...profile.unlockedBadges, activeBot.id]
            : profile.unlockedBadges;

        let nextTowerProgress = profile.towerProgress;
        let nextProfileBorder: ProfileBorderId = profile.profileBorder;
        let nextUnlockedProfileBorders: ProfileBorderId[] = profile.unlockedProfileBorders;
        let nextGrandPrix = profile.grandPrix;
        let nextGrandPrixTrophies = profile.grandPrixTrophies;

        if (mode === 'tower' && result === 'win') {
          const outcome = recordTowerVictory(
            profile.towerProgress,
            tower.towerFloor,
            tower.towerTrialEnabled,
            {
              unlockedBadges: nextBadges,
              unlockedProfileBorders: profile.unlockedProfileBorders,
              profileBorder: profile.profileBorder,
            },
          );
          nextTowerProgress = outcome.nextProgress;
          newlyUnlockedFloor = outcome.newlyUnlockedFloor;
          newlyUnlockedFinish = outcome.newlyUnlockedFinish;
          newlyUnlockedCampaignBadge = outcome.newlyUnlockedCampaignBadge;
          newlyUnlockedProfileBorder = outcome.newlyUnlockedProfileBorder;
          nextBadges = outcome.nextUnlockedBadges;
          nextUnlockedProfileBorders = outcome.nextUnlockedProfileBorders;
          nextProfileBorder = outcome.nextProfileBorder;
        }

        // Offline Arcane Grand Prix round recording & realistic bot-vs-bot simulation
        const activeGpRound = activeGrandPrixRoundRef.current;
        if (mode === 'bot' && activeGpRound !== null && profile.grandPrix) {
          const gpOutcome = recordGrandPrixRound(profile.grandPrix, activeGpRound, result);
          nextGrandPrix = gpOutcome.nextState;
          grandPrixRound = activeGpRound;
          grandPrixRank = gpOutcome.playerRank;
          grandPrixWonTournament = gpOutcome.wonTournament;
          if (gpOutcome.newlyEarnedTrophy) {
            nextGrandPrixTrophies = profile.grandPrixTrophies + 1;
          }
          grandPrixTrophiesTotal = nextGrandPrixTrophies;
          activeGrandPrixRoundRef.current = null;
        }

        const updatedProfile: PlayerProfile = {
          ...profile,
          elo: eloAfter,
          eloHistory: [
            ...profile.eloHistory.slice(-29),
            { dateIso: new Date().toISOString(), elo: eloAfter },
          ],
          unlockedBadges: nextBadges,
          profileBorder: nextProfileBorder,
          unlockedProfileBorders: nextUnlockedProfileBorders,
          towerProgress: nextTowerProgress,
          grandPrix: nextGrandPrix,
          grandPrixTrophies: nextGrandPrixTrophies,
          gamesPlayed: profile.gamesPlayed + 1,
          wins: profile.wins + (result === 'win' ? 1 : 0),
          draws: profile.draws + (result === 'draw' ? 1 : 0),
          losses: profile.losses + (result === 'loss' ? 1 : 0),
        };
        setProfile(updatedProfile);
        await saveProfile(updatedProfile);
      } else if (isRivalryMode && activeRivalName && finalMoves.length > 0 && !isStranger) {
        const localColor: Color = mode === 'pass_and_play' ? 'w' : playerColor;
        const localAccuracy =
          localColor === 'w' ? analytics.whiteAccuracy : analytics.blackAccuracy;
        const localBrilliant = finalMoves.filter(
          (m) => m.color === localColor && m.classification === 'brilliant',
        ).length;
        const nextRivals = recordRivalryMatchResult(profile.rivals, {
          rivalName: activeRivalName,
          outcome: result,
          playerAccuracy: localAccuracy,
          brilliantMoves: localBrilliant,
        });
        const updatedProfile: PlayerProfile = {
          ...profile,
          rivals: nextRivals,
        };
        setProfile(updatedProfile);
        await saveProfile(updatedProfile);
      }

      let shareHashUrl: string | undefined;
      if (mode === 'whatsapp_rivalry') {
        const lastMove = finalMoves[finalMoves.length - 1];
        const ts = Date.now();
        rivalry.setRivalryLastMoveTs(ts);
        shareHashUrl = rivalry.syncWhatsAppHash({
          v: 1,
          id: rivalry.rivalryMatchId,
          pgn: extractCompactMovetext(chess),
          w: rivalry.rivalryWhiteName,
          b: rivalry.rivalryBlackName,
          t: profile.preferences.theme,
          ts,
          lc: lastMove?.classification,
        });
      }

      const summary: MatchSummary = {
        id: `match_${Date.now()}`,
        dateIso: new Date().toISOString(),
        mode,
        botId: isVsBot ? activeBot.id : null,
        botName:
          mode === 'tower'
            ? `Floor ${tower.towerFloor} · ${activeBot.title}`
            : mode === 'bot'
              ? grandPrixRound
                ? `GP Rd ${grandPrixRound} · ${activeBot.title}`
                : activeBot.title
              : mode === 'whatsapp_rivalry'
                ? `${activeRivalName || 'Friend'} (WhatsApp)`
                : mode === 'live'
                  ? `${activeRivalName || 'Friend'} (Live)`
                : mode === 'pass_and_play'
                  ? activeRivalName
                    ? `${activeRivalName} (Pass & Play)`
                    : 'Pass & Play'
                  : 'Analysis Board',
        botElo: isVsBot ? activeBot.elo : profile.elo,
        playerColor,
        result,
        resultReason: reason,
        pgn: chess.pgn() || finalMoves.map((m) => m.san).join(' '),
        whiteAccuracy: analytics.whiteAccuracy,
        blackAccuracy: analytics.blackAccuracy,
        eloBefore,
        eloAfter,
        eloDelta,
        unrated: isVsBot && rewindUsedRef.current,
        totalPlies: finalMoves.length,
        openingName: openingName || 'Classical Opening',
        moves: finalMoves,
        towerFloor: mode === 'tower' ? tower.towerFloor : undefined,
        towerTrialId: tower.activeTowerTrial?.id ?? null,
        newlyUnlockedFloor,
        newlyUnlockedFinish,
        newlyUnlockedCampaignBadge,
        newlyUnlockedProfileBorder,
        whiteName: isRivalryMode ? rivalry.rivalryWhiteName : undefined,
        blackName: isRivalryMode ? rivalry.rivalryBlackName : undefined,
        rivalName: activeRivalName,
        rivalryMatchId: mode === 'whatsapp_rivalry' ? rivalry.rivalryMatchId : undefined,
        shareHashUrl,
        ironmanTouchMove: Boolean(
          ironmanEligibleRef.current && profile.preferences.touchMoveIronman,
        ),
        grandPrixRound,
        grandPrixRank,
        grandPrixWonTournament,
        grandPrixTrophiesTotal,
      };

      const updatedHistory = await saveMatchSummary(summary);
      setMatchHistory(updatedHistory);
      if (mode !== 'live') {
        await clearActiveGame();
        setSavedGame(null);
      }

      setReviewSummary(summary);
      setReplayPly(finalMoves.length);
      setScreen('gameover');
      if (finalMoves.some((m) => m.pending)) void gradeLeftovers(summary);
    },
    [
      mode,
      playerColor,
      profile,
      activeBot,
      openingName,
      tower.towerFloor,
      tower.towerTrialEnabled,
      tower.activeTowerTrial,
      rivalry.rivalryWhiteName,
      rivalry.rivalryBlackName,
      rivalry.rivalryMatchId,
      rivalry.setRivalryLastMoveTs,
      rivalry.syncWhatsAppHash,
      withBotGrades,
      gradeLeftovers,
    ],
  );
  finalizeGameRef.current = finalizeGame;

  // Trigger Bot Move inside Web Worker
  const triggerBotTurn = useCallback(
    async (
      sessionId: number,
      currentMoves: EvaluatedMove[],
      overrides?: { mode?: GameMode; botId?: string; playerColor?: Color },
    ) => {
      const effMode = overrides?.mode ?? mode;
      const effBotId =
        overrides?.botId ?? (effMode === 'tower' ? tower.activeTowerSpec.botId : botId);
      const effPlayerColor = overrides?.playerColor ?? playerColor;
      const effBot = getBotById(effBotId);

      const chess = chessRef.current;
      if (chess.isGameOver()) return;
      if ((effMode !== 'bot' && effMode !== 'tower') || chess.turn() === effPlayerColor) return;

      setIsBotThinking(true);
      const thinkStart = performance.now();

      try {
        const fenBefore = chess.fen();
        const res = await engineClient.getBotMove(
          fenBefore,
          effBotId,
          currentMoves.map((m) => m.uci),
        );
        if (gameSessionIdRef.current !== sessionId) return;
        if (!res.uci) {
          setIsBotThinking(false);
          return;
        }

        // Leave the player's grade on screen long enough to enjoy (or regret) before replying.
        // A queued premove means they want speed, so the wait is skipped.
        const holdMs = getGradeHoldMs(currentMoves[currentMoves.length - 1]?.classification);
        while (
          performance.now() - thinkStart < (queuedPremoveRef.current ? 380 : holdMs) &&
          gameSessionIdRef.current === sessionId
        ) {
          await new Promise((r) => setTimeout(r, 40));
        }
        if (gameSessionIdRef.current !== sessionId) return;

        const from = res.uci.slice(0, 2) as Square;
        const to = res.uci.slice(2, 4) as Square;
        const promotion = res.uci.length > 4 ? (res.uci[4] as PieceSymbol) : undefined;
        const executed = chess.move({ from, to, promotion });
        if (!executed) {
          setIsBotThinking(false);
          return;
        }

        const fenAfter = chess.fen();
        const ply = currentMoves.length + 1;
        const uciList = [...currentMoves.map((m) => m.uci), res.uci];
        const detectedOpening =
          res.openingName || identifyOpening(fenAfter, uciList) || openingName;
        if (detectedOpening) setOpeningName(detectedOpening);

        const isCheckmate = chess.isCheckmate();
        const isDraw = !isCheckmate && chess.isDraw();
        const isCastle = executed.flags.includes('k') || executed.flags.includes('q');
        const isEnPassant = executed.flags.includes('e');

        // Play signature procedural audio for bot move
        audioEngine.playMoveKind(
          getSpecialMoveSfxKind({
            isCheckmate,
            isDraw,
            promotion: executed.promotion,
            isEnPassant,
            isCastle,
            isCheck: chess.isCheck(),
            captured: Boolean(executed.captured),
          }),
          executed.piece,
        );

        const botEvalMove: EvaluatedMove = {
          ply,
          color: executed.color,
          san: executed.san,
          uci: res.uci,
          from: executed.from,
          to: executed.to,
          piece: executed.piece,
          captured: executed.captured,
          promotion: executed.promotion,
          fenBefore,
          fenAfter,
          classification: res.isBook ? 'book' : 'best',
          evalBeforeCp: evalCp,
          evalAfterCp: res.evalCp,
          mateIn: res.mateIn,
          cpLoss: 0,
          accuracy: 100,
          bestMoveUci: res.uci,
          bestMoveSan: executed.san,
          explanation: res.isBook
            ? `${effBot.title} follows opening theory (${detectedOpening || 'Classical line'}).`
            : `${effBot.title} plays ${executed.san}.`,
          pending: !res.isBook,
          openingName: detectedOpening,
          isCheck: chess.isCheck(),
          isCheckmate,
          isCastle,
          isEnPassant,
          isDraw,
        };

        const nextMoves = [...currentMoves, botEvalMove];
        setMoves(nextMoves);
        setFen(fenAfter);
        setEvalCp(res.evalCp);
        setMateIn(res.mateIn);
        const botVisualNonce = ++moveNonceRef.current;
        setLastMoveVisual(
          buildLastMoveVisual(chess, executed, botVisualNonce, res.isBook ? 'book' : undefined),
        );
        if (!res.isBook) {
          pendingBotGradeRef.current = engineClient
            .evaluateMove(fenBefore, res.uci, fenAfter, uciList)
            .then((graded) => {
              if (gameSessionIdRef.current !== sessionId) return;
              const patch: Partial<EvaluatedMove> = { ...graded, pending: false };
              botGradesRef.current.set(`${ply}|${fenAfter}`, patch);
              setMoves((prev) =>
                prev.map((m) => (m.ply === ply && m.fenAfter === fenAfter ? { ...m, ...patch } : m)),
              );
              const gradedNonce = ++moveNonceRef.current;
              setLastMoveVisual((prev) =>
                prev?.nonce === botVisualNonce
                  ? { ...prev, classification: graded.classification, nonce: gradedNonce }
                  : prev,
              );
            })
            .catch(() => {});
        }
        detectAndTriggerMotif(fenBefore, res.uci, fenAfter, sessionId);
        setIsBotThinking(false);

        // Save unfinished game offline
        const savePayload: SavedGameState = {
          fen: fenAfter,
          pgn: chess.pgn(),
          mode: effMode,
          botId: effBotId,
          playerColor: effPlayerColor,
          trainingMode: profile.preferences.trainingMode,
          moves: nextMoves,
          openingName: detectedOpening,
          evalCp: res.evalCp,
          mateIn: res.mateIn,
          updatedAt: Date.now(),
          towerFloor: effMode === 'tower' ? tower.towerFloor : undefined,
          towerTrialEnabled: effMode === 'tower' ? tower.towerTrialEnabled : undefined,
          towerClockRemainingMs:
            effMode === 'tower' ? tower.towerClockMsRef.current ?? undefined : undefined,
          ironmanTouchMove: Boolean(
            ironmanEligibleRef.current && profile.preferences.touchMoveIronman,
          ),
          rewindUsed: rewindUsedRef.current,
          grandPrixRound: activeGrandPrixRoundRef.current,
          ...clock.forSave(nextMoves.length),
        };
        saveActiveGame(savePayload).catch(() => {});
        setSavedGame(savePayload);

        if (chess.isGameOver()) {
          clearPremoveState();
          const reducedMotion =
            typeof window !== 'undefined' &&
            Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
          const delayMs = getGameEndDelayMs(isCheckmate, isDraw, reducedMotion);
          setTimeout(() => {
            if (gameSessionIdRef.current === sessionId) {
              finalizeGame(nextMoves);
            }
          }, delayMs);
          return;
        }

        // Instant Premove: the instant the bot's move lands, fire queued premove if legal or cancel cleanly
        const pendingPm = queuedPremoveRef.current;
        if (pendingPm && instantPremovesRef.current) {
          const validated = validateQueuedPremove(chess, pendingPm);
          clearPremoveState();
          if (validated.legal) {
            setTimeout(() => {
              if (gameSessionIdRef.current !== sessionId) return;
              const stillValid = validateQueuedPremove(chessRef.current, pendingPm);
              if (!stillValid.legal) return;
              executePlayerMoveRef.current(
                stillValid.from,
                stillValid.to,
                stillValid.promotion,
                {
                  isPremove: true,
                  baseMoves: nextMoves,
                  modeOverride: effMode,
                  botIdOverride: effBotId,
                  playerColorOverride: effPlayerColor,
                },
              );
            }, 80);
          }
        } else if (premoveOriginRef.current || pendingPm) {
          clearPremoveState();
        }
      } catch {
        setIsBotThinking(false);
      }
    },
    [
      mode,
      playerColor,
      botId,
      tower.activeTowerSpec.botId,
      tower.towerFloor,
      tower.towerTrialEnabled,
      tower.towerClockMsRef,
      openingName,
      evalCp,
      profile.preferences.trainingMode,
      profile.preferences.touchMoveIronman,
      clearPremoveState,
      clock.forSave,
      detectAndTriggerMotif,
      finalizeGame,
    ],
  );

  // Execute a player move + trigger asynchronous Web Worker Move Classification + Bot Reply
  const executePlayerMove = useCallback(
    async (
      from: Square,
      to: Square,
      promotion?: PieceSymbol,
      options?: {
        isPremove?: boolean;
        baseMoves?: EvaluatedMove[];
        modeOverride?: GameMode;
        botIdOverride?: string;
        playerColorOverride?: Color;
        /** The friend's move in a live game, already accepted */
        isRemote?: boolean;
      },
    ) => {
      const chess = chessRef.current;
      const fenBefore = chess.fen();

      // The live game has the final say on whether it is my turn and I still have time
      if ((options?.modeOverride ?? mode) === 'live' && !options?.isRemote) {
        if (!live.gameRef.current?.play(from + to + (promotion ?? ''))) return;
      }

      let executed: Move | null = null;
      try {
        executed = chess.move({ from, to, promotion });
      } catch {
        return;
      }
      if (!executed) return;

      const sessionId = gameSessionIdRef.current;
      const effMode = options?.modeOverride ?? mode;
      const effBotId =
        options?.botIdOverride ?? (effMode === 'tower' ? tower.activeTowerSpec.botId : botId);
      const effPlayerColor = options?.playerColorOverride ?? playerColor;
      const baseMoves = options?.baseMoves ?? movesRef.current;

      const fenAfter = chess.fen();
      const moveUci = executed.from + executed.to + (executed.promotion ?? '');
      const ply = baseMoves.length + 1;

      setSelectedSquare(null);
      setTouchMoveLockedSquare(null);
      clearPremoveState();
      setPendingPromotion(null);
      setShowBestMoveArrow(false);

      const isCheckmate = chess.isCheckmate();
      const isDraw = !isCheckmate && chess.isDraw();
      const isCastle = executed.flags.includes('k') || executed.flags.includes('q');
      const isEnPassant = executed.flags.includes('e');

      // Immediate tactile procedural audio: crisp high-speed swoosh for Instant Premoves
      if (options?.isPremove) {
        audioEngine.playPremoveSwoosh();
        if (isCheckmate || isDraw || executed.captured || chess.isCheck() || executed.promotion) {
          audioEngine.playMoveKind(
            getSpecialMoveSfxKind({
              isCheckmate,
              isDraw,
              promotion: executed.promotion,
              isEnPassant,
              isCastle,
              isCheck: chess.isCheck(),
              captured: Boolean(executed.captured),
            }),
          );
        }
      } else {
        audioEngine.playMoveKind(
          getSpecialMoveSfxKind({
            isCheckmate,
            isDraw,
            promotion: executed.promotion,
            isEnPassant,
            isCastle,
            isCheck: chess.isCheck(),
            captured: Boolean(executed.captured),
          }),
          executed.piece,
        );
      }

      const uciHistory = [...baseMoves.map((m) => m.uci), moveUci];
      const detectedOpening = identifyOpening(fenAfter, uciHistory) || openingName;
      if (detectedOpening) setOpeningName(detectedOpening);

      const provisionalMove: EvaluatedMove = {
        ply,
        color: executed.color,
        san: executed.san,
        uci: moveUci,
        from: executed.from,
        to: executed.to,
        piece: executed.piece,
        captured: executed.captured,
        promotion: executed.promotion,
        fenBefore,
        fenAfter,
        classification: 'good',
        evalBeforeCp: evalCp,
        evalAfterCp: evalCp,
        mateIn,
        cpLoss: 0,
        accuracy: 85,
        bestMoveUci: null,
        bestMoveSan: null,
        explanation: 'Evaluating tactical accuracy…',
        pending: true,
        openingName: detectedOpening,
        isCheck: chess.isCheck(),
        isCheckmate,
        isCastle,
        isEnPassant,
        isDraw,
      };

      const provisionalList = [...baseMoves, provisionalMove];
      setMoves(provisionalList);
      setFen(fenAfter);
      setLastMoveVisual(buildLastMoveVisual(chess, executed, ++moveNonceRef.current));
      if (effMode !== 'live') detectAndTriggerMotif(fenBefore, moveUci, fenAfter, sessionId);

      // Auto-flip in Pass & Play mode
      if (effMode === 'pass_and_play' && profile.preferences.autoFlipPassAndPlay && !chess.isGameOver()) {
        setOrientation(chess.turn());
      }

      // Immediately update compact #match= URL hash for WhatsApp Rivalry turns
      if (effMode === 'whatsapp_rivalry') {
        const nowTs = Date.now();
        rivalry.setRivalryLastMoveTs(nowTs);
        rivalry.syncWhatsAppHash({
          v: 1,
          id: rivalry.rivalryMatchId,
          pgn: extractCompactMovetext(chess),
          w: rivalry.rivalryWhiteName,
          b: rivalry.rivalryBlackName,
          t: profile.preferences.theme,
          ts: nowTs,
        });
      }

      // Evaluate player move asynchronously inside Web Worker
      setIsEvaluating(true);
      let evaluatedList = provisionalList;
      try {
        const evalRes = await engineClient.evaluateMove(fenBefore, moveUci, fenAfter, uciHistory);
        if (gameSessionIdRef.current !== sessionId) return;

        const enriched: EvaluatedMove = {
          ...provisionalMove,
          classification: evalRes.classification,
          evalBeforeCp: evalRes.evalBeforeCp,
          evalAfterCp: evalRes.evalAfterCp,
          mateIn: evalRes.mateIn,
          cpLoss: evalRes.cpLoss,
          accuracy: evalRes.accuracy,
          bestMoveUci: evalRes.bestMoveUci,
          bestMoveSan: evalRes.bestMoveSan,
          explanation: evalRes.explanation,
          pending: false,
          openingName: evalRes.openingName || detectedOpening,
        };

        // In fast games the next move can land before this grade does, and must not be lost
        const withGrade = (list: EvaluatedMove[]) =>
          withBotGrades(list.map((m) => (m.ply === ply && m.fenAfter === fenAfter ? enriched : m)));
        const shown = movesRef.current.length >= ply ? movesRef.current : provisionalList;
        evaluatedList = withGrade(shown);
        setMoves(withGrade);
        if (shown.length > ply) return;

        if (evalRes.openingName) setOpeningName(evalRes.openingName);
        setEvalCp(evalRes.evalAfterCp);
        setMateIn(evalRes.mateIn);

        if (effMode !== 'live') {
          if (!isCheckmate) audioEngine.playGrade(evalRes.classification);
          setLastMoveVisual(
            buildLastMoveVisual(chess, executed, ++moveNonceRef.current, evalRes.classification),
          );
        }

        // Refresh #match= hash with the evaluated move classification so the friend sees the exact badge popup!
        if (mode === 'whatsapp_rivalry') {
          const nowTs = Date.now();
          rivalry.setRivalryLastMoveTs(nowTs);
          rivalry.syncWhatsAppHash({
            v: 1,
            id: rivalry.rivalryMatchId,
            pgn: extractCompactMovetext(chess),
            w: rivalry.rivalryWhiteName,
            b: rivalry.rivalryBlackName,
            t: profile.preferences.theme,
            ts: nowTs,
            lc: evalRes.classification,
          });
        }
      } catch {
        // Keep provisional move if worker errored
      } finally {
        if (gameSessionIdRef.current === sessionId) {
          setIsEvaluating(false);
        }
      }

      if (gameSessionIdRef.current !== sessionId) return;

      // Reset Floor 2 Blitz Torch 45s burning fuse after every player move
      if (mode === 'tower' && tower.activeTowerTrial?.perMoveSeconds) {
        tower.setTowerClockMs(tower.activeTowerTrial.perMoveSeconds * 1000);
      }

      // Persist active match offline
      const savePayload: SavedGameState = {
        fen: fenAfter,
        pgn: chess.pgn(),
        mode: effMode,
        botId: effBotId,
        playerColor: effPlayerColor,
        trainingMode: profile.preferences.trainingMode,
        moves: evaluatedList,
        openingName: detectedOpening,
        evalCp: evaluatedList[evaluatedList.length - 1]?.evalAfterCp ?? evalCp,
        mateIn: evaluatedList[evaluatedList.length - 1]?.mateIn ?? mateIn,
        updatedAt: Date.now(),
        towerFloor: effMode === 'tower' ? tower.towerFloor : undefined,
        towerTrialEnabled: effMode === 'tower' ? tower.towerTrialEnabled : undefined,
        towerClockRemainingMs:
          effMode === 'tower'
            ? tower.activeTowerTrial?.perMoveSeconds
              ? tower.activeTowerTrial.perMoveSeconds * 1000
              : tower.towerClockMsRef.current ?? undefined
            : undefined,
        whiteName:
          effMode === 'whatsapp_rivalry' || effMode === 'pass_and_play'
            ? rivalry.rivalryWhiteName
            : undefined,
        blackName:
          effMode === 'whatsapp_rivalry' || effMode === 'pass_and_play'
            ? rivalry.rivalryBlackName
            : undefined,
        rivalryMatchId: effMode === 'whatsapp_rivalry' ? rivalry.rivalryMatchId : undefined,
        rivalryLastMoveTs: effMode === 'whatsapp_rivalry' ? Date.now() : undefined,
        ironmanTouchMove: Boolean(
          ironmanEligibleRef.current && profile.preferences.touchMoveIronman,
        ),
        rewindUsed: rewindUsedRef.current,
        grandPrixRound: activeGrandPrixRoundRef.current,
        ...clock.forSave(evaluatedList.length),
      };
      if (effMode !== 'live') {
        saveActiveGame(savePayload).catch(() => {});
        setSavedGame(savePayload);
      }

      // Check game end (allow 1.4s slow-motion checkmate finisher or draw twilight to breathe)
      if (chess.isGameOver()) {
        const reducedMotion =
          typeof window !== 'undefined' &&
          Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
        const delayMs = getGameEndDelayMs(isCheckmate, isDraw, reducedMotion);
        setTimeout(() => {
          if (gameSessionIdRef.current === sessionId) {
            finalizeGame(evaluatedList);
          }
        }, delayMs);
        return;
      }

      // If vs Bot / Tower Guardian and it is now Bot's turn, request Bot move
      if ((effMode === 'bot' || effMode === 'tower') && chess.turn() !== effPlayerColor) {
        triggerBotTurn(sessionId, evaluatedList, {
          mode: effMode,
          botId: effBotId,
          playerColor: effPlayerColor,
        });
      }
    },
    [
      openingName,
      evalCp,
      mateIn,
      mode,
      botId,
      tower.activeTowerSpec.botId,
      tower.activeTowerTrial,
      tower.towerFloor,
      tower.towerTrialEnabled,
      tower.towerClockMsRef,
      tower.setTowerClockMs,
      playerColor,
      profile.preferences.autoFlipPassAndPlay,
      profile.preferences.trainingMode,
      profile.preferences.touchMoveIronman,
      profile.preferences.theme,
      rivalry.rivalryMatchId,
      rivalry.rivalryWhiteName,
      rivalry.rivalryBlackName,
      rivalry.setRivalryLastMoveTs,
      rivalry.syncWhatsAppHash,
      clearPremoveState,
      clock.forSave,
      detectAndTriggerMotif,
      finalizeGame,
      live.gameRef,
      triggerBotTurn,
      withBotGrades,
    ],
  );
  executePlayerMoveRef.current = executePlayerMove;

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

  // Handle square tap/click on either 3D or 2D board
  const handleSquareClick = useCallback(
    (sq: Square) => {
      if (screen === 'puzzle') {
        if (!puzzle.activePuzzle || puzzle.isPuzzleReplying || puzzle.puzzleFeedback === 'solved') {
          return;
        }
        const chess = chessRef.current;

        if (selectedSquare && legalTargetSquares.includes(sq)) {
          const piece = chess.get(selectedSquare);
          const isPromo =
            piece?.type === 'p' &&
            ((piece.color === 'w' && sq[1] === '8') || (piece.color === 'b' && sq[1] === '1'));
          if (isPromo) {
            setPendingPromotion({ from: selectedSquare, to: sq });
            return;
          }
          puzzle.executePuzzleAttempt(selectedSquare, sq);
          return;
        }

        const clickedPiece = chess.get(sq);
        if (clickedPiece && clickedPiece.color === chess.turn()) {
          if (puzzle.puzzleFeedback === 'wrong') {
            puzzle.clearWrongPuzzleFeedback();
          }
          if (selectedSquare === sq) {
            setSelectedSquare(null);
          } else {
            audioEngine.playUiClick();
            setSelectedSquare(sq);
          }
        } else {
          setSelectedSquare(null);
        }
        return;
      }

      if (screen === 'dojo') {
        if (!dojo.activeDrill || dojo.isDojoThinking || dojo.dojoStatus !== 'playing') {
          return;
        }
        const chess = chessRef.current;
        if (chess.turn() !== dojo.activeDrill.playerColor) return;

        if (selectedSquare && legalTargetSquares.includes(sq)) {
          const piece = chess.get(selectedSquare);
          const isPromo =
            piece?.type === 'p' &&
            ((piece.color === 'w' && sq[1] === '8') || (piece.color === 'b' && sq[1] === '1'));
          if (isPromo) {
            setPendingPromotion({ from: selectedSquare, to: sq });
            return;
          }
          dojo.executeDojoPlayerMove(selectedSquare, sq);
          return;
        }

        const clickedPiece = chess.get(sq);
        if (clickedPiece && clickedPiece.color === chess.turn()) {
          if (selectedSquare === sq) {
            setSelectedSquare(null);
          } else {
            audioEngine.playUiClick();
            setSelectedSquare(sq);
          }
        } else {
          setSelectedSquare(null);
        }
        return;
      }

      if (screen === 'grimoire') {
        if (!grimoire.activeTrap || grimoire.isOpponentMoving || grimoire.status !== 'playing') {
          return;
        }
        const chess = chessRef.current;
        if (chess.turn() !== grimoire.activeTrap.playsAs) return;

        if (selectedSquare && legalTargetSquares.includes(sq)) {
          const piece = chess.get(selectedSquare);
          const isPromo =
            piece?.type === 'p' &&
            ((piece.color === 'w' && sq[1] === '8') || (piece.color === 'b' && sq[1] === '1'));
          if (isPromo) {
            setPendingPromotion({ from: selectedSquare, to: sq });
            return;
          }
          grimoire.executeGrimoireMove(selectedSquare, sq);
          return;
        }

        const clickedPiece = chess.get(sq);
        if (clickedPiece && clickedPiece.color === chess.turn()) {
          if (grimoire.lastFeedback === 'wrong') {
            grimoire.clearWrongFeedback();
          }
          if (selectedSquare === sq) {
            setSelectedSquare(null);
          } else {
            audioEngine.playUiClick();
            setSelectedSquare(sq);
          }
        } else {
          setSelectedSquare(null);
        }
        return;
      }

      if (screen !== 'playing' || reviewSummary) return;
      const chess = chessRef.current;
      if (chess.isGameOver()) return;

      // Instant Premoves: queue or cancel 1 premove while the bot is thinking in Bot Academy & Tower
      const waitingForBot =
        isPremoveSupportedMode(mode) && (isBotThinking || chess.turn() !== playerColor);
      if (waitingForBot) {
        if (!profile.preferences.instantPremoves) return;
        const outcome = resolvePremoveTap(
          chess,
          playerColor,
          sq,
          premoveOriginRef.current,
          queuedPremoveRef.current,
        );
        if (outcome.action === 'selected_origin') {
          audioEngine.playUiClick();
          premoveOriginRef.current = outcome.origin;
          queuedPremoveRef.current = null;
          setPremoveOrigin(outcome.origin);
          setQueuedPremove(null);
        } else if (outcome.action === 'queued') {
          audioEngine.playUiClick();
          premoveOriginRef.current = null;
          queuedPremoveRef.current = outcome.queued;
          setPremoveOrigin(null);
          setQueuedPremove(outcome.queued);
        } else if (outcome.action === 'cancelled') {
          audioEngine.playUiClick();
          clearPremoveState();
        }
        return;
      }

      if ((mode === 'whatsapp_rivalry' || mode === 'live') && chess.turn() !== playerColor) {
        return;
      }

      // Touch-Move Ironman: touching any movable piece locks it for the turn (no switching pieces)
      if (profile.preferences.touchMoveIronman) {
        const tm = resolveTouchMoveTap(chess, touchMoveLockedSquare, sq, true);
        if (tm.kind === 'lock') {
          audioEngine.playTouchMoveLock(false);
          setTouchMoveLockedSquare(tm.lockedSquare);
          setSelectedSquare(tm.lockedSquare);
          return;
        }
        if (tm.kind === 'move') {
          if (tm.needsPromotion) {
            setPendingPromotion({ from: tm.from, to: tm.to });
            return;
          }
          executePlayerMove(tm.from, tm.to);
          return;
        }
        if (tm.kind === 'blocked') {
          audioEngine.playTouchMoveLock(true);
          setSelectedSquare(tm.lockedSquare);
          return;
        }
        return;
      }

      // If clicking a legal target for the already-selected piece, make the move
      if (selectedSquare && legalTargetSquares.includes(sq)) {
        const piece = chess.get(selectedSquare);
        const isPromo =
          piece?.type === 'p' &&
          ((piece.color === 'w' && sq[1] === '8') || (piece.color === 'b' && sq[1] === '1'));
        if (isPromo) {
          setPendingPromotion({ from: selectedSquare, to: sq });
          return;
        }
        executePlayerMove(selectedSquare, sq);
        return;
      }

      // Select piece of the side to move
      const clickedPiece = chess.get(sq);
      if (clickedPiece && clickedPiece.color === chess.turn()) {
        if (selectedSquare === sq) {
          setSelectedSquare(null);
        } else {
          audioEngine.playUiClick();
          setSelectedSquare(sq);
        }
      } else {
        setSelectedSquare(null);
      }
    },
    [
      screen,
      puzzle.activePuzzle,
      puzzle.isPuzzleReplying,
      puzzle.puzzleFeedback,
      puzzle.executePuzzleAttempt,
      puzzle.clearWrongPuzzleFeedback,
      dojo.activeDrill,
      dojo.isDojoThinking,
      dojo.dojoStatus,
      dojo.executeDojoPlayerMove,
      grimoire.activeTrap,
      grimoire.isOpponentMoving,
      grimoire.status,
      grimoire.lastFeedback,
      grimoire.executeGrimoireMove,
      grimoire.clearWrongFeedback,
      reviewSummary,
      isBotThinking,
      mode,
      playerColor,
      profile.preferences.instantPremoves,
      profile.preferences.touchMoveIronman,
      touchMoveLockedSquare,
      selectedSquare,
      legalTargetSquares,
      clearPremoveState,
      executePlayerMove,
    ],
  );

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
    dailyPuzzleId: puzzle.dailyPuzzle.id,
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
  });

  // Puts a live game on the board, either fresh or as it stood before the app was closed
  const liveBoardKeyRef = useRef('');
  useEffect(() => {
    if (!liveSnapshot) {
      liveBoardKeyRef.current = '';
      return;
    }
    const key = `${live.secret}:${liveSnapshot.gameNumber}`;
    const played = chessRef.current.history({ verbose: true }).map((m) => m.lan);
    const isNewGame = liveBoardKeyRef.current !== key;
    const missing = liveSnapshot.moves.length - played.length;
    const continues = played.every((uci, i) => liveSnapshot.moves[i] === uci);
    const { myColor } = liveSnapshot;

    if (isNewGame || !continues || missing > 1) {
      liveBoardKeyRef.current = key;
      const { chess, moves: rebuilt } = rebuildLiveBoard(liveSnapshot.moves);
      const sessionId = ++gameSessionIdRef.current;
      chessRef.current = chess;
      const names = [liveSnapshot.myName, liveSnapshot.friendName];
      rivalry.setRivalryWhiteName(names[myColor === 'w' ? 0 : 1]);
      rivalry.setRivalryBlackName(names[myColor === 'b' ? 0 : 1]);
      setMode('live');
      setPlayerColor(myColor);
      setOrientation(myColor);
      tower.setTowerClockMs(null);
      clock.reset('none');
      setFen(chess.fen());
      setMoves(rebuilt);
      setOpeningName('');
      setEvalCp(15);
      setMateIn(null);
      setSelectedSquare(null);
      clearCompetitiveTurnState();
      setLastMoveVisual(null);
      setPendingPromotion(null);
      setIsBotThinking(false);
      setIsEvaluating(false);
      setCoachExpanded(false);
      setShowBestMoveArrow(false);
      setReviewSummary(null);
      setMenuOpen(false);
      setScreen('playing');
      if (chess.isGameOver()) {
        window.setTimeout(() => {
          if (gameSessionIdRef.current === sessionId) finalizeGameRef.current(rebuilt);
        }, 600);
      }
    } else if (missing === 1) {
      const uci = liveSnapshot.moves[liveSnapshot.moves.length - 1];
      void executePlayerMoveRef.current(
        uci.slice(0, 2) as Square,
        uci.slice(2, 4) as Square,
        uci[4] as PieceSymbol | undefined,
        { isRemote: true, modeOverride: 'live', playerColorOverride: myColor },
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveSnapshot, live.secret]);

  // Endings that do not show on the board: time, resignation, an agreed draw, a friend who left
  const liveEnd = liveSnapshot?.end ?? null;
  useEffect(() => {
    if (!liveEnd || !liveSnapshot || mode !== 'live' || screen !== 'playing') return;
    if (chessRef.current.isGameOver()) return;
    const { myColor, myName, friendName } = liveSnapshot;
    const winner = liveEnd.winner === null ? null : liveEnd.winner === myColor ? myName : friendName;
    const loser = winner === myName ? friendName : myName;
    const reason =
      liveEnd.reason === 'agreed'
        ? 'Draw agreed'
        : liveEnd.reason === 'time'
          ? winner
            ? `${loser} ran out of time`
            : 'Time ran out · draw, not enough pieces to win'
          : liveEnd.reason === 'left'
            ? `${loser} left the game`
            : `${loser} resigned`;
    setPendingPromotion(null);
    finalizeGameRef.current(
      movesRef.current,
      reason,
      liveEnd.winner === null ? 'draw' : liveEnd.winner === myColor ? 'win' : 'loss',
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveEnd, mode, screen]);

  // The friend's name can arrive or change after the game has begun
  useEffect(() => {
    if (!liveSnapshot) return;
    if (liveSnapshot.myColor === 'w') rivalry.setRivalryBlackName(liveSnapshot.friendName);
    else rivalry.setRivalryWhiteName(liveSnapshot.friendName);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveSnapshot?.friendName, liveSnapshot?.myColor]);

  // Going anywhere else in the app disconnects the live game; an unfinished one can be rejoined
  const liveOnScreen = mode === 'live' && (screen === 'playing' || screen === 'gameover');
  const liveWasOnScreenRef = useRef(false);
  useEffect(() => {
    if (liveWasOnScreenRef.current && !liveOnScreen) {
      live.leave();
      if (mode === 'live') setMode('whatsapp_rivalry');
    }
    liveWasOnScreenRef.current = liveOnScreen;
  }, [liveOnScreen, live.leave, mode]);

  const reviewMistakes = useMemo(
    () => (reviewSummary ? getOpenMistakes(collectMistakes([reviewSummary]), profile.practicedMistakes) : []),
    [reviewSummary, profile.practicedMistakes],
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

  // Offline Arcane Grand Prix modal open / reset / round launch (reuses existing handleSwitchGameMode!)
  const handleOpenGrandPrix = useCallback(() => {
    audioEngine.playUiClick();
    setProfile((prev) => {
      if (prev.grandPrix) return prev;
      const freshGp = createGrandPrixTournament(
        rivalry.playerName || prev.displayName,
        prev.elo,
      );
      const updated = { ...prev, grandPrix: freshGp };
      saveProfile(updated);
      return updated;
    });
    setGrandPrixOpen(true);
  }, [rivalry.playerName]);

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
        setGrandPrixOpen(false);
        activeGrandPrixRoundRef.current = round;
        launchers.handleResumeSavedMatch();
        return;
      }
      startOverSavedRef.current(() => {
        setGrandPrixOpen(false);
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
      gameSessionIdRef.current++;
      activeGrandPrixRoundRef.current = null;
      clearCompetitiveTurnState();
      setIsBotThinking(false);
      setReviewSummary(null);
      setScreen('title');
    },
    [clearCompetitiveTurnState],
  );

  const handleResignAndReview = useCallback(() => {
    if (mode === 'live') {
      live.gameRef.current?.resign();
      return;
    }
    if (mode === 'analysis') {
      void finalizeGameRef.current(movesRef.current, 'Match Ended for Review', 'draw');
      return;
    }
    const isVsBot = mode === 'bot' || mode === 'tower';
    setConfirmRequest({
      title: isVsBot ? 'Resign this game?' : 'End this game now?',
      body: !isVsBot
        ? 'It counts as a draw on your scoreboard, and you can review the moves.'
        : rewindUsedRef.current
          ? 'It counts as a loss, but your rating stays the same because you used Rewind.'
          : 'It counts as a loss and lowers your rating. You can then review the moves.',
      confirmLabel: isVsBot ? 'Resign' : 'End game',
      cancelLabel: 'Keep playing',
      onConfirm: () => {
        const reason =
          mode === 'tower'
            ? `Resigned Floor ${tower.towerFloor}`
            : mode === 'bot'
              ? 'Resigned Match'
              : 'Match Ended for Review';
        void finalizeGameRef.current(movesRef.current, reason, isVsBot ? 'loss' : 'draw');
      },
    });
  }, [live.gameRef, mode, tower.towerFloor]);

  /** Counts an abandoned game against a bot as the loss that resigning it would have been. */
  const recordForfeit = async (game: SavedGameState) => {
    const profile = profileRef.current;
    const bot = getBotById(game.botId);
    const { newElo, delta } = game.rewindUsed
      ? { newElo: profile.elo, delta: 0 }
      : calculateNewElo(profile.elo, bot.elo, 'loss');
    const round = game.grandPrixRound ?? null;
    const isOpenRound =
      round !== null &&
      Boolean(
        profile.grandPrix?.pairings.some(
          (p) => p.round === round && p.result === null && (p.whiteId === 'player' || p.blackId === 'player'),
        ),
      );
    const analytics = computeReviewAnalytics(game.moves);
    const now = new Date().toISOString();
    const updated: PlayerProfile = {
      ...profile,
      elo: newElo,
      eloHistory: [...profile.eloHistory.slice(-29), { dateIso: now, elo: newElo }],
      gamesPlayed: profile.gamesPlayed + 1,
      losses: profile.losses + 1,
      grandPrix:
        isOpenRound && round !== null && profile.grandPrix
          ? recordGrandPrixRound(profile.grandPrix, round, 'loss').nextState
          : profile.grandPrix,
    };
    profileRef.current = updated;
    setProfile(updated);
    await saveProfile(updated);
    setMatchHistory(
      await saveMatchSummary({
        id: `match_${Date.now()}`,
        dateIso: now,
        mode: game.mode,
        botId: bot.id,
        botName: game.mode === 'tower' ? `Floor ${game.towerFloor ?? 1} · ${bot.title}` : bot.title,
        botElo: bot.elo,
        playerColor: game.playerColor,
        result: 'loss',
        resultReason: 'Left unfinished',
        pgn: game.pgn,
        whiteAccuracy: analytics.whiteAccuracy,
        blackAccuracy: analytics.blackAccuracy,
        eloBefore: profile.elo,
        eloAfter: newElo,
        eloDelta: delta,
        unrated: Boolean(game.rewindUsed),
        totalPlies: game.moves.length,
        openingName: game.openingName || 'Classical Opening',
        moves: game.moves,
        towerFloor: game.mode === 'tower' ? game.towerFloor : undefined,
        grandPrixRound: isOpenRound ? round : null,
      }),
    );
  };

  /** Starting a game replaces the unfinished one, so ask first when there is something to lose. */
  const startOverSaved = (start: () => void) => {
    const played = savedGame?.moves.length ?? 0;
    if (played < 2) {
      start();
      return;
    }
    const unfinished = savedGame as SavedGameState;
    const isVsBot = unfinished.mode === 'bot' || unfinished.mode === 'tower';
    const length = `${Math.ceil(played / 2)} ${played > 2 ? 'moves' : 'move'}`;
    setConfirmRequest({
      title: 'Start a new game?',
      body: !isVsBot
        ? `Your unfinished game (${length}) will be deleted.`
        : unfinished.rewindUsed
          ? `Your unfinished game (${length}) will count as a loss. Your rating stays the same because you used Rewind.`
          : `Your unfinished game (${length}) will count as a loss and lower your rating.`,
      confirmLabel: 'Start new',
      cancelLabel: 'Keep it',
      onConfirm: () => {
        if (isVsBot) void recordForfeit(unfinished).catch(() => {});
        start();
      },
    });
  };
  const startOverSavedRef = useRef(startOverSaved);
  startOverSavedRef.current = startOverSaved;

  // The phone's Back button closes what is on top, then leaves the game, and only then the app
  useBackLayer(screen !== 'title', () => {
    if (screen === 'playing' && mode === 'live' && liveSnapshot?.phase === 'playing') {
      setConfirmRequest({
        title: 'Leave this live game?',
        body: liveSnapshot.stranger
          ? 'Your opponent can claim the win if you stay away.'
          : liveSnapshot.timeControl === 'none'
            ? 'The game is kept. You can both come back to it from the title screen, even days later.'
            : `${liveSnapshot.friendName} will be left waiting. You can come back from the title screen.`,
        confirmLabel: 'Leave',
        cancelLabel: 'Keep playing',
        onConfirm: () => handleReturnToTitle(),
      });
      return;
    }
    handleReturnToTitle();
  });
  useBackLayer(grandPrixOpen, () => setGrandPrixOpen(false));
  useBackLayer(Boolean(pendingPromotion), () => setPendingPromotion(null));
  useBackLayer(highlightReel.isPlaying, () => highlightReel.stopReel(true));
  useBackLayer(Boolean(live.search), live.stopSearch);
  // A link from the player's other phone opens the sync settings
  useEffect(() => {
    if (sync.incoming && profileLoaded) setMenuOpen(true);
  }, [sync.incoming, profileLoaded]);
  useBackLayer(Boolean(live.invite) && live.invite !== live.secret && profileLoaded, live.dismissInvite);
  useScreenAwake(
    screen === 'playing' && !reviewSummary && (mode === 'live' || clock.hasClock || tower.towerClockMs !== null),
  );

  // Keyboard shortcuts: Enter/Space on Title starts game; Escape exits Highlight Reel or toggles Menu / Library
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (highlightReel.isPlaying && e.key === 'Escape') {
        e.preventDefault();
        highlightReel.stopReel(true);
        return;
      }
      if (screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        const tag = document.activeElement?.tagName;
        if (tag !== 'BUTTON' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
          e.preventDefault();
          startOverSavedRef.current(launchers.handleStartNewMatch);
        }
      } else if (screen === 'playing' && e.key === 'Escape') {
        if (queuedPremoveRef.current || premoveOriginRef.current) {
          clearPremoveState();
        } else {
          setMenuOpen((prev) => !prev);
        }
      } else if (
        (screen === 'puzzle' || screen === 'dojo' || screen === 'grimoire') &&
        e.key === 'Escape'
      ) {
        if (puzzle.puzzleLibraryOpen) {
          puzzle.setPuzzleLibraryOpen(false);
        } else {
          gameSessionIdRef.current++;
          setScreen('title');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    highlightReel.isPlaying,
    highlightReel.stopReel,
    screen,
    launchers.handleStartNewMatch,
    puzzle.puzzleLibraryOpen,
    puzzle.setPuzzleLibraryOpen,
    clearPremoveState,
  ]);

  // Build paired move rows for desktop Move Sheet
  const moveRows = useMemo(() => {
    const src = reviewSummary
      ? reviewSummary.moves
      : fogState
        ? moves.map((m) => concealMoveInFog(m, playerColor))
        : liveSealed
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
  }, [moves, reviewSummary, fogState, liveSealed, playerColor]);

  const canUndo =
    !reviewSummary &&
    !tower.trialDisablesRewind &&
    mode !== 'live' &&
    moves.length > 0 &&
    (mode === 'whatsapp_rivalry'
      ? moves.length > rivalry.rivalryMinPlyForUndo
      : (mode !== 'bot' && mode !== 'tower') || profile.preferences.trainingMode);

  const currentTurn = new Chess(displayedFen).turn();

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden bg-[#0B0D14] text-[#F3EFE6] flex flex-col">
      {/* Main Interactive Workspace */}
      <div className="relative flex-1 min-h-0 flex flex-col lg:flex-row">
        {/* Center Game Column: Top Coach Pill + Dominant Board + Bottom Dock */}
        <div className="game-column relative flex-1 min-w-0 min-h-0 flex flex-col short:flex-row">
          {/* Top Compact HUD Bar: Match Coach vs Puzzle Banner vs Endgame Dojo Banner */}
          {screen === 'puzzle' && puzzle.activePuzzle ? (
            <PuzzleBanner
              puzzle={puzzle.activePuzzle}
              isDaily={puzzle.isDailySession}
              playerColor={puzzle.puzzlePlayerColor}
              currentTurn={currentTurn}
              stepIndex={puzzle.puzzleStepIndex}
              feedbackStatus={puzzle.puzzleFeedback}
              feedbackNote={puzzle.puzzleFeedbackNote}
              hintLevel={puzzle.puzzleHintLevel}
              wrongCount={puzzle.puzzleWrongCount}
              activeStreak={puzzle.activeStreak}
              isReplying={puzzle.isPuzzleReplying}
              muted={profile.preferences.muted}
              threatRadar={profile.preferences.threatRadar}
              onToggleMute={() => updatePrefs({ muted: !profile.preferences.muted })}
              onToggleRadar={() => {
                audioEngine.playUiClick();
                updatePrefs({ threatRadar: !profile.preferences.threatRadar });
              }}
              onHint={puzzle.handlePuzzleHint}
              onRevealStep={puzzle.handlePuzzleRevealStep}
              onBackToTitle={() => handleReturnToTitle(true)}
            />
          ) : screen === 'dojo' && dojo.activeDrill ? (
            <DojoBanner
              drill={dojo.activeDrill}
              playerMoves={dojo.dojoPlayerMoves}
              status={dojo.dojoStatus}
              isThinking={dojo.isDojoThinking}
              coachOverlayEnabled={dojo.coachOverlayEnabled}
              guide={dojo.dojoGuide}
              slip={dojo.dojoSlip}
              muted={profile.preferences.muted}
              onToggleCoachOverlay={dojo.toggleCoachOverlay}
              onToggleMute={() => updatePrefs({ muted: !profile.preferences.muted })}
              onBackToTitle={() => handleReturnToTitle(true)}
            />
          ) : screen === 'grimoire' && grimoire.activeTrap ? (
            <GrimoireBanner
              trap={grimoire.activeTrap}
              stage={grimoire.stage}
              status={grimoire.status}
              completedMoves={grimoire.playerProgress.completedPlayerMoves}
              totalMoves={grimoire.playerProgress.totalPlayerMoves}
              isOpponentMoving={grimoire.isOpponentMoving}
              lastFeedback={grimoire.lastFeedback}
              currentStep={grimoire.currentStep}
              lastOpponentNote={grimoire.lastOpponentNote}
              muted={profile.preferences.muted}
              onSwitchStage={grimoire.switchStage}
              onToggleMute={() => updatePrefs({ muted: !profile.preferences.muted })}
              onBackToTitle={() => handleReturnToTitle(true)}
            />
          ) : (
            screen !== 'title' &&
            !highlightReel.isPlaying && (
              <header className="relative z-20 shrink-0 px-2.5 sm:px-4 pt-[max(0.5rem,env(safe-area-inset-top))] pb-1 flex flex-col gap-1.5">
                {/* Slim Wizard's Tower Campaign Floor & Trial Timer Strip */}
                {mode === 'tower' && (
                  <TowerHudBanner
                    floorSpec={tower.activeTowerSpec}
                    trialEnabled={tower.towerTrialEnabled}
                    clockMs={tower.towerClockMs}
                    isPlayerTurn={currentTurn === playerColor && !isBotThinking}
                  />
                )}

                {/* Serverless WhatsApp Rivalry Turn Banner (Move 1 Prompt, Incoming Replay, Gold Share CTA) */}
                {mode === 'whatsapp_rivalry' && !reviewSummary && (
                  <WhatsAppTurnBanner
                    whiteName={rivalry.rivalryWhiteName}
                    blackName={rivalry.rivalryBlackName}
                    playerColor={playerColor}
                    currentTurn={currentTurn}
                    latestMove={latestMove}
                    totalPlies={moves.length}
                    lastMoveTimestamp={rivalry.rivalryLastMoveTs}
                    shareUrl={rivalry.whatsAppShareUrl}
                    isGameOver={chessRef.current.isGameOver()}
                    canUndoBeforeSend={moves.length > rivalry.rivalryMinPlyForUndo}
                    onUndoBeforeSend={launchers.handleUndo}
                  />
                )}

                {/* Slim Opponent Strip with live material advantage & captured piece silhouettes */}
                <OpponentStrip
                  mode={importedGame ? 'pass_and_play' : mode}
                  bot={activeBot}
                  towerFloor={mode === 'tower' ? tower.towerFloor : undefined}
                  whiteName={
                    importedGame
                      ? importedGame.whiteName
                      : mode === 'whatsapp_rivalry' || mode === 'pass_and_play' || mode === 'live'
                        ? rivalry.rivalryWhiteName
                        : undefined
                  }
                  blackName={
                    importedGame
                      ? importedGame.blackName
                      : mode === 'whatsapp_rivalry' || mode === 'pass_and_play' || mode === 'live'
                        ? rivalry.rivalryBlackName
                        : undefined
                  }
                  orientation={orientation}
                  currentTurn={currentTurn}
                  isBotThinking={isBotThinking}
                  material={material}
                  muted={profile.preferences.muted}
                  canReview={!reviewSummary && moves.length > 0 && mode !== 'live'}
                  voiceSupported={voiceCommand.isSupported && !reviewSummary}
                  voiceListening={voiceCommand.isListening}
                  onToggleVoice={voiceCommand.toggleListening}
                  onToggleMute={() => updatePrefs({ muted: !profile.preferences.muted })}
                  onFinishAndReview={handleResignAndReview}
                />

                {!reviewSummary && mode === 'live' && liveSnapshot && liveSnapshot.timeControl !== 'none' && (
                  <GameClocks
                    whiteName={rivalry.rivalryWhiteName}
                    blackName={rivalry.rivalryBlackName}
                    orientation={orientation}
                    running={
                      liveSnapshot.phase === 'playing' && liveSnapshot.moves.length >= 2 ? currentTurn : null
                    }
                    version={moves.length + liveSnapshot.gameNumber}
                    getMs={live.timeLeft}
                  />
                )}
                {!reviewSummary && clock.hasClock && (mode === 'bot' || mode === 'pass_and_play') && (
                  <GameClocks
                    whiteName={mode === 'bot' ? (playerColor === 'w' ? 'You' : activeBot.title) : rivalry.rivalryWhiteName}
                    blackName={mode === 'bot' ? (playerColor === 'b' ? 'You' : activeBot.title) : rivalry.rivalryBlackName}
                    orientation={orientation}
                    running={clock.running}
                    version={clock.version}
                    getMs={clock.getMs}
                  />
                )}
                {liveSealed && liveSnapshot && (
                  <LiveGameBar
                    snapshot={liveSnapshot}
                    isMyTurn={currentTurn === playerColor}
                    game={live.gameRef.current}
                    onEnableAlerts={live.enableAlerts}
                  />
                )}

                {/* Compact Single-Line Translucent Coach Pill -> Swipeable Coach Bottom Sheet */}
                {!liveSealed && (
                <CoachPill
                  latestMove={coachMove}
                  evalSealed={tower.trialSealsRadarAndEval && !reviewSummary}
                  openingName={shownOpeningName}
                  isEvaluating={isEvaluating}
                  isBotThinking={isBotThinking}
                  botName={activeBot.title}
                  expanded={coachExpanded}
                  onToggleExpand={() => setCoachExpanded((p) => !p)}
                  onCloseExpand={() => setCoachExpanded(false)}
                  showBestMoveArrow={showBestMoveArrow}
                  onToggleBestMoveArrow={() => setShowBestMoveArrow((p) => !p)}
                  canRewindBlunder={canUndo}
                  onRewindBlunder={launchers.handleUndo}
                />
                )}
              </header>
            )
          )}

          {/* Board Stage (edge-to-edge full bleed on Title Screen & Highlight Reel, clean framed stage in Match/Puzzle) */}
          <div
            className={`relative flex-1 min-h-0 flex items-stretch ${
              screen === 'title' || highlightReel.isPlaying
                ? 'p-0'
                : 'gap-1.5 sm:gap-2 px-1.5 sm:px-3 py-1'
            }`}
          >
            {screen !== 'title' &&
              screen !== 'puzzle' &&
              screen !== 'dojo' &&
              screen !== 'grimoire' &&
              !highlightReel.isPlaying && (
                <div className="py-2 sm:py-4 flex items-stretch">
                  <EvalBar
                    evalCp={latestMove ? latestMove.evalAfterCp : evalCp}
                    mateIn={latestMove ? latestMove.mateIn ?? null : mateIn}
                    orientation={orientation}
                    visible={effectiveShowEvalBar}
                  />
                </div>
              )}

            <div
              className={`relative flex-1 min-w-0 min-h-0 overflow-hidden ${
                screen === 'title' || highlightReel.isPlaying ? '' : 'rounded-2xl'
              }`}
            >
              {!profileLoaded ? null : screen === 'title' && profile.preferences.viewMode === '2d' ? (
                <LobbyBackdrop />
              ) : profile.preferences.viewMode === '3d' || highlightReel.isPlaying ? (
                <Suspense fallback={null}>
                  <ChessScene3D
                    fen={displayedFen}
                    orientation={orientation}
                    themeId={profile.preferences.theme}
                    pieceFinish={profile.preferences.pieceFinish}
                    fogOfWarEnabled={Boolean(fogState)}
                    fogViewerColor={playerColor}
                    visibleSquares={fogState?.visibleSquares ?? null}
                    selectedSquare={highlightReel.isPlaying ? null : selectedSquare}
                    legalTargetSquares={highlightReel.isPlaying ? [] : legalTargetSquares}
                    captureTargetSquares={highlightReel.isPlaying ? [] : captureTargetSquares}
                    lastMove={displayedLastMove}
                    threatRadarEnabled={
                      screen === 'grimoire' || highlightReel.isPlaying ? false : effectiveThreatRadar
                    }
                    threats={threats}
                    bestMoveArrow={bestMoveArrow}
                    premoveOrigin={screen === 'playing' && !reviewSummary ? premoveOrigin : null}
                    queuedPremove={screen === 'playing' && !reviewSummary ? queuedPremove : null}
                    touchMoveLockedSquare={
                      screen === 'playing' && !reviewSummary ? touchMoveLockedSquare : null
                    }
                    dojoGuide={
                      screen === 'grimoire'
                        ? grimoire.grimoireGuide
                        : screen === 'dojo' && dojo.coachOverlayEnabled
                          ? dojo.dojoGuide
                          : null
                    }
                    tacticalMotif={
                      highlightReel.isPlaying
                        ? highlightReel.activeMotif
                        : screen !== 'title' && !reviewSummary
                          ? shownMotif
                          : null
                    }
                    highlightFocus={highlightReel.isPlaying ? highlightReel.highlightFocus : null}
                    voiceAmbiguousSquares={
                      screen === 'playing' && !reviewSummary && !highlightReel.isPlaying
                        ? voiceCommand.ambiguousSquares
                        : []
                    }
                    voiceConfirmSquare={
                      screen === 'playing' && !reviewSummary && !highlightReel.isPlaying
                        ? voiceCommand.confirmFlash
                        : null
                    }
                    guidedAuraSquare={
                      screen === 'playing' &&
                      !reviewSummary &&
                      !highlightReel.isPlaying &&
                      profile.preferences.guidedPlayMode === 'aura' &&
                      criticalHint?.isCritical
                        ? criticalHint.keyPieceSquare
                        : null
                    }
                    isTitleMode={screen === 'title'}
                    resetCameraNonce={resetCameraNonce}
                    onSquareClick={handleSquareClick}
                  />
                </Suspense>
              ) : (
                <ChessBoard2D
                  fen={displayedFen}
                  orientation={orientation}
                  themeId={profile.preferences.theme}
                  fogOfWarEnabled={Boolean(fogState)}
                  fogViewerColor={playerColor}
                  visibleSquares={fogState?.visibleSquares ?? null}
                  selectedSquare={selectedSquare}
                  legalTargetSquares={legalTargetSquares}
                  captureTargetSquares={captureTargetSquares}
                  lastMove={displayedLastMove}
                  threatRadarEnabled={screen === 'grimoire' ? false : effectiveThreatRadar}
                  threats={threats}
                  bestMoveArrow={bestMoveArrow}
                  premoveOrigin={screen === 'playing' && !reviewSummary ? premoveOrigin : null}
                  queuedPremove={screen === 'playing' && !reviewSummary ? queuedPremove : null}
                  touchMoveLockedSquare={
                    screen === 'playing' && !reviewSummary ? touchMoveLockedSquare : null
                  }
                  dojoGuide={
                    screen === 'grimoire'
                      ? grimoire.grimoireGuide
                      : screen === 'dojo' && dojo.coachOverlayEnabled
                        ? dojo.dojoGuide
                        : null
                  }
                  tacticalMotif={!reviewSummary ? shownMotif : null}
                  voiceAmbiguousSquares={
                    screen === 'playing' && !reviewSummary ? voiceCommand.ambiguousSquares : []
                  }
                  voiceConfirmSquare={
                    screen === 'playing' && !reviewSummary ? voiceCommand.confirmFlash : null
                  }
                  guidedAuraSquare={
                    screen === 'playing' &&
                    !reviewSummary &&
                    !highlightReel.isPlaying &&
                    profile.preferences.guidedPlayMode === 'aura' &&
                    criticalHint?.isCritical
                      ? criticalHint.keyPieceSquare
                      : null
                  }
                  onSquareClick={handleSquareClick}
                />
              )}

              {profileLoaded && screen !== 'title' && profile.preferences.viewMode === '3d' && !highlightReel.isPlaying && (
                <BoardKeyboard
                  fen={displayedFen}
                  orientation={orientation}
                  selectedSquare={selectedSquare}
                  legalTargetSquares={legalTargetSquares}
                  visibleSquares={fogState?.visibleSquares ?? null}
                  onSquareClick={handleSquareClick}
                />
              )}
              <p className="sr-only" aria-live="polite" data-testid="move-announcer">
                {screen === 'playing' && latestMove
                  ? fogState && latestMove.color !== playerColor && !fogState.visibleSquares.has(latestMove.to)
                    ? 'Your opponent moved in the mist'
                    : describeMove(latestMove)
                  : ''}
              </p>

              {liveSealed && liveSnapshot && (
                <LiveWaitingCard
                  snapshot={liveSnapshot}
                  inviteUrl={live.inviteUrl}
                  onEnableAlerts={live.enableAlerts}
                  onCancel={() => handleReturnToTitle(true)}
                />
              )}

              {/* Live verdict on each move, the moment it is graded */}
              <MoveCallout
                latestMove={latestMove}
                enabled={
                  screen === 'playing' &&
                  !liveSealed &&
                  !reviewSummary &&
                  !highlightReel.isPlaying &&
                  !(fogState && latestMove && latestMove.color !== playerColor)
                }
                humanColor={mode === 'pass_and_play' || mode === 'analysis' ? null : playerColor}
              />

              <CheckmateCinematic
                mateKey={
                  screen !== 'title' &&
                  !reviewSummary &&
                  !highlightReel.isPlaying &&
                  displayedLastMove?.isCheckmate
                    ? displayedFen
                    : null
                }
                headline={`${displayedLastMove?.color === 'b' ? 'Black' : 'White'} wins`}
              />

              {/* Guided Play "Sixth-Sense" Critical Turning Point Alert Pill (above board, zero blur over WebGL) */}
              <CriticalPositionPill
                visible={Boolean(
                  screen === 'playing' &&
                    !reviewSummary &&
                    !highlightReel.isPlaying &&
                    criticalHint?.isCritical,
                )}
                mode={profile.preferences.guidedPlayMode}
              />

              {/* Wizard Voice Command Pulsing Gold Waveform Mic Pill & Ambiguity Toast */}
              {screen === 'playing' && !reviewSummary && !highlightReel.isPlaying && (
                <VoiceCommandHud
                  isListening={voiceCommand.isListening}
                  liveTranscript={voiceCommand.liveTranscript}
                  feedbackTone={voiceCommand.feedbackTone}
                  feedbackMessage={voiceCommand.feedbackMessage}
                  onStopListening={() => voiceCommand.stopListening(false)}
                />
              )}

              {/* Subtle Competitive Micro-Status Indicator (Premove Queued / Touch-Move Locked) */}
              {screen === 'playing' && !reviewSummary && (queuedPremove || touchMoveLockedSquare) && (
                <div
                  data-testid={queuedPremove ? 'premove-queued-pill' : 'touch-move-lock-pill'}
                  aria-live="polite"
                  className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-20 ${
                    voiceCommand.isListening || voiceCommand.feedbackMessage
                      ? 'bottom-15'
                      : 'bottom-2.5'
                  }`}
                >
                  {queuedPremove ? (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1C0E16]/92 ring-1 ring-[#F43F5E]/55 text-[12px] font-semibold text-[#FDA4AF] whitespace-nowrap shadow-[0_6px_20px_rgba(0,0,0,0.55)]">
                      <Zap className="w-3.5 h-3.5 text-[#FB7185] shrink-0" />
                      <span>
                        Premove {queuedPremove.from}→{queuedPremove.to} · Tap to cancel
                      </span>
                    </div>
                  ) : touchMoveLockedSquare ? (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#19160E]/92 ring-1 ring-[#D4AF37]/55 text-[12px] font-semibold text-[#F5DC87] whitespace-nowrap shadow-[0_6px_20px_rgba(0,0,0,0.55)]">
                      <Shield className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                      <span>Touch-Move Locked: {touchMoveLockedSquare}</span>
                    </div>
                  ) : null}
                </div>
              )}

              {/* Crisp "EN PASSANT" Phantom Strike Micro-Banner (GPU transform + opacity only) */}
              {screen !== 'title' && !highlightReel.isPlaying && (
                <div
                  data-testid="en-passant-banner"
                  aria-live="polite"
                  className={`pointer-events-none absolute top-3.5 left-1/2 z-20 -translate-x-1/2 transition-[transform,opacity] duration-300 motion-reduce:transition-none [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] ${
                    enPassantBannerVisible
                      ? 'opacity-100 translate-y-0 scale-100'
                      : 'opacity-0 -translate-y-2 scale-95'
                  }`}
                >
                  <div className="px-3.5 py-1 bg-[#0B0D14]/90 border border-[#5CE6DD]/55 shadow-[0_8px_24px_rgba(0,0,0,0.55)] backdrop-blur-sm">
                    <span className="font-display text-[11px] font-semibold tracking-[0.26em] text-[#B8FAF5]">
                      EN PASSANT
                    </span>
                  </div>
                </div>
              )}

              {/* Real-Time Tactical Motif Kinetic Micro-Banner (Fork, Pin, Skewer, Discovered Check) */}
              {screen !== 'title' && !reviewSummary && shownMotif && (
                <div
                  data-testid="tactical-motif-banner"
                  data-motif-type={shownMotif.type}
                  aria-live="polite"
                  className={`pointer-events-none absolute left-1/2 z-20 -translate-x-1/2 transition-[transform,opacity] duration-250 motion-reduce:transition-none [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] ${
                    enPassantBannerVisible ? 'top-12' : 'top-3.5'
                  } ${
                    motifBannerVisible
                      ? 'opacity-100 translate-y-0 scale-100'
                      : 'opacity-0 -translate-y-2 scale-95'
                  }`}
                >
                  <div
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 bg-[#0B0D14]/92 border backdrop-blur-sm shadow-[0_10px_28px_rgba(0,0,0,0.62)] ${
                      shownMotif.type === 'royal_fork' || shownMotif.type === 'fork'
                        ? 'border-[#5CF6EE]/65 shadow-[0_0_22px_rgba(92,246,238,0.28)]'
                        : shownMotif.type === 'absolute_pin' ||
                            shownMotif.type === 'skewer'
                          ? 'border-[#E8455A]/70 shadow-[0_0_22px_rgba(232,69,90,0.3)]'
                          : 'border-[#FFD966]/70 shadow-[0_0_22px_rgba(255,217,102,0.32)]'
                    }`}
                  >
                    {shownMotif.type === 'royal_fork' || shownMotif.type === 'fork' ? (
                      <Zap className="w-3.5 h-3.5 text-[#5CF6EE] shrink-0" />
                    ) : shownMotif.type === 'absolute_pin' ||
                      shownMotif.type === 'skewer' ? (
                      <Crosshair className="w-3.5 h-3.5 text-[#FF5A6E] shrink-0" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 text-[#FFD966] shrink-0" />
                    )}
                    <span
                      className={`font-display text-[11px] font-semibold tracking-[0.24em] whitespace-nowrap ${
                        shownMotif.type === 'royal_fork' || shownMotif.type === 'fork'
                          ? 'text-[#E8FEFC]'
                          : shownMotif.type === 'absolute_pin' ||
                              shownMotif.type === 'skewer'
                            ? 'text-[#FFD4DA]'
                            : 'text-[#FFF2BE]'
                      }`}
                    >
                      {shownMotif.label}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sleek Mobile-First Bottom Dock (Match vs Puzzle vs Endgame Dojo) */}
          {screen === 'puzzle' && puzzle.activePuzzle ? (
            <footer className="relative z-20 shrink-0 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1">
              <PuzzleBottomDock
                viewMode={profile.preferences.viewMode}
                hintLevel={puzzle.puzzleHintLevel}
                canHint={
                  puzzle.puzzleFeedback !== 'solved' &&
                  !puzzle.isPuzzleReplying &&
                  puzzle.puzzleHintLevel < 2
                }
                onHint={puzzle.handlePuzzleHint}
                onResetPuzzle={() =>
                  puzzle.activePuzzle && puzzle.launchPuzzle(puzzle.activePuzzle, puzzle.isDailySession)
                }
                onToggleViewMode={() => {
                  audioEngine.playUiClick();
                  updatePrefs({
                    viewMode: profile.preferences.viewMode === '3d' ? '2d' : '3d',
                  });
                }}
                onOpenLibrary={() => openTrainingLibrary('puzzles')}
                onResetCamera={() => {
                  audioEngine.playUiClick();
                  setResetCameraNonce((n) => n + 1);
                }}
              />
            </footer>
          ) : screen === 'dojo' && dojo.activeDrill ? (
            <footer className="relative z-20 shrink-0 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1">
              <DojoBottomDock
                viewMode={profile.preferences.viewMode}
                coachOverlayEnabled={dojo.coachOverlayEnabled}
                canUndo={dojo.canUndoDojo}
                canHint={!dojo.isDojoThinking && !dojo.isHintLoading && dojo.dojoStatus === 'playing'}
                isHintLoading={dojo.isHintLoading}
                onHint={dojo.requestDojoHint}
                onToggleCoachOverlay={dojo.toggleCoachOverlay}
                onUndo={dojo.undoDojoTurn}
                onResetDrill={dojo.resetDojoDrill}
                onToggleViewMode={() => {
                  audioEngine.playUiClick();
                  updatePrefs({
                    viewMode: profile.preferences.viewMode === '3d' ? '2d' : '3d',
                  });
                }}
                onOpenDojoLibrary={() => openTrainingLibrary('dojo')}
                onResetCamera={() => {
                  audioEngine.playUiClick();
                  setResetCameraNonce((n) => n + 1);
                }}
              />
            </footer>
          ) : screen === 'grimoire' && grimoire.activeTrap ? (
            <footer className="relative z-20 shrink-0 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1">
              <GrimoireBottomDock
                viewMode={profile.preferences.viewMode}
                stage={grimoire.stage}
                onSwitchStage={grimoire.switchStage}
                onResetTrap={grimoire.resetTrap}
                onToggleViewMode={() => {
                  audioEngine.playUiClick();
                  updatePrefs({
                    viewMode: profile.preferences.viewMode === '3d' ? '2d' : '3d',
                  });
                }}
                onOpenGrimoireLibrary={() => openTrainingLibrary('grimoire')}
                onResetCamera={() => {
                  audioEngine.playUiClick();
                  setResetCameraNonce((n) => n + 1);
                }}
              />
            </footer>
          ) : (
            screen !== 'title' &&
            !highlightReel.isPlaying && (
              <footer className="relative z-20 shrink-0 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1">
                <BottomDock
                  viewMode={profile.preferences.viewMode}
                  threatRadar={effectiveThreatRadar}
                  canUndo={canUndo}
                  rewindSealed={tower.trialDisablesRewind || liveSealed}
                  radarSealed={engineHelpSealed}
                  onUndo={launchers.handleUndo}
                  onToggleRadar={() => {
                    if (engineHelpSealed) return;
                    audioEngine.playUiClick();
                    updatePrefs({ threatRadar: !profile.preferences.threatRadar });
                  }}
                  onToggleViewMode={() => {
                    audioEngine.playUiClick();
                    updatePrefs({
                      viewMode: profile.preferences.viewMode === '3d' ? '2d' : '3d',
                    });
                  }}
                  onResetCamera={() => {
                    audioEngine.playUiClick();
                    setResetCameraNonce((n) => n + 1);
                  }}
                  onOpenMenu={() => {
                    audioEngine.playUiClick();
                    setMenuOpen(true);
                  }}
                />
              </footer>
            )
          )}
        </div>

        {/* Desktop-only Compact Tactical Chronicle Sidebar in Puzzle Mode */}
        {screen === 'puzzle' && puzzle.activePuzzle && !puzzle.activePuzzle.mistake && (
          <PuzzleChronicleSidebar
            activePuzzle={puzzle.activePuzzle}
            isDailySession={puzzle.isDailySession}
            activeStreak={puzzle.activeStreak}
            solvedIds={profile.puzzleStats.solvedIds}
            puzzleMovesSan={puzzle.puzzleMovesSan}
            dailyPuzzleId={puzzle.dailyPuzzle.id}
            onLaunchPuzzle={puzzle.launchPuzzle}
            onOpenLibrary={() => openTrainingLibrary('puzzles')}
          />
        )}

        {/* Desktop-only Compact Endgame Dojo Sidebar */}
        {screen === 'dojo' && dojo.activeDrill && (
          <DojoChronicleSidebar
            activeDrill={dojo.activeDrill}
            dojoProgress={profile.dojoProgress}
            dojoMovesSan={dojo.dojoMovesSan}
            coachOverlayEnabled={dojo.coachOverlayEnabled}
            dojoGuide={dojo.dojoGuide}
            onToggleCoachOverlay={dojo.toggleCoachOverlay}
            onLaunchDojoDrill={dojo.launchDojoDrill}
            onOpenDojoLibrary={() => openTrainingLibrary('dojo')}
          />
        )}

        {/* Desktop-only Compact Trap Grimoire Sidebar */}
        {screen === 'grimoire' && grimoire.activeTrap && (
          <GrimoireChronicleSidebar
            activeTrap={grimoire.activeTrap}
            stage={grimoire.stage}
            grimoireProgress={profile.grimoireProgress}
            movesSan={grimoire.movesSan}
            onSwitchStage={grimoire.switchStage}
            onLaunchTrap={grimoire.launchTrap}
            onOpenGrimoireLibrary={() => openTrainingLibrary('grimoire')}
          />
        )}

        {/* Desktop-only Compact Notation Sheet (lg: only — never clutters mobile!) */}
        {screen === 'playing' && !reviewSummary && (
          <MatchChronicleSidebar
            openingName={shownOpeningName}
            elo={profile.elo}
            moveRows={moveRows}
            trialSealsRadarAndEval={engineHelpSealed}
            effectiveThreatRadar={effectiveThreatRadar}
            threats={threats}
          />
        )}
      </div>

      {/* Cinematic 3D Highlight Reel HUD (top callout + bottom-right Skip pill) */}
      <HighlightReelOverlay
        isPlaying={highlightReel.isPlaying}
        moments={highlightReel.moments}
        activeIndex={highlightReel.activeIndex}
        phase={highlightReel.phase}
        onSkipToReview={() => highlightReel.stopReel(true)}
      />

      {/* Modular Title Overlay, Modals, Bottom Sheets & Drawers */}
      <AppModalSheets
        screen={screen}
        profile={profile}
        mode={mode}
        botId={botId}
        playerColor={playerColor}
        orientation={orientation}
        currentChessTurn={chessRef.current.turn()}
        playerName={rivalry.playerName}
        friendName={rivalry.friendName}
        towerFloor={tower.towerFloor}
        towerTrialEnabled={tower.towerTrialEnabled}
        trialDisablesRewind={tower.trialDisablesRewind}
        trialSealsRadarAndEval={tower.trialSealsRadarAndEval}
        savedGame={savedGame}
        matchHistory={matchHistory}
        mistakesLeft={openMistakes.length}
        reviewMistakes={reviewMistakes.length}
        onPractiseMistakes={() => handlePractiseMistakes(openMistakes)}
        onPractiseReviewMistakes={() => handlePractiseMistakes(reviewMistakes)}
        liveError={live.error}
        savedLiveFriend={live.saved ? (live.saved.friendId ? live.saved.friendName : '') : null}
        onStartLive={(color) => live.host(rivalry.playerName, color, profile.preferences.liveTimeControl)}
        onRejoinLive={() => void live.rejoin()}
        onFindOpponent={() => void live.findOpponent(profile.elo)}
        isLiveFriendWaiting={live.isWaitedFor}
        sync={sync}
        moves={moves}
        dailyPuzzle={puzzle.dailyPuzzle}
        dailySolvedToday={puzzle.dailySolvedToday}
        activeStreak={puzzle.activeStreak}
        activePuzzle={puzzle.activePuzzle}
        isDailySession={puzzle.isDailySession}
        puzzleFeedback={puzzle.puzzleFeedback}
        puzzleWrongCount={puzzle.puzzleWrongCount}
        puzzleHintsUsed={puzzle.puzzleHintsUsed}
        puzzleLibraryOpen={puzzle.puzzleLibraryOpen}
        trainingLibraryTab={trainingLibraryTab}
        activeDojoDrill={dojo.activeDrill}
        dojoStatus={dojo.dojoStatus}
        dojoResultReason={dojo.dojoResultReason}
        dojoPlayerMoves={dojo.dojoPlayerMoves}
        dojoEarnedStars={dojo.dojoEarnedStars}
        activeTrapSpell={grimoire.activeTrap}
        grimoireStatus={grimoire.status}
        grimoireWrongCount={grimoire.wrongAttemptCount}
        pendingPromotion={pendingPromotion}
        menuOpen={menuOpen}
        dnaDrawerOpen={dnaDrawerOpen}
        grandPrixOpen={grandPrixOpen}
        reviewSummary={reviewSummary}
        replayPly={replayPly}
        highlightReelPlaying={highlightReel.isPlaying}
        highlightCount={highlightReel.highlightCount}
        onWatchHighlightReel={highlightReel.startReel}
        onSelectMode={setMode}
        onSelectBot={setBotId}
        onSelectTowerFloor={tower.setTowerFloor}
        onToggleTowerTrial={tower.setTowerTrialEnabled}
        onSelectColor={setPlayerColor}
        onChangePlayerName={rivalry.handleChangePlayerName}
        onChangeFriendName={rivalry.setFriendName}
        onSaveFriend={rivalry.handleSaveFriend}
        onUpdatePrefs={updatePrefs}
        onSelectProfileBorder={handleSelectProfileBorder}
        onStartNewMatch={() => {
          if (mode === 'live') {
            live.gameRef.current?.requestRematch();
            return;
          }
          startOverSaved(() => {
            activeGrandPrixRoundRef.current = null;
            launchers.handleStartNewMatch();
          });
        }}
        onStartTowerFloor={(fl, tr) => {
          startOverSaved(() => {
            activeGrandPrixRoundRef.current = null;
            tower.handleStartTowerFloor(fl, tr);
          });
        }}
        onStartWhatsAppRivalry={(c) => {
          startOverSaved(() => {
            activeGrandPrixRoundRef.current = null;
            rivalry.handleStartWhatsAppRivalry(c);
          });
        }}
        onResumeSavedMatch={() => {
          activeGrandPrixRoundRef.current = savedGame?.grandPrixRound ?? null;
          launchers.handleResumeSavedMatch();
        }}
        onSwitchGameMode={(nextMode, nextBotId, nextColor) => {
          startOverSaved(() => {
            activeGrandPrixRoundRef.current = null;
            launchers.handleSwitchGameMode(nextMode, nextBotId, nextColor);
          });
        }}
        onLaunchPuzzle={puzzle.launchPuzzle}
        onLaunchDojoDrill={dojo.launchDojoDrill}
        onOpenEndgameDojo={() => openTrainingLibrary('dojo')}
        onOpenGrandPrix={handleOpenGrandPrix}
        onCloseGrandPrix={() => setGrandPrixOpen(false)}
        onLaunchGrandPrixRound={handleLaunchGrandPrixRound}
        onStartNewGrandPrix={handleStartNewGrandPrix}
        onRetryDojoDrill={dojo.resetDojoDrill}
        onLaunchTrapSpell={grimoire.launchTrap}
        onStartGrimoireCastLive={() => grimoire.switchStage('cast')}
        onRetryGrimoireTrap={grimoire.resetTrap}
        onOpenTrapGrimoire={() => openTrainingLibrary('grimoire')}
        onExecutePuzzleAttempt={puzzle.executePuzzleAttempt}
        onExecuteDojoPlayerMove={dojo.executeDojoPlayerMove}
        onExecuteGrimoireMove={grimoire.executeGrimoireMove}
        onExecutePlayerMove={executePlayerMove}
        onClosePuzzleLibrary={() => puzzle.setPuzzleLibraryOpen(false)}
        onCancelPromotion={() => setPendingPromotion(null)}
        onOpenMenu={() => {
          audioEngine.playUiClick();
          setMenuOpen(true);
        }}
        onCloseMenu={() => setMenuOpen(false)}
        onOpenDnaDrawer={handleOpenDnaDrawer}
        onCloseDnaDrawer={() => setDnaDrawerOpen(false)}
        onLaunchDnaTarget={launchers.handleLaunchDnaTarget}
        onFlipBoard={() => setOrientation((o) => (o === 'w' ? 'b' : 'w'))}
        onReturnToTitle={handleReturnToTitle}
        onResignAndReview={handleResignAndReview}
        onOpenHistoryReview={(summary) => {
          setReviewSummary(summary);
          setReplayPly(summary.moves.length);
          setScreen('gameover');
        }}
        onImportReviewed={(summary) => {
          saveMatchSummary(summary).then(setMatchHistory).catch(() => {});
          setOrientation(summary.playerColor);
          setReviewSummary(summary);
          setReplayPly(summary.moves.length);
          setScreen('gameover');
        }}
        onSetReplayPly={setReplayPly}
        onCloseReview={() => {
          setReviewSummary(null);
          setScreen('title');
        }}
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
      <ConfirmDialog request={confirmRequest} onClose={() => setConfirmRequest(null)} />
    </div>
  );
}
