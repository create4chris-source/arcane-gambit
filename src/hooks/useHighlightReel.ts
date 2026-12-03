import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import { extractHighlightMoments, type HighlightMoment } from '../chess/highlights';
import {
  deriveCastlingRookSquares,
  deriveEnPassantCapturedSquare,
  findKingSquareOnBoard,
  getSpecialMoveSfxKind,
} from '../chess/specialMoves';
import type {
  EvaluatedMove,
  LastMoveVisual,
  MatchSummary,
  TacticalMotif,
} from '../chess/types';
import { audioEngine } from '../services/audio';

export interface HighlightCameraFocus {
  square: Square;
  isCheckmate: boolean;
  nonce: number;
}

export interface UseHighlightReelParams {
  summary: MatchSummary | null;
  onSyncReplayPly: (ply: number) => void;
}

function buildReelLastMoveVisual(mv: EvaluatedMove, nonce: number): LastMoveVisual {
  const reviewChess = mv.isCheckmate ? new Chess(mv.fenAfter) : null;
  const castleRook = mv.isCastle
    ? deriveCastlingRookSquares(mv.from, mv.to, mv.color)
    : null;
  return {
    from: mv.from,
    to: mv.to,
    color: mv.color,
    piece: mv.piece,
    captured: Boolean(mv.captured) || Boolean(mv.isEnPassant),
    capturedPiece: mv.captured,
    isCheck: mv.isCheck,
    isCheckmate: mv.isCheckmate,
    isDraw: mv.isDraw,
    isCastle: mv.isCastle,
    castleRookFrom: castleRook?.rookFrom ?? null,
    castleRookTo: castleRook?.rookTo ?? null,
    promotion: mv.promotion,
    isEnPassant: mv.isEnPassant,
    enPassantCapturedSquare: mv.isEnPassant
      ? deriveEnPassantCapturedSquare(mv.from, mv.to)
      : null,
    defeatedKingSquare: reviewChess
      ? findKingSquareOnBoard(reviewChess, reviewChess.turn())
      : null,
    classification: mv.classification,
    nonce,
  };
}

export function useHighlightReel({
  summary,
  onSyncReplayPly,
}: UseHighlightReelParams) {
  const moments = useMemo(
    () => (summary ? extractHighlightMoments(summary.moves, 6) : []),
    [summary],
  );

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [phase, setPhase] = useState<'setup' | 'impact'>('setup');
  const [activeFen, setActiveFen] = useState<string | null>(null);
  const [activeLastMove, setActiveLastMove] = useState<LastMoveVisual | null>(null);
  const [activeMotif, setActiveMotif] = useState<TacticalMotif | null>(null);
  const [highlightFocus, setHighlightFocus] = useState<HighlightCameraFocus | null>(null);

  const reelSessionRef = useRef<number>(0);
  const reelNonceRef = useRef<number>(9000);
  const timersRef = useRef<number[]>([]);
  const onSyncReplayPlyRef = useRef(onSyncReplayPly);
  onSyncReplayPlyRef.current = onSyncReplayPly;

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const stopReel = useCallback(
    (playClick = false) => {
      if (playClick) audioEngine.playUiClick();
      reelSessionRef.current++;
      clearTimers();
      setIsPlaying(false);
      setActiveFen(null);
      setActiveLastMove(null);
      setActiveMotif(null);
      setHighlightFocus(null);
    },
    [clearTimers],
  );

  // Cleanly stop whenever reviewSummary closes or switches to a different match
  useEffect(() => {
    stopReel(false);
  }, [summary?.id, Boolean(summary), stopReel]);

  // Clear timers on unmount
  useEffect(() => clearTimers, [clearTimers]);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  }, []);

  const playMomentAt = useCallback(
    (list: HighlightMoment[], idx: number, sessionId: number) => {
      if (reelSessionRef.current !== sessionId) return;
      if (idx >= list.length) {
        // Finished cleanly — return smoothly to Post-Game Review
        stopReel(false);
        return;
      }

      const moment = list[idx];
      const reducedMotion =
        typeof window !== 'undefined' &&
        Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

      const setupMs = reducedMotion ? 220 : 480;
      const impactMs = reducedMotion
        ? moment.move.isCheckmate
          ? 1600
          : 1250
        : moment.move.isCheckmate
          ? 3150
          : 2200;

      // Step 1: Jump cleanly to the position right BEFORE the dramatic turning point
      setActiveIndex(idx);
      setPhase('setup');
      setActiveFen(moment.move.fenBefore);
      setActiveLastMove(null);
      setActiveMotif(null);

      // Step 2: Execute the dramatic move on the 3D board with camera hover, badge & SFX
      schedule(() => {
        if (reelSessionRef.current !== sessionId) return;
        const nonce = ++reelNonceRef.current;
        const visual = buildReelLastMoveVisual(moment.move, nonce);

        setPhase('impact');
        setActiveFen(moment.move.fenAfter);
        setActiveLastMove(visual);
        onSyncReplayPlyRef.current(moment.ply);

        setHighlightFocus({
          square: moment.move.isCheckmate
            ? (visual.defeatedKingSquare ?? moment.move.to)
            : moment.move.to,
          isCheckmate: moment.move.isCheckmate,
          nonce,
        });

        // Fire tactical motif overlay (e.g. Royal Fork lightning arcs) when present
        if (moment.motif) {
          setActiveMotif({ ...moment.motif, nonce });
          audioEngine.playTacticalMotif(moment.motif.type);
        } else {
          setActiveMotif(null);
        }

        // Authentic chess audio cues matching the turning point
        audioEngine.playMoveKind(
          getSpecialMoveSfxKind({
            isCheckmate: moment.move.isCheckmate,
            isDraw: moment.move.isDraw,
            promotion: moment.move.promotion,
            isEnPassant: moment.move.isEnPassant,
            isCastle: moment.move.isCastle,
            isCheck: moment.move.isCheck,
            captured: Boolean(moment.move.captured),
          }),
        );
        if (moment.category === 'brilliant') {
          audioEngine.playBrilliant();
        } else if (moment.category === 'blunder') {
          audioEngine.playBlunder();
        }

        // Step 3: Advance to the next dramatic turning point
        schedule(() => {
          playMomentAt(list, idx + 1, sessionId);
        }, impactMs);
      }, setupMs);
    },
    [schedule, stopReel],
  );

  const startReel = useCallback(() => {
    if (!summary || moments.length === 0) return;
    audioEngine.playUiClick();
    clearTimers();
    const sid = ++reelSessionRef.current;
    setIsPlaying(true);
    setActiveIndex(0);
    setPhase('setup');
    playMomentAt(moments, 0, sid);
  }, [clearTimers, moments, playMomentAt, summary]);

  const activeMoment = isPlaying ? (moments[activeIndex] ?? null) : null;

  return {
    moments,
    highlightCount: moments.length,
    isPlaying,
    activeIndex,
    phase,
    activeMoment,
    activeFen,
    activeLastMove,
    activeMotif,
    highlightFocus,
    startReel,
    stopReel,
  };
}
