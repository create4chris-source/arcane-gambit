import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Color, type Move, type PieceSymbol, type Square } from 'chess.js';
import { Crosshair, Shield, Sparkles, Zap } from 'lucide-react';
import { getBotById } from './chess/bots';
import {
  isPremoveSupportedMode,
  resolvePremoveTap,
  resolveTouchMoveTap,
  validateQueuedPremove,
} from './chess/competitiveRules';
import { engineClient } from './chess/engineClient';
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
  getGameEndDelayMs,
  getSpecialMoveSfxKind,
} from './chess/specialMoves';
import { computeFogOfWarVisibility, recordTowerVictory } from './chess/tower';
import type {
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
import { AppModalSheets } from './components/AppModalSheets';
import { BottomDock } from './components/BottomDock';
import { ChessBoard2D } from './components/ChessBoard2D';
import { ChessScene3D, type LastMoveVisual } from './components/ChessScene3D';
import { CoachPill } from './components/CoachPill';
import {
  DojoChronicleSidebar,
  MatchChronicleSidebar,
  PuzzleChronicleSidebar,
} from './components/DesktopSidebars';
import { DojoBanner } from './components/DojoBanner';
import { DojoBottomDock } from './components/DojoBottomDock';
import { EvalBar } from './components/EvalBar';
import { OpponentStrip } from './components/OpponentStrip';
import { PuzzleBanner } from './components/PuzzleBanner';
import { PuzzleBottomDock } from './components/PuzzleBottomDock';
import type { TrainingLibraryTab } from './components/PuzzleLibraryModal';
import { TowerHudBanner } from './components/TowerHudBanner';
import { WhatsAppTurnBanner } from './components/WhatsAppTurnBanner';
import { useDojoSession } from './hooks/useDojoSession';
import { useModeLaunchers } from './hooks/useModeLaunchers';
import { usePuzzleSession, type AppScreenState } from './hooks/usePuzzleSession';
import { useTowerMode } from './hooks/useTowerMode';
import { useWhatsAppRivalry } from './hooks/useWhatsAppRivalry';
import { audioEngine } from './services/audio';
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
  const [dnaDrawerOpen, setDnaDrawerOpen] = useState(false);
  const [resetCameraNonce, setResetCameraNonce] = useState(0);

  // Post-Game Review & Replay Scrubber
  const [reviewSummary, setReviewSummary] = useState<MatchSummary | null>(null);
  const [replayPly, setReplayPly] = useState<number>(0);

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

  const [trainingLibraryTab, setTrainingLibraryTab] = useState<TrainingLibraryTab>('puzzles');

  // Modular Offline Endgame Dojo Session hook (8 interactive 3D drills vs Grandmaster Web Worker)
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

  const openTrainingLibrary = useCallback(
    (tab: TrainingLibraryTab) => {
      audioEngine.playUiClick();
      setTrainingLibraryTab(tab);
      puzzle.setPuzzleLibraryOpen(true);
    },
    [puzzle.setPuzzleLibraryOpen],
  );

  const effectiveThreatRadar = !tower.trialSealsRadarAndEval && profile.preferences.threatRadar;
  const effectiveShowEvalBar = !tower.trialSealsRadarAndEval && profile.preferences.showEvalBar;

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

  // Compute displayed FEN (either live match or Post-Game Review scrubber position)
  const displayedFen = useMemo(() => {
    if (reviewSummary) {
      if (replayPly === 0) return new Chess().fen();
      const target = reviewSummary.moves[replayPly - 1];
      return target ? target.fenAfter : fen;
    }
    return fen;
  }, [reviewSummary, replayPly, fen]);

  // Tactical Threat Radar, Floor 5 Fog of War visibility, & live captured material derived purely from displayed FEN
  const threats = useMemo(() => computeThreatRadar(displayedFen), [displayedFen]);
  const material = useMemo(() => computeMaterialState(displayedFen), [displayedFen]);
  const fogState = useMemo(() => {
    if (!tower.trialEnablesFogOfWar || screen !== 'playing' || reviewSummary) return null;
    return computeFogOfWarVisibility(displayedFen, playerColor);
  }, [tower.trialEnablesFogOfWar, screen, reviewSummary, displayedFen, playerColor]);

  // Legal targets for currently selected square
  const { legalTargetSquares, captureTargetSquares } = useMemo(() => {
    const canInteractPlaying = screen === 'playing' && !reviewSummary && !isBotThinking;
    const canInteractPuzzle =
      screen === 'puzzle' && !puzzle.isPuzzleReplying && puzzle.puzzleFeedback !== 'solved';
    const canInteractDojo =
      screen === 'dojo' && !dojo.isDojoThinking && dojo.dojoStatus === 'playing';
    if (!selectedSquare || (!canInteractPlaying && !canInteractPuzzle && !canInteractDojo)) {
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
  ]);

  const latestMove = useMemo(() => {
    if (reviewSummary) {
      return replayPly > 0 ? reviewSummary.moves[replayPly - 1] ?? null : null;
    }
    return moves.length > 0 ? moves[moves.length - 1] : null;
  }, [reviewSummary, replayPly, moves]);

  // Best Move / Puzzle Hint Stage-2 translucent green arrow (from -> to)
  const bestMoveArrow = useMemo(() => {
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

    if (!showBestMoveArrow || !latestMove?.bestMoveUci || latestMove.bestMoveUci.length < 4) {
      return null;
    }
    return {
      from: latestMove.bestMoveUci.slice(0, 2) as Square,
      to: latestMove.bestMoveUci.slice(2, 4) as Square,
    };
  }, [
    screen,
    puzzle.puzzleHintLevel,
    puzzle.activePuzzle,
    puzzle.puzzleFeedback,
    puzzle.isPuzzleReplying,
    puzzle.puzzleStepIndex,
    showBestMoveArrow,
    latestMove,
  ]);

  // Displayed LastMoveVisual (supports review scrubber too)
  const displayedLastMove = useMemo<LastMoveVisual | null>(() => {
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
  }, [reviewSummary, latestMove, replayPly, lastMoveVisual]);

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

  // Finish match, compute Elo + unlocked badges + Tower progression + Head-to-Head Rivalry stats
  const finalizeGame = useCallback(
    async (
      finalMoves: EvaluatedMove[],
      forcedReason?: string,
      forcedResult?: 'win' | 'loss' | 'draw',
    ) => {
      const chess = chessRef.current;
      const isVsBot = mode === 'bot' || mode === 'tower';
      const isRivalryMode = mode === 'whatsapp_rivalry' || mode === 'pass_and_play';
      let result: 'win' | 'loss' | 'draw' = forcedResult ?? 'draw';
      let reason = forcedReason ?? 'Draw';

      if (!forcedResult) {
        if (chess.isCheckmate()) {
          const winner: Color = chess.turn() === 'w' ? 'b' : 'w';
          if (isVsBot || mode === 'whatsapp_rivalry') {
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
      const activeRivalName =
        mode === 'whatsapp_rivalry'
          ? playerColor === 'w'
            ? rivalry.rivalryBlackName
            : rivalry.rivalryWhiteName
          : mode === 'pass_and_play'
            ? rivalry.rivalryBlackName
            : undefined;

      if (isVsBot) {
        const calc = calculateNewElo(profile.elo, activeBot.elo, result);
        eloAfter = calc.newElo;
        eloDelta = calc.delta;

        let nextBadges =
          result === 'win' && !profile.unlockedBadges.includes(activeBot.id)
            ? [...profile.unlockedBadges, activeBot.id]
            : profile.unlockedBadges;

        let nextTowerProgress = profile.towerProgress;
        let nextProfileBorder: ProfileBorderId = profile.profileBorder;
        let nextUnlockedProfileBorders: ProfileBorderId[] = profile.unlockedProfileBorders;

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
          gamesPlayed: profile.gamesPlayed + 1,
          wins: profile.wins + (result === 'win' ? 1 : 0),
          draws: profile.draws + (result === 'draw' ? 1 : 0),
          losses: profile.losses + (result === 'loss' ? 1 : 0),
        };
        setProfile(updatedProfile);
        await saveProfile(updatedProfile);
      } else if (isRivalryMode && activeRivalName && finalMoves.length > 0) {
        const localColor: Color = mode === 'whatsapp_rivalry' ? playerColor : 'w';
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
              ? activeBot.title
              : mode === 'whatsapp_rivalry'
                ? `${activeRivalName || 'Friend'} (WhatsApp)`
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
      };

      const updatedHistory = await saveMatchSummary(summary);
      setMatchHistory(updatedHistory);
      await clearActiveGame();
      setSavedGame(null);

      setReviewSummary(summary);
      setReplayPly(finalMoves.length);
      setScreen('gameover');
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
        const res = await engineClient.getBotMove(fenBefore, effBotId);
        if (gameSessionIdRef.current !== sessionId) return;
        if (!res.uci) {
          setIsBotThinking(false);
          return;
        }

        // Give the bot a natural minimum visual cadence (380ms) so moves feel readable
        const elapsed = performance.now() - thinkStart;
        if (elapsed < 380) {
          await new Promise((r) => setTimeout(r, 380 - elapsed));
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
          accuracy: res.isBook ? 100 : 94,
          bestMoveUci: res.uci,
          bestMoveSan: executed.san,
          explanation: res.isBook
            ? `${effBot.title} follows opening theory (${detectedOpening || 'Classical line'}).`
            : `${effBot.title} plays ${executed.san}.`,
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
        setLastMoveVisual(
          buildLastMoveVisual(
            chess,
            executed,
            ++moveNonceRef.current,
            res.isBook ? 'book' : undefined,
          ),
        );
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
      },
    ) => {
      const chess = chessRef.current;
      const fenBefore = chess.fen();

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
      detectAndTriggerMotif(fenBefore, moveUci, fenAfter, sessionId);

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
          openingName: evalRes.openingName || detectedOpening,
        };

        if (evalRes.openingName) setOpeningName(evalRes.openingName);
        setEvalCp(evalRes.evalAfterCp);
        setMateIn(evalRes.mateIn);

        evaluatedList = [...provisionalList.slice(0, -1), enriched];
        setMoves(evaluatedList);

        // Trigger special badge popup & signature sound for Brilliant (!!) or Blunder (??)
        if (evalRes.classification === 'brilliant') {
          audioEngine.playBrilliant();
        } else if (evalRes.classification === 'blunder') {
          audioEngine.playBlunder();
        }

        setLastMoveVisual(
          buildLastMoveVisual(chess, executed, ++moveNonceRef.current, evalRes.classification),
        );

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
      };
      saveActiveGame(savePayload).catch(() => {});
      setSavedGame(savePayload);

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
      detectAndTriggerMotif,
      finalizeGame,
      triggerBotTurn,
    ],
  );
  executePlayerMoveRef.current = executePlayerMove;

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

      if (mode === 'whatsapp_rivalry' && chess.turn() !== playerColor) {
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
  });

  // Open Wizard's DNA Player Profile Drawer
  const handleOpenDnaDrawer = useCallback(() => {
    audioEngine.playUiClick();
    setDnaDrawerOpen(true);
  }, []);

  const handleReturnToTitle = useCallback(
    (playClick = false) => {
      if (playClick) audioEngine.playUiClick();
      gameSessionIdRef.current++;
      clearCompetitiveTurnState();
      setIsBotThinking(false);
      setReviewSummary(null);
      setScreen('title');
    },
    [clearCompetitiveTurnState],
  );

  const handleResignAndReview = useCallback(() => {
    const isVsBot = mode === 'bot' || mode === 'tower';
    const reason =
      mode === 'tower'
        ? `Resigned Floor ${tower.towerFloor}`
        : mode === 'bot'
          ? 'Resigned Match'
          : 'Match Ended for Review';
    const res = isVsBot ? 'loss' : 'draw';
    finalizeGame(moves, reason, res);
  }, [finalizeGame, mode, moves, tower.towerFloor]);

  // Keyboard shortcuts: Enter/Space on Title starts game; Escape toggles Menu or Puzzle Library
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        const tag = document.activeElement?.tagName;
        if (tag !== 'BUTTON' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
          e.preventDefault();
          launchers.handleStartNewMatch();
        }
      } else if (screen === 'playing' && e.key === 'Escape') {
        if (queuedPremoveRef.current || premoveOriginRef.current) {
          clearPremoveState();
        } else {
          setMenuOpen((prev) => !prev);
        }
      } else if ((screen === 'puzzle' || screen === 'dojo') && e.key === 'Escape') {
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
  }, [screen, launchers.handleStartNewMatch, puzzle.puzzleLibraryOpen, puzzle.setPuzzleLibraryOpen]);

  // Build paired move rows for desktop Move Sheet
  const moveRows = useMemo(() => {
    const src = reviewSummary ? reviewSummary.moves : moves;
    const rows: { num: number; white?: EvaluatedMove; black?: EvaluatedMove }[] = [];
    for (let i = 0; i < src.length; i += 2) {
      rows.push({
        num: i / 2 + 1,
        white: src[i],
        black: src[i + 1],
      });
    }
    return rows;
  }, [moves, reviewSummary]);

  const canUndo =
    !reviewSummary &&
    !tower.trialDisablesRewind &&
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
        <div className="relative flex-1 min-w-0 min-h-0 flex flex-col">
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
              muted={profile.preferences.muted}
              onToggleCoachOverlay={dojo.toggleCoachOverlay}
              onToggleMute={() => updatePrefs({ muted: !profile.preferences.muted })}
              onBackToTitle={() => handleReturnToTitle(true)}
            />
          ) : (
            screen !== 'title' && (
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
                  mode={mode}
                  bot={activeBot}
                  towerFloor={mode === 'tower' ? tower.towerFloor : undefined}
                  whiteName={
                    mode === 'whatsapp_rivalry' || mode === 'pass_and_play'
                      ? rivalry.rivalryWhiteName
                      : undefined
                  }
                  blackName={
                    mode === 'whatsapp_rivalry' || mode === 'pass_and_play'
                      ? rivalry.rivalryBlackName
                      : undefined
                  }
                  orientation={orientation}
                  currentTurn={currentTurn}
                  isBotThinking={isBotThinking}
                  material={material}
                  muted={profile.preferences.muted}
                  canReview={!reviewSummary && moves.length > 0}
                  onToggleMute={() => updatePrefs({ muted: !profile.preferences.muted })}
                  onFinishAndReview={() =>
                    finalizeGame(
                      moves,
                      mode === 'tower' ? 'Tower Attempt Concluded' : 'Match Concluded for Review',
                      mode === 'tower' ? 'loss' : 'draw',
                    )
                  }
                />

                {/* Compact Single-Line Translucent Coach Pill -> Swipeable Coach Bottom Sheet */}
                <CoachPill
                  latestMove={latestMove}
                  openingName={openingName}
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
              </header>
            )
          )}

          {/* Board Stage (edge-to-edge full bleed on Title Screen, clean framed stage in Match/Puzzle) */}
          <div
            className={`relative flex-1 min-h-0 flex items-stretch ${
              screen === 'title' ? 'p-0' : 'gap-1.5 sm:gap-2 px-1.5 sm:px-3 py-1'
            }`}
          >
            {screen !== 'title' && screen !== 'puzzle' && screen !== 'dojo' && (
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
                screen === 'title' ? '' : 'rounded-2xl'
              }`}
            >
              {profile.preferences.viewMode === '3d' || screen === 'title' ? (
                <ChessScene3D
                  fen={displayedFen}
                  orientation={orientation}
                  themeId={profile.preferences.theme}
                  pieceFinish={profile.preferences.pieceFinish}
                  fogOfWarEnabled={Boolean(fogState)}
                  fogViewerColor={playerColor}
                  visibleSquares={fogState?.visibleSquares ?? null}
                  selectedSquare={selectedSquare}
                  legalTargetSquares={legalTargetSquares}
                  captureTargetSquares={captureTargetSquares}
                  lastMove={displayedLastMove}
                  threatRadarEnabled={effectiveThreatRadar}
                  threats={threats}
                  bestMoveArrow={bestMoveArrow}
                  premoveOrigin={screen === 'playing' && !reviewSummary ? premoveOrigin : null}
                  queuedPremove={screen === 'playing' && !reviewSummary ? queuedPremove : null}
                  touchMoveLockedSquare={
                    screen === 'playing' && !reviewSummary ? touchMoveLockedSquare : null
                  }
                  dojoGuide={screen === 'dojo' && dojo.coachOverlayEnabled ? dojo.dojoGuide : null}
                  tacticalMotif={screen !== 'title' && !reviewSummary ? activeTacticalMotif : null}
                  isTitleMode={screen === 'title'}
                  resetCameraNonce={resetCameraNonce}
                  onSquareClick={handleSquareClick}
                />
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
                  threatRadarEnabled={effectiveThreatRadar}
                  threats={threats}
                  bestMoveArrow={bestMoveArrow}
                  premoveOrigin={screen === 'playing' && !reviewSummary ? premoveOrigin : null}
                  queuedPremove={screen === 'playing' && !reviewSummary ? queuedPremove : null}
                  touchMoveLockedSquare={
                    screen === 'playing' && !reviewSummary ? touchMoveLockedSquare : null
                  }
                  dojoGuide={screen === 'dojo' && dojo.coachOverlayEnabled ? dojo.dojoGuide : null}
                  tacticalMotif={!reviewSummary ? activeTacticalMotif : null}
                  onSquareClick={handleSquareClick}
                />
              )}

              {/* Subtle Competitive Micro-Status Indicator (Premove Queued / Touch-Move Locked) */}
              {screen === 'playing' && !reviewSummary && (queuedPremove || touchMoveLockedSquare) && (
                <div
                  data-testid={queuedPremove ? 'premove-queued-pill' : 'touch-move-lock-pill'}
                  aria-live="polite"
                  className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20"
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
              {screen !== 'title' && (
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
              {screen !== 'title' && !reviewSummary && activeTacticalMotif && (
                <div
                  data-testid="tactical-motif-banner"
                  data-motif-type={activeTacticalMotif.type}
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
                      activeTacticalMotif.type === 'royal_fork' || activeTacticalMotif.type === 'fork'
                        ? 'border-[#5CF6EE]/65 shadow-[0_0_22px_rgba(92,246,238,0.28)]'
                        : activeTacticalMotif.type === 'absolute_pin' ||
                            activeTacticalMotif.type === 'skewer'
                          ? 'border-[#E8455A]/70 shadow-[0_0_22px_rgba(232,69,90,0.3)]'
                          : 'border-[#FFD966]/70 shadow-[0_0_22px_rgba(255,217,102,0.32)]'
                    }`}
                  >
                    {activeTacticalMotif.type === 'royal_fork' || activeTacticalMotif.type === 'fork' ? (
                      <Zap className="w-3.5 h-3.5 text-[#5CF6EE] shrink-0" />
                    ) : activeTacticalMotif.type === 'absolute_pin' ||
                      activeTacticalMotif.type === 'skewer' ? (
                      <Crosshair className="w-3.5 h-3.5 text-[#FF5A6E] shrink-0" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 text-[#FFD966] shrink-0" />
                    )}
                    <span
                      className={`font-display text-[11px] font-semibold tracking-[0.24em] whitespace-nowrap ${
                        activeTacticalMotif.type === 'royal_fork' || activeTacticalMotif.type === 'fork'
                          ? 'text-[#E8FEFC]'
                          : activeTacticalMotif.type === 'absolute_pin' ||
                              activeTacticalMotif.type === 'skewer'
                            ? 'text-[#FFD4DA]'
                            : 'text-[#FFF2BE]'
                      }`}
                    >
                      {activeTacticalMotif.label}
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
          ) : (
            screen !== 'title' && (
              <footer className="relative z-20 shrink-0 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1">
                <BottomDock
                  viewMode={profile.preferences.viewMode}
                  threatRadar={effectiveThreatRadar}
                  canUndo={canUndo}
                  rewindSealed={tower.trialDisablesRewind}
                  radarSealed={tower.trialSealsRadarAndEval}
                  onUndo={launchers.handleUndo}
                  onToggleRadar={() => {
                    if (tower.trialSealsRadarAndEval) return;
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
        {screen === 'puzzle' && puzzle.activePuzzle && (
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

        {/* Desktop-only Compact Notation Sheet (lg: only — never clutters mobile!) */}
        {screen === 'playing' && !reviewSummary && (
          <MatchChronicleSidebar
            openingName={openingName}
            elo={profile.elo}
            moveRows={moveRows}
            trialSealsRadarAndEval={tower.trialSealsRadarAndEval}
            effectiveThreatRadar={effectiveThreatRadar}
            threats={threats}
          />
        )}
      </div>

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
        pendingPromotion={pendingPromotion}
        menuOpen={menuOpen}
        dnaDrawerOpen={dnaDrawerOpen}
        reviewSummary={reviewSummary}
        replayPly={replayPly}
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
        onStartNewMatch={launchers.handleStartNewMatch}
        onStartTowerFloor={tower.handleStartTowerFloor}
        onStartWhatsAppRivalry={rivalry.handleStartWhatsAppRivalry}
        onResumeSavedMatch={launchers.handleResumeSavedMatch}
        onSwitchGameMode={launchers.handleSwitchGameMode}
        onLaunchPuzzle={puzzle.launchPuzzle}
        onLaunchDojoDrill={dojo.launchDojoDrill}
        onOpenEndgameDojo={() => openTrainingLibrary('dojo')}
        onRetryDojoDrill={dojo.resetDojoDrill}
        onExecutePuzzleAttempt={puzzle.executePuzzleAttempt}
        onExecuteDojoPlayerMove={dojo.executeDojoPlayerMove}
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
        onSetReplayPly={setReplayPly}
        onCloseReview={() => {
          setReviewSummary(null);
          setScreen('title');
        }}
      />
    </div>
  );
}
