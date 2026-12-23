import { type Dispatch, type RefObject, type SetStateAction, useRef } from 'react';
import { getBotById } from '../chess/bots';
import { settleBotGame } from '../chess/gameEnd';
import { computeReviewAnalytics } from '../chess/review';
import { getCustomStart } from '../chess/startPositions';
import type { MatchSummary, PlayerProfile, SavedGameState } from '../chess/types';
import type { ConfirmRequest } from '../components/ConfirmDialog';
import { saveMatchSummary, saveProfile } from '../services/storage';
import type { useModeLaunchers } from './useModeLaunchers';
import type { useTowerMode } from './useTowerMode';
import type { useWhatsAppRivalry } from './useWhatsAppRivalry';

interface StartOverDeps {
  profileRef: RefObject<PlayerProfile>;
  setProfile: Dispatch<SetStateAction<PlayerProfile>>;
  setMatchHistory: Dispatch<SetStateAction<MatchSummary[]>>;
  savedGame: SavedGameState | null;
  setConfirmRequest: Dispatch<SetStateAction<ConfirmRequest | null>>;
  activeGrandPrixRoundRef: RefObject<number | null>;
  rewindUsedRef: RefObject<boolean>;
  clearCompetitiveTurnState: () => void;
  tower: ReturnType<typeof useTowerMode>;
  rivalry: ReturnType<typeof useWhatsAppRivalry>;
  importedGame: MatchSummary | null;
  launchers: ReturnType<typeof useModeLaunchers>;
  botId: string;
}

/** Starting a new game when an unfinished one is still there. */
export function useStartOver({
  profileRef,
  setProfile,
  setMatchHistory,
  savedGame,
  setConfirmRequest,
  activeGrandPrixRoundRef,
  rewindUsedRef,
  clearCompetitiveTurnState,
  tower,
  rivalry,
  importedGame,
  launchers,
  botId,
}: StartOverDeps) {
  /** Counts an abandoned game against a bot as the loss that resigning it would have been. */
  const recordForfeit = async (game: SavedGameState) => {
    const profile = profileRef.current;
    const bot = getBotById(game.botId);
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
    const { profile: updated, gains } = settleBotGame(profile, {
      mode: game.mode === 'tower' ? 'tower' : 'bot',
      bot,
      result: 'loss',
      isRated: !game.rewindUsed,
      towerFloor: game.towerFloor ?? 1,
      towerTrial: Boolean(game.towerTrialEnabled),
      round: isOpenRound ? round : null,
      isAbandoned: true,
    });
    profileRef.current = updated;
    setProfile(updated);
    await saveProfile(updated);
    setMatchHistory(
      await saveMatchSummary({
        id: `match_${Date.now()}`,
        dateIso: now,
        mode: game.mode,
        botId: bot.id,
        botName: game.mode === 'tower' ? `Floor ${game.towerFloor ?? 1}: ${bot.name}` : bot.name,
        botElo: bot.elo,
        playerColor: game.playerColor,
        result: 'loss',
        resultReason: 'Left unfinished',
        pgn: game.pgn,
        whiteAccuracy: analytics.whiteAccuracy,
        blackAccuracy: analytics.blackAccuracy,
        ...gains,
        unrated: Boolean(game.rewindUsed),
        totalPlies: game.moves.length,
        openingName: game.openingName,
        moves: game.moves,
        towerFloor: game.mode === 'tower' ? game.towerFloor : undefined,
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
          ? `Your unfinished game (${length}) will count as a loss. Your rating stays the same because you used Rewind or suggestions.`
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

  const startTower = (floor: number, trial: boolean) =>
    startOverSaved(() => {
      activeGrandPrixRoundRef.current = null;
      rewindUsedRef.current = false;
      clearCompetitiveTurnState();
      tower.handleStartTowerFloor(floor, trial);
    });

  /** Plays the opponent of a finished game again, from where that game started. */
  const playAgain = (summary: MatchSummary) => {
    const start = getCustomStart(summary.moves);
    if (summary.mode === 'tower') {
      rewindUsedRef.current = false;
      clearCompetitiveTurnState();
      tower.handleStartTowerFloor(summary.towerFloor ?? undefined, Boolean(summary.towerTrialId));
    } else if (summary.mode === 'whatsapp_rivalry') {
      rivalry.handleStartWhatsAppRivalry(summary.playerColor, summary.rivalName);
    } else if (summary.mode === 'analysis' && importedGame) {
      launchers.handleSwitchGameMode('bot', botId, summary.playerColor);
    } else {
      launchers.handleSwitchGameMode(summary.mode, summary.botId ?? botId, summary.playerColor, start);
    }
  };

  return { startOverSavedRef, startOverSaved, startTower, playAgain };
}
