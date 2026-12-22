import type { GameMode } from './types';

/** Two people playing each other. The engine stays silent until the game is over. */
export const isFriendMode = (mode: GameMode): boolean =>
  mode === 'live' || mode === 'whatsapp_rivalry' || mode === 'pass_and_play';

/** Moves may be suggested against ordinary bots and on the practice board, never in a contest. */
export const canSuggestMoves = (mode: GameMode, inTournament: boolean): boolean =>
  mode === 'analysis' || (mode === 'bot' && !inTournament);
