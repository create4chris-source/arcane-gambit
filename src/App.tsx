import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Color, type Move, type PieceSymbol, type Square } from 'chess.js';
import { Flag, Volume2, VolumeX } from 'lucide-react';
import { getBotById } from './chess/bots';
import { engineClient } from './chess/engineClient';
import { identifyOpening } from './chess/openings';
import { computeThreatRadar } from './chess/radar';
import { calculateNewElo, computeReviewAnalytics } from './chess/review';
import {
  CLASSIFICATION_META,
  type EvaluatedMove,
  type GameMode,
  type MatchSummary,
  type PlayerProfile,
  type SavedGameState,
  type ThemeId,
} from './chess/types';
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
import { BottomDock } from './components/BottomDock';
import { ChessBoard2D } from './components/ChessBoard2D';
import { ChessScene3D, type LastMoveVisual } from './components/ChessScene3D';
import { CoachPill } from './components/CoachPill';
import { EvalBar } from './components/EvalBar';
import { MenuDrawer } from './components/MenuDrawer';
import { PostGameReview } from './components/PostGameReview';
import { PromotionModal } from './components/PromotionModal';
import { TitleScreen } from './components/TitleScreen';
import { WizardAvatar } from './components/WizardAvatar';

type ScreenState = 'title' | 'playing' | 'gameover';

export default function App() {
  // Core chess instance managed via ref + synced fen string for React renders
  const chessRef = useRef<Chess>(new Chess());
  const gameSessionIdRef = useRef<number>(1);
  const moveNonceRef = useRef<number>(1);

  const [screen, setScreen] = useState<ScreenState>(() => {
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
  const [pendingPromotion, setPendingPromotion] = useState<{ from: Square; to: Square } | null>(null);

  // Async Engine States
  const [isBotThinking, setIsBotThinking] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);

  // HUD / Controls States
  const [coachExpanded, setCoachExpanded] = useState(false);
  const [showBestMoveArrow, setShowBestMoveArrow] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [resetCameraNonce, setResetCameraNonce] = useState(0);

  // Post-Game Review & Replay Scrubber
  const [reviewSummary, setReviewSummary] = useState<MatchSummary | null>(null);
  const [replayPly, setReplayPly] = useState<number>(0);

  const activeBot = useMemo(() => getBotById(botId), [botId]);

  // Mirror screen state to document.body.dataset.state for clean state-machine observability
  useEffect(() => {
    document.body.dataset.state = menuOpen && screen === 'playing' ? 'paused' : screen;
  }, [screen, menuOpen]);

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
      audioEngine.setMuted(loadedProfile.preferences.muted);
      setMatchHistory(loadedHistory);

      if (loadedSaved && loadedSaved.moves.length > 0) {
        setSavedGame(loadedSaved);
        // Auto-resume if user opened directly with ?autostart=1 or has unfinished game on reload
        const params = new URLSearchParams(window.location.search);
        if (params.get('autostart') === '1') {
          // Keep fresh board for ?autostart=1 deterministic tests
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Helper to update preferences and persist immediately
  const updatePrefs = useCallback(
    (patch: Partial<PlayerProfile['preferences']>) => {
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
    },
    [],
  );

  // Compute displayed FEN (either live match or Post-Game Review scrubber position)
  const displayedFen = useMemo(() => {
    if (reviewSummary) {
      if (replayPly === 0) return new Chess().fen();
      const target = reviewSummary.moves[replayPly - 1];
      return target ? target.fenAfter : fen;
    }
    return fen;
  }, [reviewSummary, replayPly, fen]);

  // Tactical Threat Radar derived purely from displayed FEN
  const threats = useMemo(() => computeThreatRadar(displayedFen), [displayedFen]);

  // Legal targets for currently selected square
  const { legalTargetSquares, captureTargetSquares } = useMemo(() => {
    if (!selectedSquare || reviewSummary || screen !== 'playing' || isBotThinking) {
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
  }, [selectedSquare, fen, reviewSummary, screen, isBotThinking]);

  const latestMove = useMemo(() => {
    if (reviewSummary) {
      return replayPly > 0 ? reviewSummary.moves[replayPly - 1] ?? null : null;
    }
    return moves.length > 0 ? moves[moves.length - 1] : null;
  }, [reviewSummary, replayPly, moves]);

  // Best Move translucent green arrow (from -> to)
  const bestMoveArrow = useMemo(() => {
    if (!showBestMoveArrow || !latestMove?.bestMoveUci || latestMove.bestMoveUci.length < 4) {
      return null;
    }
    return {
      from: latestMove.bestMoveUci.slice(0, 2) as Square,
      to: latestMove.bestMoveUci.slice(2, 4) as Square,
    };
  }, [showBestMoveArrow, latestMove]);

  // Displayed LastMoveVisual (supports review scrubber too)
  const displayedLastMove = useMemo<LastMoveVisual | null>(() => {
    if (reviewSummary) {
      if (!latestMove) return null;
      return {
        from: latestMove.from,
        to: latestMove.to,
        piece: latestMove.piece,
        captured: Boolean(latestMove.captured),
        isCheck: latestMove.isCheck,
        isCheckmate: latestMove.isCheckmate,
        classification: latestMove.classification,
        nonce: replayPly,
      };
    }
    return lastMoveVisual;
  }, [reviewSummary, latestMove, replayPly, lastMoveVisual]);

  // Finish match, compute Elo + unlocked badges + save to Chronicle
  const finalizeGame = useCallback(
    async (
      finalMoves: EvaluatedMove[],
      forcedReason?: string,
      forcedResult?: 'win' | 'loss' | 'draw',
    ) => {
      const chess = chessRef.current;
      let result: 'win' | 'loss' | 'draw' = forcedResult ?? 'draw';
      let reason = forcedReason ?? 'Draw';

      if (!forcedResult) {
        if (chess.isCheckmate()) {
          const winner: Color = chess.turn() === 'w' ? 'b' : 'w';
          if (mode === 'bot') {
            result = winner === playerColor ? 'win' : 'loss';
          } else {
            result = winner === 'w' ? 'win' : 'loss';
          }
          reason = `Checkmate · ${winner === 'w' ? 'White' : 'Black'} wins`;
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
      let eloBefore = profile.elo;
      let eloAfter = profile.elo;
      let eloDelta = 0;

      if (mode === 'bot') {
        const calc = calculateNewElo(profile.elo, activeBot.elo, result);
        eloAfter = calc.newElo;
        eloDelta = calc.delta;

        const nextBadges =
          result === 'win' && !profile.unlockedBadges.includes(activeBot.id)
            ? [...profile.unlockedBadges, activeBot.id]
            : profile.unlockedBadges;

        const updatedProfile: PlayerProfile = {
          ...profile,
          elo: eloAfter,
          eloHistory: [
            ...profile.eloHistory.slice(-29),
            { dateIso: new Date().toISOString(), elo: eloAfter },
          ],
          unlockedBadges: nextBadges,
          gamesPlayed: profile.gamesPlayed + 1,
          wins: profile.wins + (result === 'win' ? 1 : 0),
          draws: profile.draws + (result === 'draw' ? 1 : 0),
          losses: profile.losses + (result === 'loss' ? 1 : 0),
        };
        setProfile(updatedProfile);
        await saveProfile(updatedProfile);
      }

      const summary: MatchSummary = {
        id: `match_${Date.now()}`,
        dateIso: new Date().toISOString(),
        mode,
        botId: mode === 'bot' ? activeBot.id : null,
        botName:
          mode === 'bot'
            ? activeBot.title
            : mode === 'pass_and_play'
              ? 'Pass & Play'
              : 'Analysis Board',
        botElo: mode === 'bot' ? activeBot.elo : profile.elo,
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
      };

      const updatedHistory = await saveMatchSummary(summary);
      setMatchHistory(updatedHistory);
      await clearActiveGame();
      setSavedGame(null);

      setReviewSummary(summary);
      setReplayPly(finalMoves.length);
      setScreen('gameover');
    },
    [mode, playerColor, profile, activeBot, openingName],
  );

  // Trigger Bot Move inside Web Worker
  const triggerBotTurn = useCallback(
    async (sessionId: number, currentMoves: EvaluatedMove[]) => {
      const chess = chessRef.current;
      if (chess.isGameOver()) return;
      if (mode !== 'bot' || chess.turn() === playerColor) return;

      setIsBotThinking(true);
      const thinkStart = performance.now();

      try {
        const fenBefore = chess.fen();
        const res = await engineClient.getBotMove(fenBefore, botId);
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
        const detectedOpening = res.openingName || identifyOpening(fenAfter, uciList) || openingName;
        if (detectedOpening) setOpeningName(detectedOpening);

        // Play procedural audio for bot move
        if (chess.isCheckmate()) audioEngine.playCheckmate();
        else if (chess.isCheck()) audioEngine.playCheck();
        else if (executed.flags.includes('k') || executed.flags.includes('q')) audioEngine.playCastle();
        else if (executed.captured) audioEngine.playCapture();
        else audioEngine.playSlide();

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
            ? `${activeBot.title} follows opening theory (${detectedOpening || 'Classical line'}).`
            : `${activeBot.title} plays ${executed.san}.`,
          openingName: detectedOpening,
          isCheck: chess.isCheck(),
          isCheckmate: chess.isCheckmate(),
          isCastle: executed.flags.includes('k') || executed.flags.includes('q'),
        };

        const nextMoves = [...currentMoves, botEvalMove];
        setMoves(nextMoves);
        setFen(fenAfter);
        setEvalCp(res.evalCp);
        setMateIn(res.mateIn);
        setLastMoveVisual({
          from: executed.from,
          to: executed.to,
          piece: executed.piece,
          captured: Boolean(executed.captured),
          isCheck: chess.isCheck(),
          isCheckmate: chess.isCheckmate(),
          classification: res.isBook ? 'book' : undefined,
          nonce: ++moveNonceRef.current,
        });
        setIsBotThinking(false);

        // Save unfinished game offline
        const savePayload: SavedGameState = {
          fen: fenAfter,
          pgn: chess.pgn(),
          mode,
          botId,
          playerColor,
          trainingMode: profile.preferences.trainingMode,
          moves: nextMoves,
          openingName: detectedOpening,
          evalCp: res.evalCp,
          mateIn: res.mateIn,
          updatedAt: Date.now(),
        };
        saveActiveGame(savePayload).catch(() => {});
        setSavedGame(savePayload);

        if (chess.isGameOver()) {
          setTimeout(() => finalizeGame(nextMoves), 550);
        }
      } catch {
        setIsBotThinking(false);
      }
    },
    [mode, playerColor, botId, openingName, evalCp, activeBot, profile.preferences.trainingMode, finalizeGame],
  );

  // Execute a player move + trigger asynchronous Web Worker Move Classification + Bot Reply
  const executePlayerMove = useCallback(
    async (from: Square, to: Square, promotion?: PieceSymbol) => {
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
      const fenAfter = chess.fen();
      const moveUci = executed.from + executed.to + (executed.promotion ?? '');
      const ply = moves.length + 1;

      setSelectedSquare(null);
      setPendingPromotion(null);
      setShowBestMoveArrow(false);

      // Immediate tactile procedural audio
      if (chess.isCheckmate()) audioEngine.playCheckmate();
      else if (chess.isCheck()) audioEngine.playCheck();
      else if (executed.flags.includes('k') || executed.flags.includes('q')) audioEngine.playCastle();
      else if (executed.captured) audioEngine.playCapture();
      else audioEngine.playSlide();

      const uciHistory = [...moves.map((m) => m.uci), moveUci];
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
        isCheckmate: chess.isCheckmate(),
        isCastle: executed.flags.includes('k') || executed.flags.includes('q'),
      };

      const provisionalList = [...moves, provisionalMove];
      setMoves(provisionalList);
      setFen(fenAfter);
      setLastMoveVisual({
        from: executed.from,
        to: executed.to,
        piece: executed.piece,
        captured: Boolean(executed.captured),
        isCheck: chess.isCheck(),
        isCheckmate: chess.isCheckmate(),
        nonce: ++moveNonceRef.current,
      });

      // Auto-flip in Pass & Play mode
      if (mode === 'pass_and_play' && profile.preferences.autoFlipPassAndPlay && !chess.isGameOver()) {
        setOrientation(chess.turn());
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

        setLastMoveVisual({
          from: executed.from,
          to: executed.to,
          piece: executed.piece,
          captured: Boolean(executed.captured),
          isCheck: chess.isCheck(),
          isCheckmate: chess.isCheckmate(),
          classification: evalRes.classification,
          nonce: ++moveNonceRef.current,
        });
      } catch {
        // Keep provisional move if worker errored
      } finally {
        if (gameSessionIdRef.current === sessionId) {
          setIsEvaluating(false);
        }
      }

      if (gameSessionIdRef.current !== sessionId) return;

      // Persist active match offline
      const savePayload: SavedGameState = {
        fen: fenAfter,
        pgn: chess.pgn(),
        mode,
        botId,
        playerColor,
        trainingMode: profile.preferences.trainingMode,
        moves: evaluatedList,
        openingName: detectedOpening,
        evalCp: evaluatedList[evaluatedList.length - 1]?.evalAfterCp ?? evalCp,
        mateIn: evaluatedList[evaluatedList.length - 1]?.mateIn ?? mateIn,
        updatedAt: Date.now(),
      };
      saveActiveGame(savePayload).catch(() => {});
      setSavedGame(savePayload);

      // Check game end
      if (chess.isGameOver()) {
        setTimeout(() => finalizeGame(evaluatedList), 550);
        return;
      }

      // If vs Bot and it is now Bot's turn, request Bot move
      if (mode === 'bot' && chess.turn() !== playerColor) {
        triggerBotTurn(sessionId, evaluatedList);
      }
    },
    [
      moves,
      openingName,
      evalCp,
      mateIn,
      mode,
      botId,
      playerColor,
      profile.preferences.autoFlipPassAndPlay,
      profile.preferences.trainingMode,
      finalizeGame,
      triggerBotTurn,
    ],
  );

  // Handle square tap/click on either 3D or 2D board
  const handleSquareClick = useCallback(
    (sq: Square) => {
      if (screen !== 'playing' || reviewSummary || isBotThinking) return;
      const chess = chessRef.current;
      if (chess.isGameOver()) return;
      if (mode === 'bot' && chess.turn() !== playerColor) return;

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
    [screen, reviewSummary, isBotThinking, mode, playerColor, selectedSquare, legalTargetSquares, executePlayerMove],
  );

  // Start a fresh match
  const handleStartNewMatch = useCallback(() => {
    audioEngine.playUiClick();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    gameSessionIdRef.current++;
    const fresh = new Chess();
    chessRef.current = fresh;
    setFen(fresh.fen());
    setMoves([]);
    setOpeningName('');
    setEvalCp(15);
    setMateIn(null);
    setSelectedSquare(null);
    setLastMoveVisual(null);
    setPendingPromotion(null);
    setIsBotThinking(false);
    setIsEvaluating(false);
    setCoachExpanded(false);
    setShowBestMoveArrow(false);
    setReviewSummary(null);
    setOrientation(mode === 'bot' ? playerColor : 'w');
    setScreen('playing');
    clearActiveGame().catch(() => {});
    setSavedGame(null);

    // If playing vs Bot as Black, Bot makes the opening move immediately
    if (mode === 'bot' && playerColor === 'b') {
      const sid = gameSessionIdRef.current;
      setTimeout(() => triggerBotTurn(sid, []), 320);
    }
  }, [mode, playerColor, triggerBotTurn]);

  // Resume saved unfinished match from IndexedDB/localStorage
  const handleResumeSavedMatch = useCallback(() => {
    if (!savedGame) return;
    audioEngine.playUiClick();
    gameSessionIdRef.current++;
    const restored = new Chess();
    if (savedGame.pgn) {
      try {
        restored.loadPgn(savedGame.pgn);
      } catch {
        restored.load(savedGame.fen);
      }
    } else {
      restored.load(savedGame.fen);
    }
    chessRef.current = restored;
    setMode(savedGame.mode);
    setBotId(savedGame.botId);
    setPlayerColor(savedGame.playerColor);
    setOrientation(savedGame.mode === 'bot' ? savedGame.playerColor : restored.turn());
    setFen(restored.fen());
    setMoves(savedGame.moves);
    setOpeningName(savedGame.openingName);
    setEvalCp(savedGame.evalCp);
    setMateIn(savedGame.mateIn);
    const last = savedGame.moves[savedGame.moves.length - 1];
    setLastMoveVisual(
      last
        ? {
            from: last.from,
            to: last.to,
            piece: last.piece,
            classification: last.classification,
            nonce: ++moveNonceRef.current,
          }
        : null,
    );
    setReviewSummary(null);
    setScreen('playing');

    if (savedGame.mode === 'bot' && restored.turn() !== savedGame.playerColor && !restored.isGameOver()) {
      const sid = gameSessionIdRef.current;
      setTimeout(() => triggerBotTurn(sid, savedGame.moves), 320);
    }
  }, [savedGame, triggerBotTurn]);

  // Undo / Time-Turner Rewind
  const handleUndo = useCallback(() => {
    if (moves.length === 0 || reviewSummary) return;
    audioEngine.playUiClick();
    gameSessionIdRef.current++; // cancel any in-flight bot calculation
    setIsBotThinking(false);
    setIsEvaluating(false);
    setSelectedSquare(null);
    setShowBestMoveArrow(false);

    const chess = chessRef.current;
    // In vs Bot mode, rewind back to player's turn (usually 2 plies if bot already replied, or 1 ply if bot hasn't moved yet)
    let pliesToUndo = 1;
    if (mode === 'bot' && chess.turn() === playerColor && moves.length >= 2) {
      pliesToUndo = 2;
    }

    const remaining = moves.slice(0, Math.max(0, moves.length - pliesToUndo));
    const rebuilt = new Chess();
    for (const m of remaining) {
      try {
        rebuilt.move({ from: m.from, to: m.to, promotion: m.promotion });
      } catch {
        break;
      }
    }
    chessRef.current = rebuilt;
    setMoves(remaining);
    setFen(rebuilt.fen());
    const last = remaining[remaining.length - 1];
    setEvalCp(last ? last.evalAfterCp : 15);
    setMateIn(last ? last.mateIn ?? null : null);
    setOpeningName(last?.openingName ?? '');
    setLastMoveVisual(
      last
        ? {
            from: last.from,
            to: last.to,
            piece: last.piece,
            classification: last.classification,
            nonce: ++moveNonceRef.current,
          }
        : null,
    );

    if (remaining.length === 0) {
      clearActiveGame().catch(() => {});
      setSavedGame(null);
    } else {
      const payload: SavedGameState = {
        fen: rebuilt.fen(),
        pgn: rebuilt.pgn(),
        mode,
        botId,
        playerColor,
        trainingMode: profile.preferences.trainingMode,
        moves: remaining,
        openingName: last?.openingName ?? '',
        evalCp: last ? last.evalAfterCp : 15,
        mateIn: last ? last.mateIn ?? null : null,
        updatedAt: Date.now(),
      };
      saveActiveGame(payload).catch(() => {});
      setSavedGame(payload);
    }
  }, [moves, reviewSummary, mode, playerColor, botId, profile.preferences.trainingMode]);

  // Keyboard shortcuts: Enter/Space on Title starts game; Escape toggles Menu in Playing
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        if (document.activeElement?.tagName !== 'BUTTON') {
          e.preventDefault();
          handleStartNewMatch();
        }
      } else if (screen === 'playing' && e.key === 'Escape') {
        setMenuOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, handleStartNewMatch]);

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
    moves.length > 0 &&
    (mode !== 'bot' || profile.preferences.trainingMode);

  const canRewindBlunder =
    !reviewSummary &&
    moves.length > 0 &&
    (mode !== 'bot' || profile.preferences.trainingMode);

  const currentTurn = new Chess(displayedFen).turn();

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden bg-[#0B0D14] text-[#F3EFE6] flex flex-col">
      {/* Main Interactive Workspace */}
      <div className="relative flex-1 min-h-0 flex flex-col lg:flex-row">
        {/* Center Game Column: Top Coach Pill + Dominant Board + Bottom Dock */}
        <div className="relative flex-1 min-w-0 min-h-0 flex flex-col">
          {/* Top Compact HUD Bar (hidden on Title Screen) */}
          {screen !== 'title' && (
            <header className="relative z-20 shrink-0 px-2.5 sm:px-4 pt-2 pb-1 flex flex-col gap-1.5">
              {/* Compact Opponent + Mute Row */}
              <div className="w-full max-w-2xl mx-auto flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  {mode === 'bot' ? (
                    <>
                      <WizardAvatar botId={activeBot.id} size={28} />
                      <div className="min-w-0 leading-tight">
                        <div className="font-semibold text-[#F3EFE6] truncate">
                          {activeBot.title}
                        </div>
                        <div className="font-mono-chess text-[11px] text-[#A9B1C2]">
                          {activeBot.eloLabel} · {isBotThinking ? 'Thinking…' : currentTurn === 'w' ? 'White to move' : 'Black to move'}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="min-w-0 leading-tight">
                      <div className="font-display text-sm font-semibold text-[#D4AF37]">
                        {mode === 'pass_and_play' ? 'Pass & Play' : 'Free Analysis'}
                      </div>
                      <div className="font-mono-chess text-[11px] text-[#A9B1C2]">
                        {currentTurn === 'w' ? 'White to move' : 'Black to move'}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => updatePrefs({ muted: !profile.preferences.muted })}
                    aria-label={profile.preferences.muted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
                    className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg bg-[#141824] border border-white/10 text-[#A9B1C2] hover:text-[#F3EFE6] cursor-pointer"
                  >
                    {profile.preferences.muted ? (
                      <VolumeX className="w-4 h-4 text-[#CA3431]" />
                    ) : (
                      <Volume2 className="w-4 h-4 text-[#D4AF37]" />
                    )}
                  </button>
                  {!reviewSummary && moves.length > 0 && (
                    <button
                      type="button"
                      onClick={() => finalizeGame(moves, 'Match Concluded for Review', 'draw')}
                      aria-label="Finish and Review Match"
                      className="min-h-[36px] px-2.5 rounded-lg bg-[#141824] border border-white/10 text-[#A9B1C2] hover:text-[#E8C967] hover:border-[#D4AF37]/40 text-xs font-medium flex items-center gap-1 whitespace-nowrap cursor-pointer"
                    >
                      <Flag className="w-3.5 h-3.5" />
                      <span>Review</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Live Move Classification Coach Pill */}
              <CoachPill
                latestMove={latestMove}
                openingName={openingName}
                isEvaluating={isEvaluating}
                isBotThinking={isBotThinking}
                botName={activeBot.title}
                expanded={coachExpanded}
                onToggleExpand={() => setCoachExpanded((p) => !p)}
                showBestMoveArrow={showBestMoveArrow}
                onToggleBestMoveArrow={() => setShowBestMoveArrow((p) => !p)}
                canRewindBlunder={canRewindBlunder}
                onRewindBlunder={handleUndo}
              />
            </header>
          )}

          {/* Board Stage (dominates 65-75% of screen cleanly centered) */}
          <div className="relative flex-1 min-h-0 flex items-stretch gap-1.5 sm:gap-2 px-1.5 sm:px-3 py-1">
            {screen !== 'title' && (
              <div className="py-2 sm:py-4 flex items-stretch">
                <EvalBar
                  evalCp={latestMove ? latestMove.evalAfterCp : evalCp}
                  mateIn={latestMove ? latestMove.mateIn ?? null : mateIn}
                  orientation={orientation}
                  visible={profile.preferences.showEvalBar}
                />
              </div>
            )}

            <div className="relative flex-1 min-w-0 min-h-0 rounded-2xl overflow-hidden">
              {profile.preferences.viewMode === '3d' || screen === 'title' ? (
                <ChessScene3D
                  fen={displayedFen}
                  orientation={orientation}
                  themeId={profile.preferences.theme}
                  selectedSquare={selectedSquare}
                  legalTargetSquares={legalTargetSquares}
                  captureTargetSquares={captureTargetSquares}
                  lastMove={displayedLastMove}
                  threatRadarEnabled={profile.preferences.threatRadar}
                  threats={threats}
                  bestMoveArrow={bestMoveArrow}
                  isTitleMode={screen === 'title'}
                  resetCameraNonce={resetCameraNonce}
                  onSquareClick={handleSquareClick}
                />
              ) : (
                <ChessBoard2D
                  fen={displayedFen}
                  orientation={orientation}
                  themeId={profile.preferences.theme}
                  selectedSquare={selectedSquare}
                  legalTargetSquares={legalTargetSquares}
                  captureTargetSquares={captureTargetSquares}
                  lastMove={displayedLastMove}
                  threatRadarEnabled={profile.preferences.threatRadar}
                  threats={threats}
                  bestMoveArrow={bestMoveArrow}
                  onSquareClick={handleSquareClick}
                />
              )}
            </div>
          </div>

          {/* Sleek Mobile-First Bottom Dock (hidden on Title Screen) */}
          {screen !== 'title' && (
            <footer className="relative z-20 shrink-0 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1">
              <BottomDock
                viewMode={profile.preferences.viewMode}
                threatRadar={profile.preferences.threatRadar}
                canUndo={canUndo}
                onUndo={handleUndo}
                onToggleRadar={() => {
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
          )}
        </div>

        {/* Desktop-only Compact Notation Sheet (lg: only — never clutters mobile!) */}
        {screen === 'playing' && !reviewSummary && (
          <aside className="hidden lg:flex w-72 shrink-0 flex-col bg-[#10141F] border-l border-white/8 p-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/8">
              <div>
                <h2 className="font-display text-sm font-semibold text-[#F3EFE6]">
                  Match Chronicle
                </h2>
                <p className="text-xs text-[#A9B1C2] truncate max-w-[180px]">
                  {openingName || 'Opening Phase'}
                </p>
              </div>
              <span className="font-mono-chess text-xs text-[#D4AF37]">
                Elo {profile.elo}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto py-3 space-y-1">
              {moveRows.length === 0 ? (
                <p className="text-xs text-[#768096] py-8 text-center">
                  No moves played yet. Select a piece to begin.
                </p>
              ) : (
                moveRows.map((row) => (
                  <div
                    key={row.num}
                    className="grid grid-cols-12 items-center text-xs font-mono-chess py-1 px-2 rounded-lg hover:bg-white/4"
                  >
                    <span className="col-span-2 text-[#768096]">{row.num}.</span>
                    <span className="col-span-5 flex items-center gap-1.5 text-[#F3EFE6]">
                      {row.white && (
                        <>
                          <span>{row.white.san}</span>
                          <span
                            className="text-[10px] font-bold"
                            style={{
                              color: CLASSIFICATION_META[row.white.classification].color,
                            }}
                          >
                            {CLASSIFICATION_META[row.white.classification].symbol}
                          </span>
                        </>
                      )}
                    </span>
                    <span className="col-span-5 flex items-center gap-1.5 text-[#F3EFE6]">
                      {row.black && (
                        <>
                          <span>{row.black.san}</span>
                          <span
                            className="text-[10px] font-bold"
                            style={{
                              color: CLASSIFICATION_META[row.black.classification].color,
                            }}
                          >
                            {CLASSIFICATION_META[row.black.classification].symbol}
                          </span>
                        </>
                      )}
                    </span>
                  </div>
                ))
              )}
            </div>

            <div className="pt-3 border-t border-white/8 text-[11px] text-[#768096] flex items-center justify-between">
              <span>Threat Radar: {profile.preferences.threatRadar ? 'Active' : 'Off'}</span>
              <span>{threats.hangingSquares.length} hanging</span>
            </div>
          </aside>
        )}
      </div>

      {/* Title Screen & Bot Academy Selector Overlay */}
      {screen === 'title' && (
        <TitleScreen
          profile={profile}
          selectedMode={mode}
          onSelectMode={setMode}
          selectedBotId={botId}
          onSelectBot={setBotId}
          playerColor={playerColor}
          onSelectColor={setPlayerColor}
          trainingMode={profile.preferences.trainingMode}
          onToggleTrainingMode={(val) => updatePrefs({ trainingMode: val })}
          savedGame={savedGame}
          onStartMatch={handleStartNewMatch}
          onResumeMatch={handleResumeSavedMatch}
        />
      )}

      {/* Pawn Promotion Picker Modal */}
      {pendingPromotion && (
        <PromotionModal
          color={chessRef.current.turn()}
          onChoose={(piece) => executePlayerMove(pendingPromotion.from, pendingPromotion.to, piece)}
          onCancel={() => setPendingPromotion(null)}
        />
      )}

      {/* Menu, Themes & Chronicle Drawer */}
      <MenuDrawer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        profile={profile}
        mode={mode}
        matchHistory={matchHistory}
        onSelectTheme={(theme: ThemeId) => {
          audioEngine.playUiClick();
          updatePrefs({ theme });
        }}
        onToggleMute={() => updatePrefs({ muted: !profile.preferences.muted })}
        onToggleEvalBar={() => updatePrefs({ showEvalBar: !profile.preferences.showEvalBar })}
        onToggleAutoFlip={() =>
          updatePrefs({ autoFlipPassAndPlay: !profile.preferences.autoFlipPassAndPlay })
        }
        onToggleTrainingMode={() =>
          updatePrefs({ trainingMode: !profile.preferences.trainingMode })
        }
        onFlipBoard={() => setOrientation((o) => (o === 'w' ? 'b' : 'w'))}
        onNewMatch={handleStartNewMatch}
        onReturnToTitle={() => {
          gameSessionIdRef.current++;
          setIsBotThinking(false);
          setReviewSummary(null);
          setScreen('title');
        }}
        onResignAndReview={() => {
          const reason = mode === 'bot' ? 'Resigned Match' : 'Match Ended for Review';
          const res = mode === 'bot' ? 'loss' : 'draw';
          finalizeGame(moves, reason, res);
        }}
        onOpenHistoryReview={(summary) => {
          setReviewSummary(summary);
          setReplayPly(summary.moves.length);
          setScreen('gameover');
        }}
      />

      {/* Post-Game Review Screen & Live Board Replay Scrubber */}
      {reviewSummary && (
        <PostGameReview
          summary={reviewSummary}
          replayPly={replayPly}
          onSetReplayPly={setReplayPly}
          onPlayAgain={handleStartNewMatch}
          onCloseReview={() => {
            setReviewSummary(null);
            setScreen('title');
          }}
        />
      )}
    </div>
  );
}
