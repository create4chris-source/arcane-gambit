import { useCallback, useEffect, useRef, useState } from 'react';
import type { PieceSymbol, Square } from 'chess.js';
import { parseVoiceAlternatives } from '../chess/voiceParser';
import { audioEngine } from '../services/audio';

export type VoiceFeedbackTone = 'listening' | 'confirmed' | 'ambiguous' | 'error';

export interface VoiceConfirmFlash {
  square: Square;
  nonce: number;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence?: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
  message?: string;
}

interface SpeechRecognitionInstance extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: ((this: SpeechRecognitionInstance, ev: Event) => void) | null;
  onend: ((this: SpeechRecognitionInstance, ev: Event) => void) | null;
  onresult: ((this: SpeechRecognitionInstance, ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((this: SpeechRecognitionInstance, ev: SpeechRecognitionErrorEventLike) => void) | null;
}

/** Speech is turned into words by an online service. This many failures in a row are more than a hiccup. */
const MAX_FAILURES = 3;
const RESTART_MS = 240;
const RETRY_MS = 1000;

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export interface UseVoiceCommandParams {
  /** Whether we are in an active playable match screen where voice commands are enabled. */
  enabled: boolean;
  /** Whether the user can currently submit a move (false while bot is thinking or game over). */
  canAcceptMove: boolean;
  /** Current board FEN. */
  fen: string;
  /** Touch-Move Ironman locked square if active. */
  touchMoveLockedSquare: Square | null;
  /** Pending pawn promotion dialog state if open. */
  pendingPromotion: { from: Square; to: Square } | null;
  /** Existing move executor from App (never redeclared). */
  onExecuteMove: (from: Square, to: Square, promotion?: PieceSymbol) => void;
}

export function useVoiceCommand({
  enabled,
  canAcceptMove,
  fen,
  touchMoveLockedSquare,
  pendingPromotion,
  onExecuteMove,
}: UseVoiceCommandParams) {
  const [isSupported] = useState<boolean>(() => Boolean(getSpeechRecognitionCtor()));
  const [isListening, setIsListening] = useState<boolean>(false);
  const [liveTranscript, setLiveTranscript] = useState<string>('');
  const [feedbackTone, setFeedbackTone] = useState<VoiceFeedbackTone>('listening');
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [ambiguousSquares, setAmbiguousSquares] = useState<Square[]>([]);
  const [confirmFlash, setConfirmFlash] = useState<VoiceConfirmFlash | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const desiredListeningRef = useRef<boolean>(false);
  const restartTimerRef = useRef<number | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const confirmTimerRef = useRef<number | null>(null);
  const confirmNonceRef = useRef<number>(1);
  /** Errors since the microphone was turned on or last understood something. */
  const failuresRef = useRef<number>(0);

  // Keep latest reactive chess context in refs so SpeechRecognition event handlers never go stale
  const ctxRef = useRef({
    enabled,
    canAcceptMove,
    fen,
    touchMoveLockedSquare,
    pendingPromotion,
    onExecuteMove,
  });
  ctxRef.current = {
    enabled,
    canAcceptMove,
    fen,
    touchMoveLockedSquare,
    pendingPromotion,
    onExecuteMove,
  };

  const clearTimers = useCallback(() => {
    if (restartTimerRef.current !== null) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = null;
    }
    if (confirmTimerRef.current !== null) {
      window.clearTimeout(confirmTimerRef.current);
      confirmTimerRef.current = null;
    }
  }, []);

  const scheduleFeedbackReset = useCallback((delayMs: number) => {
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      feedbackTimerRef.current = null;
      setFeedbackTone('listening');
      setFeedbackMessage(null);
      setLiveTranscript('');
    }, delayMs);
  }, []);

  const triggerConfirmRing = useCallback((sq: Square) => {
    const nonce = ++confirmNonceRef.current;
    setConfirmFlash({ square: sq, nonce });
    if (confirmTimerRef.current !== null) {
      window.clearTimeout(confirmTimerRef.current);
    }
    confirmTimerRef.current = window.setTimeout(() => {
      confirmTimerRef.current = null;
      setConfirmFlash(null);
    }, 760);
  }, []);

  const stopListening = useCallback(
    (keepToast = false) => {
      desiredListeningRef.current = false;
      if (restartTimerRef.current !== null) {
        window.clearTimeout(restartTimerRef.current);
        restartTimerRef.current = null;
      }
      const rec = recognitionRef.current;
      recognitionRef.current = null;
      if (rec) {
        rec.onstart = null;
        rec.onend = null;
        rec.onresult = null;
        rec.onerror = null;
        try {
          rec.stop();
        } catch {
          try {
            rec.abort();
          } catch {
            // Ignore cleanup errors on already-stopped recognition instances
          }
        }
      }
      setIsListening(false);
      setAmbiguousSquares([]);
      if (!keepToast) {
        setLiveTranscript('');
        setFeedbackTone('listening');
        setFeedbackMessage(null);
      }
    },
    [],
  );

  // Clear ambiguity highlights whenever the board position advances
  useEffect(() => {
    setAmbiguousSquares([]);
  }, [fen]);

  // Stop cleanly if leaving the active playable match (e.g. Title, Review, Highlight Reel)
  useEffect(() => {
    if (!enabled && desiredListeningRef.current) {
      stopListening(false);
    }
  }, [enabled, stopListening]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopListening(false);
      clearTimers();
    };
  }, [stopListening, clearTimers]);

  const handleFinalAlternatives = useCallback(
    (alternatives: string[]) => {
      const ctx = ctxRef.current;
      if (!ctx.enabled) return;

      const primary = alternatives[0]?.trim() ?? '';
      if (!primary) return;
      setLiveTranscript(primary);

      if (!ctx.canAcceptMove && !ctx.pendingPromotion) {
        setFeedbackTone('ambiguous');
        setFeedbackMessage("Wait for your turn before speaking a move");
        scheduleFeedbackReset(2200);
        return;
      }

      const parsed = parseVoiceAlternatives(ctx.fen, alternatives, {
        touchMoveLockedSquare: ctx.touchMoveLockedSquare,
        hasPendingPromotion: Boolean(ctx.pendingPromotion),
      });

      if (parsed.status === 'promotion_choice' && ctx.pendingPromotion) {
        setAmbiguousSquares([]);
        setFeedbackTone('confirmed');
        setFeedbackMessage(parsed.spokenLabel);
        audioEngine.playVoiceConfirm();
        triggerConfirmRing(ctx.pendingPromotion.to);
        ctx.onExecuteMove(ctx.pendingPromotion.from, ctx.pendingPromotion.to, parsed.promotion);
        scheduleFeedbackReset(1750);
        return;
      }

      if (parsed.status === 'matched') {
        setAmbiguousSquares([]);
        setFeedbackTone('confirmed');
        setFeedbackMessage(parsed.spokenLabel);
        audioEngine.playVoiceConfirm();
        // Flash arcane gold confirmation ring on the moving piece's origin & destination
        triggerConfirmRing(parsed.move.to);
        ctx.onExecuteMove(parsed.move.from, parsed.move.to, parsed.move.promotion);
        scheduleFeedbackReset(1850);
        return;
      }

      if (parsed.status === 'ambiguous') {
        setAmbiguousSquares(parsed.candidateSquares);
        setFeedbackTone('ambiguous');
        setFeedbackMessage(parsed.prompt);
        audioEngine.playVoiceAmbiguous();
        // Keep ambiguity prompt visible long enough for the player to read and speak the disambiguated move
        scheduleFeedbackReset(6500);
        return;
      }

      if (parsed.status === 'illegal') {
        setAmbiguousSquares([]);
        setFeedbackTone('error');
        setFeedbackMessage(parsed.reason);
        audioEngine.playVoiceAmbiguous();
        scheduleFeedbackReset(3200);
        return;
      }

      // Unrecognized chatter: show brief neutral reset so pill stays tidy
      scheduleFeedbackReset(1500);
    },
    [scheduleFeedbackReset, triggerConfirmRing],
  );

  const startRecognitionInstance = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor || !desiredListeningRef.current) return;

    const rec = new Ctor();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-US';
    rec.maxAlternatives = 3;

    rec.onstart = () => {
      if (!desiredListeningRef.current) {
        try {
          rec.stop();
        } catch {
          // ignore
        }
        return;
      }
      setIsListening(true);
    };

    rec.onresult = (event: SpeechRecognitionEventLike) => {
      if (!desiredListeningRef.current) return;
      failuresRef.current = 0;
      let latestInterim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (!result || result.length === 0) continue;
        if (result.isFinal) {
          const alts: string[] = [];
          for (let j = 0; j < result.length; j++) {
            const alt = result[j]?.transcript?.trim();
            if (alt) alts.push(alt);
          }
          if (alts.length > 0) {
            handleFinalAlternatives(alts);
          }
        } else {
          const interim = result[0]?.transcript?.trim();
          if (interim) latestInterim = interim;
        }
      }
      if (latestInterim) {
        setLiveTranscript(latestInterim);
        // If we were showing a previous error/confirmed message, return to live listening display
        setFeedbackTone((prev) => (prev === 'ambiguous' ? prev : 'listening'));
      }
    };

    rec.onerror = (event: SpeechRecognitionErrorEventLike) => {
      const code = event.error;
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        setFeedbackTone('error');
        setFeedbackMessage('Microphone permission denied. Allow the microphone to use your voice');
        stopListening(true);
        scheduleFeedbackReset(4200);
        return;
      }
      if (code === 'audio-capture') {
        setFeedbackTone('error');
        setFeedbackMessage('No microphone detected on this device');
        stopListening(true);
        scheduleFeedbackReset(3600);
        return;
      }
      // Silence is normal in continuous mode; onend handles the gentle restart
      if (code === 'no-speech' || code === 'aborted') return;
      failuresRef.current++;
      if (code !== 'language-not-supported' && failuresRef.current < MAX_FAILURES) return;
      setFeedbackTone('error');
      setFeedbackMessage(
        code === 'network'
          ? 'Voice needs the internet. Turn it on again when you are online'
          : 'Voice does not work in this browser',
      );
      stopListening(true);
      scheduleFeedbackReset(4200);
    };

    rec.onend = () => {
      if (recognitionRef.current === rec) {
        recognitionRef.current = null;
      }
      if (!desiredListeningRef.current || !ctxRef.current.enabled) {
        setIsListening(false);
        return;
      }
      // Seamlessly resume continuous recognition after browser silence timeout
      restartTimerRef.current = window.setTimeout(() => {
        restartTimerRef.current = null;
        if (desiredListeningRef.current && ctxRef.current.enabled) {
          startRecognitionInstance();
        }
      }, failuresRef.current > 0 ? RETRY_MS : RESTART_MS);
    };

    recognitionRef.current = rec;
    try {
      rec.start();
    } catch {
      // Guard against rapid double-start InvalidStateError
      setIsListening(false);
      desiredListeningRef.current = false;
    }
  }, [handleFinalAlternatives, scheduleFeedbackReset, stopListening]);

  const toggleListening = useCallback(() => {
    if (!isSupported) return;
    audioEngine.playUiClick();
    if (desiredListeningRef.current || isListening) {
      stopListening(false);
      return;
    }
    if (!ctxRef.current.enabled) return;
    desiredListeningRef.current = true;
    failuresRef.current = 0;
    setIsListening(true);
    setLiveTranscript('');
    setFeedbackTone('listening');
    setFeedbackMessage(null);
    setAmbiguousSquares([]);
    startRecognitionInstance();
  }, [isListening, isSupported, startRecognitionInstance, stopListening]);

  return {
    isSupported,
    isListening,
    liveTranscript,
    feedbackTone,
    feedbackMessage,
    ambiguousSquares,
    confirmFlash,
    toggleListening,
    stopListening,
  };
}
