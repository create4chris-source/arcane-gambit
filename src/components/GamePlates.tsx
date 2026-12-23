import type { Color } from 'chess.js';
import { isFriendMode } from '../chess/help';
import type { MaterialState } from '../chess/material';
import { getWinner } from '../chess/review';
import type { BotTier, EvaluatedMove, GameMode, LastMoveVisual, MatchSummary } from '../chess/types';
import type { useGameClock } from '../hooks/useGameClock';
import type { useLiveGame } from '../hooks/useLiveGame';
import type { useVoiceCommand } from '../hooks/useVoiceCommand';
import type { useWhatsAppRivalry } from '../hooks/useWhatsAppRivalry';
import type { LiveSnapshot } from '../live/game';
import { GameActions, type PlateClock, PlayerPlate } from './PlayerPlate';
import { TablePlayer } from './TablePlayer';

interface GamePlatesDeps {
  rivalry: ReturnType<typeof useWhatsAppRivalry>;
  orientation: Color;
  currentTurn: Color;
  material: MaterialState;
  clock: ReturnType<typeof useGameClock>;
  importedGame: MatchSummary | null;
  shownMode: GameMode;
  reviewSummary: MatchSummary | null;
  playerColor: Color;
  mode: GameMode;
  liveSnapshot: LiveSnapshot | null;
  moves: EvaluatedMove[];
  live: ReturnType<typeof useLiveGame>;
  displayedLastMove: LastMoveVisual | null;
  shownBot: BotTier;
  isBotThinking: boolean;
  handleResignAndReview: () => void;
  voiceCommand: ReturnType<typeof useVoiceCommand>;
}

/** The strips with the two players, one above the board and one below. */
export function gamePlates({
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
}: GamePlatesDeps) {
  const tablePlayer = (color: Color) => (
    <TablePlayer
      color={color}
      name={color === 'w' ? rivalry.rivalryWhiteName : rivalry.rivalryBlackName}
      isAcross={color !== orientation}
      isTurn={currentTurn === color}
      material={material}
      clock={clock.hasClock ? clock : null}
    />
  );

  // The two players, one above the board and one below
  const isSolo = !importedGame && (shownMode === 'bot' || shownMode === 'tower');
  const ownColor = reviewSummary?.playerColor ?? playerColor;
  const plateClock: PlateClock | null = reviewSummary
    ? null
    : mode === 'live' && liveSnapshot && liveSnapshot.timeControl !== 'none'
      ? {
          running: liveSnapshot.phase === 'playing' && liveSnapshot.moves.length >= 2 ? currentTurn : null,
          version: moves.length + liveSnapshot.gameNumber,
          getMs: live.timeLeft,
        }
      : clock.hasClock && (mode === 'bot' || mode === 'pass_and_play')
        ? clock
        : null;
  const canEnd = !reviewSummary && moves.length > 0 && mode !== 'live';
  const playerPlate = (color: Color) => {
    const own = isSolo && color === ownColor;
    const isBot = isSolo && !own;
    const isTurn = !reviewSummary && currentTurn === color;
    const typedName = reviewSummary
      ? color === 'w'
        ? reviewSummary.whiteName
        : reviewSummary.blackName
      : isFriendMode(mode)
        ? color === 'w'
          ? rivalry.rivalryWhiteName
          : rivalry.rivalryBlackName
        : undefined;
    const sideName = color === 'w' ? 'White' : 'Black';
    const winner = reviewSummary ? getWinner(reviewSummary) : displayedLastMove?.isCheckmate ? displayedLastMove.color : undefined;
    const outcome = winner === undefined ? null : winner === null ? 'Draw' : winner === color ? 'Won' : 'Lost';
    return (
      <PlayerPlate
        testId={color === orientation ? 'player-plate' : 'opponent-strip'}
        color={color}
        own={own}
        name={isBot ? shownBot.name : typedName || sideName}
        botId={isBot ? shownBot.id : undefined}
        rating={isBot ? shownBot.elo : undefined}
        status={isBot && isBotThinking ? 'Thinking…' : outcome ?? (isTurn ? (own ? 'Your move' : `${sideName} to move`) : 'Waiting')}
        isTurn={isTurn && !outcome}
        material={material}
        clock={plateClock}
        ticks={mode === 'pass_and_play' || color === playerColor}
      >
        {color === orientation && !reviewSummary && (
          <GameActions
            endLabel={!canEnd ? null : isSolo ? 'Resign' : mode === 'analysis' ? 'Review' : 'End'}
            onEnd={handleResignAndReview}
            compact={Boolean(plateClock)}
            voiceSupported={voiceCommand.isSupported}
            voiceListening={voiceCommand.isListening}
            onToggleVoice={voiceCommand.toggleListening}
          />
        )}
      </PlayerPlate>
    );
  };

  return { tablePlayer, playerPlate };
}
