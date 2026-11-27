import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import type { Chess, Color, Square } from 'chess.js';
import type {
  EvaluatedMove,
  GameMode,
  LastMoveVisual,
  MatchSummary,
  PlayerProfile,
  SavedGameState,
} from '../chess/types';

export type ScreenState = 'title' | 'playing' | 'gameover' | 'puzzle';

const BOARD_FILES = 'abcdefgh';

export function findKingSquare(chess: Chess, color: Color): Square | null {
  const board = chess.board();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece && piece.type === 'k' && piece.color === color) {
        return (BOARD_FILES[c] + String(8 - r)) as Square;
      }
    }
  }
  return null;
}

export interface SharedBoardControls {
  chessRef: MutableRefObject<Chess>;
  gameSessionIdRef: MutableRefObject<number>;
  moveNonceRef: MutableRefObject<number>;
  setScreen: Dispatch<SetStateAction<ScreenState>>;
  setMode: Dispatch<SetStateAction<GameMode>>;
  setBotId: Dispatch<SetStateAction<string>>;
  setPlayerColor: Dispatch<SetStateAction<Color>>;
  setOrientation: Dispatch<SetStateAction<Color>>;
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
  setSavedGame: Dispatch<SetStateAction<SavedGameState | null>>;
  setProfile: Dispatch<SetStateAction<PlayerProfile>>;
}
