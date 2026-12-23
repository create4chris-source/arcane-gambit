import { useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type MutableRefObject, type SetStateAction } from 'react';
import { Chess, type Color, type Square } from 'chess.js';
import { engineClient } from '../chess/engineClient';
import { identifyOpening } from '../chess/openings';
import {
  buildWhatsAppTurnUrl,
  createRivalryMatchId,
  decodeWhatsAppMatchPayload,
  encodeWhatsAppMatchPayload,
  extractCompactMovetext,
  sanitizePlayerName,
  isRealName,
  namesFromLink,
  upsertRivalProfile,
} from '../chess/rivalry';
import {
  deriveCastlingRookSquares,
  deriveEnPassantCapturedSquare,
  findKingSquareOnBoard,
  getGameEndDelayMs,
  getSpecialMoveSfxKind,
} from '../chess/specialMoves';
import type {
  EvaluatedMove,
  GameMode,
  LastMoveVisual,
  MatchSummary,
  PlayerProfile,
  SavedGameState,
  WhatsAppMatchPayload,
} from '../chess/types';
import { replaceUrl } from '../services/backButton';
import { audioEngine } from '../services/audio';
import { clearActiveGame, readMatchSide, rememberMatchSide, saveProfile } from '../services/storage';
import type { AppScreenState } from './usePuzzleSession';

export interface UseWhatsAppRivalryParams {
  chessRef: MutableRefObject<Chess>;
  gameSessionIdRef: MutableRefObject<number>;
  moveNonceRef: MutableRefObject<number>;
  finalizeGameRef: MutableRefObject<
    (
      finalMoves: EvaluatedMove[],
      forcedReason?: string,
      forcedResult?: 'win' | 'loss' | 'draw',
    ) => Promise<void>
  >;
  mode: GameMode;
  playerColor: Color;
  moves: EvaluatedMove[];
  profile: PlayerProfile;
  setProfile: Dispatch<SetStateAction<PlayerProfile>>;
  setMode: Dispatch<SetStateAction<GameMode>>;
  setPlayerColor: Dispatch<SetStateAction<Color>>;
  setOrientation: Dispatch<SetStateAction<Color>>;
  setTowerClockMs: Dispatch<SetStateAction<number | null>>;
  setFen: Dispatch<SetStateAction<string>>;
  setMoves: Dispatch<SetStateAction<EvaluatedMove[]>>;
  setOpeningName: Dispatch<SetStateAction<string>>;
  setEvalCp: Dispatch<SetStateAction<number>>;
  setMateIn: Dispatch<SetStateAction<number | null>>;
  setSelectedSquare: Dispatch<SetStateAction<Square | null>>;
  setLastMoveVisual: Dispatch<SetStateAction<LastMoveVisual | null>>;
  setPendingPromotion: Dispatch<SetStateAction<{ from: Square; to: Square } | null>>;
  setIsBotThinking: Dispatch<SetStateAction<boolean>>;
  setIsEvaluating: Dispatch<SetStateAction<boolean>>;
  setCoachExpanded: Dispatch<SetStateAction<boolean>>;
  setShowBestMoveArrow: Dispatch<SetStateAction<boolean>>;
  setReviewSummary: Dispatch<SetStateAction<MatchSummary | null>>;
  setMenuOpen: Dispatch<SetStateAction<boolean>>;
  setScreen: Dispatch<SetStateAction<AppScreenState>>;
  setSavedGame: Dispatch<SetStateAction<SavedGameState | null>>;
  /** Shows the result again when this link holds a game that already ended on this phone. */
  openFinishedMatch: (payload: WhatsAppMatchPayload) => boolean;
}

export function useWhatsAppRivalry({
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
  setTowerClockMs,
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
  openFinishedMatch,
}: UseWhatsAppRivalryParams) {
  const [playerName, setPlayerName] = useState<string>('You');
  const [friendName, setFriendName] = useState<string>('');
  const [rivalryWhiteName, setRivalryWhiteName] = useState<string>('You');
  const [rivalryBlackName, setRivalryBlackName] = useState<string>('Friend');
  const [rivalryMatchId, setRivalryMatchId] = useState<string>(() => createRivalryMatchId());
  const [rivalryLastMoveTs, setRivalryLastMoveTs] = useState<number>(() => Date.now());
  const [rivalryMinPlyForUndo, setRivalryMinPlyForUndo] = useState<number>(0);
  const lastWrittenHashRef = useRef<string>('');
  const loadIncomingHashRef = useRef<(payload: WhatsAppMatchPayload) => void>(() => {});

  // Helper to update player display name and persist locally
  const handleChangePlayerName = useCallback(
    (raw: string) => {
      setPlayerName(raw);
      const clean = sanitizePlayerName(raw, 'You');
      setProfile((prev) => {
        if (prev.displayName === clean) return prev;
        const next: PlayerProfile = { ...prev, displayName: clean };
        saveProfile(next).catch(() => {});
        return next;
      });
    },
    [setProfile],
  );

  // Save a friend profile locally in IndexedDB so Head-to-Head stats appear immediately
  const handleSaveFriend = useCallback(
    (rawName: string) => {
      const clean = sanitizePlayerName(rawName, '');
      if (!clean) return;
      audioEngine.playUiClick();
      setFriendName(clean);
      setProfile((prev) => {
        const { rivals } = upsertRivalProfile(prev.rivals, clean);
        const next: PlayerProfile = { ...prev, rivals };
        saveProfile(next).catch(() => {});
        return next;
      });
    },
    [setProfile],
  );

  // Sync compact #match=... hash in browser URL cleanly (without triggering reload)
  const syncWhatsAppHash = useCallback((payload: WhatsAppMatchPayload): string => {
    const token = encodeWhatsAppMatchPayload(payload);
    const nextHash = `#match=${token}`;
    lastWrittenHashRef.current = nextHash;
    if (typeof window !== 'undefined') {
      try {
        replaceUrl(nextHash);
      } catch {
        // ignore sandbox history restrictions
      }
      return buildWhatsAppTurnUrl(window.location.href, payload);
    }
    return nextHash;
  }, []);

  // Launch a fresh serverless WhatsApp Rivalry match ("Challenge Friend via Link")
  const handleStartWhatsAppRivalry = useCallback(
    (sideOverride?: Color, friendOverride?: string) => {
      audioEngine.playUiClick();
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      const chosenColor = sideOverride ?? playerColor;
      const cleanMe = sanitizePlayerName(playerName, profile.displayName || 'You');
      const typedFriend = friendOverride ?? friendName;
      const cleanFriend = sanitizePlayerName(typedFriend, 'Friend');
      const wName = chosenColor === 'w' ? cleanMe : cleanFriend;
      const bName = chosenColor === 'w' ? cleanFriend : cleanMe;
      const matchId = createRivalryMatchId();
      const nowTs = Date.now();
      rememberMatchSide(matchId, chosenColor);

      // Automatically save the friend profile locally in IndexedDB if named
      if (typedFriend.trim()) {
        setProfile((prev) => {
          const { rivals } = upsertRivalProfile(prev.rivals, cleanFriend);
          const next: PlayerProfile = { ...prev, displayName: cleanMe, rivals };
          saveProfile(next).catch(() => {});
          return next;
        });
      }

      gameSessionIdRef.current++;
      const fresh = new Chess();
      chessRef.current = fresh;
      setMode('whatsapp_rivalry');
      setPlayerColor(chosenColor);
      setOrientation(chosenColor);
      setRivalryWhiteName(wName);
      setRivalryBlackName(bName);
      setRivalryMatchId(matchId);
      setRivalryLastMoveTs(nowTs);
      setRivalryMinPlyForUndo(0);
      setTowerClockMs(null);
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
      setScreen('playing');
      clearActiveGame().catch(() => {});
      setSavedGame(null);

      // If challenger picked Black, immediately generate the opening invite `#match=` hash
      if (chosenColor === 'b') {
        syncWhatsAppHash({
          v: 1,
          id: matchId,
          pgn: '',
          w: wName,
          b: bName,
          t: profile.preferences.theme,
          ts: nowTs,
        });
      } else if (typeof window !== 'undefined' && window.location.hash) {
        lastWrittenHashRef.current = '';
        try {
          replaceUrl(window.location.pathname + window.location.search);
        } catch {
          // ignore
        }
      }
    },
    [
      chessRef,
      friendName,
      gameSessionIdRef,
      playerColor,
      playerName,
      profile.displayName,
      profile.preferences.theme,
      setCoachExpanded,
      setEvalCp,
      setFen,
      setIsBotThinking,
      setIsEvaluating,
      setLastMoveVisual,
      setMateIn,
      setMode,
      setMoves,
      setOpeningName,
      setOrientation,
      setPendingPromotion,
      setPlayerColor,
      setProfile,
      setReviewSummary,
      setSavedGame,
      setScreen,
      setSelectedSquare,
      setShowBestMoveArrow,
      setTowerClockMs,
      syncWhatsAppHash,
    ],
  );

  // Load an incoming serverless `#match=...` WhatsApp Turn Link and animate opponent's last move
  const loadWhatsAppHashMatch = useCallback(
    (payload: WhatsAppMatchPayload) => {
      if (openFinishedMatch(payload)) return;
      const fullChess = new Chess();
      if (payload.pgn) {
        try {
          fullChess.loadPgn(payload.pgn);
        } catch {
          return;
        }
      }

      const sessionId = ++gameSessionIdRef.current;
      const verboseHistory = fullChess.history({ verbose: true });
      // The link comes from whoever moved last, unless this phone already plays the other side:
      // then it is the player's own link, opened again before the friend has answered
      const localColor: Color = readMatchSide(payload.id) ?? fullChess.turn();
      rememberMatchSide(payload.id, localColor);
      const isOwnLink = verboseHistory.length > 0 && fullChess.turn() !== localColor;
      const names = namesFromLink(payload, localColor, playerName);
      const opponentName = names[localColor === 'w' ? 'b' : 'w'];
      const myName = names[localColor];

      // Sync theme, displayName, and local rival record in IndexedDB
      setProfile((prev) => {
        const rivals = isRealName(opponentName) ? upsertRivalProfile(prev.rivals, opponentName).rivals : prev.rivals;
        const next: PlayerProfile = {
          ...prev,
          displayName: prev.displayName === 'You' ? myName : prev.displayName,
          preferences: {
            ...prev.preferences,
            theme: payload.t,
          },
          rivals,
        };
        saveProfile(next).catch(() => {});
        return next;
      });
      setFriendName(isRealName(opponentName) ? opponentName : '');
      if (playerName === 'You') setPlayerName(myName);

      // Rebuild move list with per-ply FENs and opening detection
      const replayChess = new Chess();
      const rebuiltMoves: EvaluatedMove[] = [];
      const uciHistory: string[] = [];
      let detectedOpening = '';

      for (let i = 0; i < verboseHistory.length; i++) {
        const mv = verboseHistory[i];
        const fenBefore = replayChess.fen();
        const applied = replayChess.move({
          from: mv.from,
          to: mv.to,
          promotion: mv.promotion,
        });
        if (!applied) break;
        const fenAfter = replayChess.fen();
        const moveUci = `${applied.from}${applied.to}${applied.promotion ?? ''}`;
        uciHistory.push(moveUci);
        detectedOpening = identifyOpening(fenAfter, uciHistory) || detectedOpening;

        const isLast = i === verboseHistory.length - 1;
        rebuiltMoves.push({
          ply: i + 1,
          color: applied.color,
          san: applied.san,
          uci: moveUci,
          from: applied.from,
          to: applied.to,
          piece: applied.piece,
          captured: applied.captured,
          promotion: applied.promotion,
          fenBefore,
          fenAfter,
          classification: 'good',
          evalBeforeCp: 15,
          evalAfterCp: 15,
          mateIn: null,
          cpLoss: 0,
          accuracy: 85,
          bestMoveUci: null,
          bestMoveSan: null,
          explanation: isLast && !isOwnLink
            ? `${opponentName} played ${applied.san}. Checking the move…`
            : `${applied.san} was played.`,
          openingName: detectedOpening,
          isCheck: replayChess.isCheck(),
          isCheckmate: replayChess.isCheckmate(),
          isCastle: applied.flags.includes('k') || applied.flags.includes('q'),
          isEnPassant: applied.flags.includes('e'),
          isDraw: !replayChess.isCheckmate() && replayChess.isDraw(),
          pending: true, // graded once the game is over
        });
      }

      setMode('whatsapp_rivalry');
      setPlayerColor(localColor);
      setOrientation(localColor);
      setRivalryWhiteName(names.w);
      setRivalryBlackName(names.b);
      setRivalryMatchId(payload.id);
      setRivalryLastMoveTs(payload.ts);
      setRivalryMinPlyForUndo(rebuiltMoves.length - (isOwnLink ? 1 : 0));
      setTowerClockMs(null);
      setOpeningName(detectedOpening);
      setSelectedSquare(null);
      setPendingPromotion(null);
      setIsBotThinking(false);
      setCoachExpanded(false);
      setShowBestMoveArrow(false);
      setReviewSummary(null);
      setMenuOpen(false);
      setScreen('playing');

      if (rebuiltMoves.length === 0) {
        chessRef.current = new Chess();
        setFen(chessRef.current.fen());
        setMoves([]);
        setLastMoveVisual(null);
        setEvalCp(15);
        setMateIn(null);
        return;
      }

      // Stage 1: Show board right before opponent's last move, then smoothly animate it!
      const lastEvalMove = rebuiltMoves[rebuiltMoves.length - 1];
      const priorMoves = rebuiltMoves.slice(0, -1);
      const beforeLastChess = new Chess(lastEvalMove.fenBefore);
      chessRef.current = beforeLastChess;
      setFen(lastEvalMove.fenBefore);
      setMoves(priorMoves);
      setLastMoveVisual(null);

      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const delayMs = reducedMotion ? 40 : 420;

      setTimeout(async () => {
        if (gameSessionIdRef.current !== sessionId) return;

        // Stage 2: Animate opponent's last move landing on the 3D/2D board!
        chessRef.current = fullChess;
        setFen(lastEvalMove.fenAfter);
        setMoves(rebuiltMoves);

        audioEngine.playMoveKind(
          getSpecialMoveSfxKind({
            isCheckmate: lastEvalMove.isCheckmate,
            isDraw: lastEvalMove.isDraw,
            promotion: lastEvalMove.promotion,
            isEnPassant: lastEvalMove.isEnPassant,
            isCastle: lastEvalMove.isCastle,
            isCheck: lastEvalMove.isCheck,
            captured: Boolean(lastEvalMove.captured),
          }),
          lastEvalMove.piece,
        );

        const castleRook = lastEvalMove.isCastle
          ? deriveCastlingRookSquares(lastEvalMove.from, lastEvalMove.to, lastEvalMove.color)
          : null;
        const baseReplayVisual: LastMoveVisual = {
          from: lastEvalMove.from,
          to: lastEvalMove.to,
          color: lastEvalMove.color,
          piece: lastEvalMove.piece,
          captured: Boolean(lastEvalMove.captured) || Boolean(lastEvalMove.isEnPassant),
          capturedPiece: lastEvalMove.captured,
          isCheck: lastEvalMove.isCheck,
          isCheckmate: lastEvalMove.isCheckmate,
          isDraw: lastEvalMove.isDraw,
          isCastle: lastEvalMove.isCastle,
          castleRookFrom: castleRook?.rookFrom ?? null,
          castleRookTo: castleRook?.rookTo ?? null,
          promotion: lastEvalMove.promotion,
          isEnPassant: lastEvalMove.isEnPassant,
          enPassantCapturedSquare: lastEvalMove.isEnPassant
            ? deriveEnPassantCapturedSquare(lastEvalMove.from, lastEvalMove.to)
            : null,
          defeatedKingSquare: lastEvalMove.isCheckmate
            ? findKingSquareOnBoard(fullChess, fullChess.turn())
            : null,
          nonce: ++moveNonceRef.current,
        };
        setLastMoveVisual(baseReplayVisual);

        // Stage 3: grade the move quietly for the review after the game. Nothing is shown before that.
        setIsEvaluating(true);
        let finalMoves = rebuiltMoves;
        try {
          const evalRes = await engineClient.evaluateMove(
            lastEvalMove.fenBefore,
            lastEvalMove.uci,
            lastEvalMove.fenAfter,
            uciHistory,
          );
          if (gameSessionIdRef.current !== sessionId) return;

          const enrichedLast: EvaluatedMove = {
            ...lastEvalMove,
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
          finalMoves = [...priorMoves, enrichedLast];
          setMoves(finalMoves);
          if (evalRes.openingName) setOpeningName(evalRes.openingName);
          setEvalCp(evalRes.evalAfterCp);
          setMateIn(evalRes.mateIn);
        } catch {
          // The review grades it later
        } finally {
          if (gameSessionIdRef.current === sessionId) {
            setIsEvaluating(false);
          }
        }

        if (gameSessionIdRef.current === sessionId && fullChess.isGameOver()) {
          const endDelay = getGameEndDelayMs(
            Boolean(lastEvalMove.isCheckmate),
            Boolean(lastEvalMove.isDraw),
            Boolean(reducedMotion),
          );
          setTimeout(() => {
            if (gameSessionIdRef.current === sessionId) {
              finalizeGameRef.current(finalMoves);
            }
          }, endDelay);
        }
      }, delayMs);
    },
    [
      chessRef,
      finalizeGameRef,
      gameSessionIdRef,
      moveNonceRef,
      openFinishedMatch,
      playerName,
      setCoachExpanded,
      setEvalCp,
      setFen,
      setIsBotThinking,
      setIsEvaluating,
      setLastMoveVisual,
      setMateIn,
      setMenuOpen,
      setMode,
      setMoves,
      setOpeningName,
      setOrientation,
      setPendingPromotion,
      setPlayerColor,
      setProfile,
      setReviewSummary,
      setScreen,
      setSelectedSquare,
      setShowBestMoveArrow,
      setTowerClockMs,
    ],
  );
  loadIncomingHashRef.current = loadWhatsAppHashMatch;

  // Listen for live hash changes (e.g. pasting or opening a new `#match=...` turn link)
  useEffect(() => {
    const onHashChange = () => {
      if (typeof window === 'undefined') return;
      const hash = window.location.hash;
      if (!hash || hash === lastWrittenHashRef.current) return;
      const decoded = decodeWhatsAppMatchPayload(hash);
      if (decoded) {
        lastWrittenHashRef.current = hash;
        loadIncomingHashRef.current(decoded);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const whatsAppShareUrl = useMemo(() => {
    if (mode !== 'whatsapp_rivalry') return '';
    const payload: WhatsAppMatchPayload = {
      v: 1,
      id: rivalryMatchId,
      pgn: extractCompactMovetext(chessRef.current),
      w: rivalryWhiteName,
      b: rivalryBlackName,
      t: profile.preferences.theme,
      ts: rivalryLastMoveTs,
    };
    const baseHref =
      typeof window !== 'undefined' ? window.location.href : 'https://arcanegambit.app/';
    return buildWhatsAppTurnUrl(baseHref, payload);
  }, [
    chessRef,
    mode,
    moves,
    rivalryMatchId,
    rivalryWhiteName,
    rivalryBlackName,
    profile.preferences.theme,
    rivalryLastMoveTs,
  ]);

  return {
    playerName,
    setPlayerName,
    friendName,
    setFriendName,
    rivalryWhiteName,
    setRivalryWhiteName,
    rivalryBlackName,
    setRivalryBlackName,
    rivalryMatchId,
    setRivalryMatchId,
    rivalryLastMoveTs,
    setRivalryLastMoveTs,
    rivalryMinPlyForUndo,
    setRivalryMinPlyForUndo,
    lastWrittenHashRef,
    loadIncomingHashRef,
    handleChangePlayerName,
    handleSaveFriend,
    syncWhatsAppHash,
    handleStartWhatsAppRivalry,
    whatsAppShareUrl,
  };
}
