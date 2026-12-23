import type { Chess, Color, Square } from 'chess.js';
import { type Dispatch, type RefObject, type SetStateAction, useEffect } from 'react';
import { engineClient } from '../chess/engineClient';
import type { GameMode, PlayerProfile } from '../chess/types';
import { audioEngine } from '../services/audio';
import type { AppScreenState } from './usePuzzleSession';

interface SuggestionsDeps {
  suggestionsOn: boolean;
  screen: AppScreenState;
  isBotThinking: boolean;
  chessRef: RefObject<Chess>;
  mode: GameMode;
  playerColor: Color;
  fen: string;
  rewindUsedRef: RefObject<boolean>;
  setSuggestion: Dispatch<SetStateAction<{ fen: string; from: Square; to: Square } | null>>;
  helpNote: string | null;
  setHelpNote: Dispatch<SetStateAction<string | null>>;
  profile: PlayerProfile;
  updatePrefs: (patch: Partial<PlayerProfile['preferences']>) => void;
}

/** Looks for the best move, only where suggestions are allowed and only once the player has turned them on. */
export function useSuggestions({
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
}: SuggestionsDeps) {
  // Move suggestions, only where they are allowed and only once the player has turned them on
  useEffect(() => {
    if (!suggestionsOn || screen !== 'playing' || isBotThinking || chessRef.current.isGameOver()) return;
    if (mode === 'bot' && chessRef.current.turn() !== playerColor) return;
    let cancelled = false;
    engineClient
      .evaluatePosition(fen)
      .then(({ bestMoveUci }) => {
        if (cancelled || !bestMoveUci) return;
        if (mode === 'bot') rewindUsedRef.current = true; // a game with help is never rated
        setSuggestion({
          fen,
          from: bestMoveUci.slice(0, 2) as Square,
          to: bestMoveUci.slice(2, 4) as Square,
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [suggestionsOn, fen, screen, mode, playerColor, isBotThinking]);

  useEffect(() => {
    if (!helpNote) return;
    const timer = window.setTimeout(() => setHelpNote(null), 3200);
    return () => window.clearTimeout(timer);
  }, [helpNote]);

  const toggleSuggestions = () => {
    audioEngine.playUiClick();
    const on = !profile.preferences.moveSuggestions;
    updatePrefs({ moveSuggestions: on });
    setHelpNote(
      on
        ? mode === 'bot'
          ? 'Suggestions on. This game will not change your rating.'
          : 'Suggestions on'
        : 'Suggestions off',
    );
  };

  return { toggleSuggestions };
}
