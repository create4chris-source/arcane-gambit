import type { Chess, Color } from 'chess.js';
import { type Dispatch, type RefObject, type SetStateAction, useCallback, useRef } from 'react';
import { engineClient } from '../chess/engineClient';
import { noGains, readBoardEnd, settleBotGame } from '../chess/gameEnd';
import { computeReviewAnalytics } from '../chess/review';
import {
  correctRivalryMatch,
  extractCompactMovetext,
  isRealName,
  recordRivalryMatchResult,
  winsText,
} from '../chess/rivalry';
import { getCustomStart } from '../chess/startPositions';
import { noteToday } from '../chess/todayRecord';
import type { BotTier, EvaluatedMove, GameMode, MatchSummary, PlayerProfile, SavedGameState } from '../chess/types';
import type { EndView } from '../components/AppModalSheets';
import { clearActiveGame, saveMatchSummary, saveProfile } from '../services/storage';
import type { useLiveGame } from './useLiveGame';
import type { AppScreenState } from './usePuzzleSession';
import type { useTowerMode } from './useTowerMode';
import type { useWhatsAppRivalry } from './useWhatsAppRivalry';

interface GameFinishDeps {
  setReviewSummary: Dispatch<SetStateAction<MatchSummary | null>>;
  setMatchHistory: Dispatch<SetStateAction<MatchSummary[]>>;
  profileRef: RefObject<PlayerProfile>;
  setProfile: Dispatch<SetStateAction<PlayerProfile>>;
  gameSessionIdRef: RefObject<number>;
  setOrientation: Dispatch<SetStateAction<Color>>;
  setEndView: Dispatch<SetStateAction<EndView>>;
  setReplayPly: Dispatch<SetStateAction<number>>;
  setScreen: Dispatch<SetStateAction<AppScreenState>>;
  openReviewRef: RefObject<(summary: MatchSummary) => void>;
  finalizedSessionRef: RefObject<number>;
  pendingBotGradeRef: RefObject<Promise<void> | null>;
  movesRef: RefObject<EvaluatedMove[]>;
  withBotGrades: (list: EvaluatedMove[]) => EvaluatedMove[];
  chessRef: RefObject<Chess>;
  mode: GameMode;
  live: ReturnType<typeof useLiveGame>;
  playerColor: Color;
  rivalry: ReturnType<typeof useWhatsAppRivalry>;
  activeBot: BotTier;
  rewindUsedRef: RefObject<boolean>;
  tower: ReturnType<typeof useTowerMode>;
  activeGrandPrixRoundRef: RefObject<number | null>;
  openingName: string;
  ironmanEligibleRef: RefObject<boolean>;
  keepsOtherSave: (playing: GameMode) => boolean;
  setSavedGame: Dispatch<SetStateAction<SavedGameState | null>>;
  isPhoneRef: RefObject<boolean>;
  profile: PlayerProfile;
}

/** Ends a game: result, rating, scores between friends, the saved summary and its review. */
export function useGameFinish({
  setReviewSummary,
  setMatchHistory,
  profileRef,
  setProfile,
  gameSessionIdRef,
  setOrientation,
  setEndView,
  setReplayPly,
  setScreen,
  openReviewRef,
  finalizedSessionRef,
  pendingBotGradeRef,
  movesRef,
  withBotGrades,
  chessRef,
  mode,
  live,
  playerColor,
  rivalry,
  activeBot,
  rewindUsedRef,
  tower,
  activeGrandPrixRoundRef,
  openingName,
  ironmanEligibleRef,
  keepsOtherSave,
  setSavedGame,
  isPhoneRef,
  profile,
}: GameFinishDeps) {
  // Moves played just before the end, or while the app was closed, get their grade in the review
  const gradingIdsRef = useRef(new Set<string>());
  const gradeLeftovers = useCallback(async (summary: MatchSummary) => {
    if (gradingIdsRef.current.has(summary.id)) return;
    gradingIdsRef.current.add(summary.id);
    const graded = [...summary.moves];
    for (let i = 0; i < graded.length; i++) {
      const move = graded[i];
      if (!move.pending) continue;
      const history = graded.slice(0, i + 1).map((m) => m.uci);
      const result = await engineClient
        .evaluateMove(move.fenBefore, move.uci, move.fenAfter, history)
        .catch(() => null);
      if (result) {
        graded[i] = { ...move, ...result, openingName: result.openingName ?? undefined, pending: false };
      }
    }
    const analytics = computeReviewAnalytics(graded);
    const complete: MatchSummary = {
      ...summary,
      moves: graded,
      whiteAccuracy: analytics.whiteAccuracy,
      blackAccuracy: analytics.blackAccuracy,
    };
    setReviewSummary((shown) => (shown?.id === summary.id ? complete : shown));
    setMatchHistory(await saveMatchSummary(complete));
    gradingIdsRef.current.delete(summary.id);

    // The score against a friend was booked with the grades known at the end of the game
    if (!summary.rivalName || !isRealName(summary.rivalName)) return;
    const side: Color = summary.mode === 'pass_and_play' ? 'w' : summary.playerColor;
    const own = (match: MatchSummary) => ({
      accuracy: side === 'w' ? match.whiteAccuracy : match.blackAccuracy,
      brilliant: match.moves.filter((m) => m.color === side && !m.pending && m.classification === 'brilliant').length,
    });
    const [before, after] = [own(summary), own(complete)];
    const fixed: PlayerProfile = {
      ...profileRef.current,
      rivals: correctRivalryMatch(profileRef.current.rivals, summary.rivalName, {
        accuracy: after.accuracy - before.accuracy,
        brilliantMoves: after.brilliant - before.brilliant,
      }),
    };
    setProfile(fixed);
    await saveProfile(fixed);
  }, []);

  /** Opens a finished game again. Grades that were cut short are finished now. */
  const openReview = useCallback(
    (summary: MatchSummary) => {
      gameSessionIdRef.current++;
      setOrientation(summary.playerColor);
      setEndView('report');
      setReviewSummary(summary);
      setReplayPly(summary.moves.length);
      setScreen('gameover');
      if (summary.mode !== 'analysis' && summary.moves.some((m) => m.pending)) void gradeLeftovers(summary);
    },
    [gradeLeftovers],
  );
  openReviewRef.current = openReview;

  // Finish match, compute Elo + unlocked badges + Tower progression + Head-to-Head Rivalry stats
  const finalizeGame = useCallback(
    async (
      playedMoves: EvaluatedMove[],
      forcedReason?: string,
      forcedResult?: 'win' | 'loss' | 'draw',
    ) => {
      const sessionId = gameSessionIdRef.current;
      if (finalizedSessionRef.current === sessionId) return;
      finalizedSessionRef.current = sessionId;
      if (pendingBotGradeRef.current) {
        await Promise.race([
          pendingBotGradeRef.current,
          new Promise((resolve) => setTimeout(resolve, 1500)),
        ]);
        if (gameSessionIdRef.current !== sessionId) return;
      }
      // Read now, because it may have changed while the last grade was awaited
      const profile = profileRef.current;
      // Grades can arrive after the list was handed over, so take the newest ones
      const graded = new Map(movesRef.current.filter((m) => !m.pending).map((m) => [m.ply + m.fenAfter, m]));
      const finalMoves = withBotGrades(playedMoves).map((m) =>
        m.pending ? (graded.get(m.ply + m.fenAfter) ?? m) : m,
      );
      const chess = chessRef.current;
      const isVsBot = mode === 'bot' || mode === 'tower';
      // Someone unknown is not a rival to keep a score against
      const isStranger = mode === 'live' && Boolean(live.gameRef.current?.getSnapshot().stranger);
      const isRivalryMode = mode === 'whatsapp_rivalry' || mode === 'pass_and_play' || mode === 'live';
      let result: 'win' | 'loss' | 'draw' = forcedResult ?? 'draw';
      let reason = forcedReason ?? 'Draw';

      if (!forcedResult) {
        const end = readBoardEnd(chess);
        // Two people sharing the phone are both "you", so their result is White's
        const own: Color = isVsBot || mode === 'whatsapp_rivalry' || mode === 'live' ? playerColor : 'w';
        result = end.winner === null ? 'draw' : end.winner === own ? 'win' : 'loss';
        // The heading above already says who won, except by name when two people share the phone
        reason =
          end.winner && mode === 'pass_and_play'
            ? `Checkmate. ${winsText(end.winner === 'w' ? rivalry.rivalryWhiteName : rivalry.rivalryBlackName)}`
            : end.reason;
      }

      const analytics = computeReviewAnalytics(finalMoves);
      let gains = noGains(profile);
      const activeRivalName =
        mode === 'whatsapp_rivalry' || mode === 'live'
          ? playerColor === 'w'
            ? rivalry.rivalryBlackName
            : rivalry.rivalryWhiteName
          : mode === 'pass_and_play'
            ? rivalry.rivalryBlackName
            : undefined;

      if (isVsBot) {
        const settled = settleBotGame(profile, {
          mode,
          bot: activeBot,
          result,
          isRated: !rewindUsedRef.current,
          towerFloor: tower.towerFloor,
          towerTrial: tower.towerTrialEnabled,
          round: activeGrandPrixRoundRef.current,
        });
        gains = settled.gains;
        if (gains.grandPrixRound !== null) activeGrandPrixRoundRef.current = null;
        const updatedProfile = settled.profile;
        setProfile(updatedProfile);
        await saveProfile(updatedProfile);
      } else if (isRivalryMode && isRealName(activeRivalName) && finalMoves.length > 0 && !isStranger) {
        const localColor: Color = mode === 'pass_and_play' ? 'w' : playerColor;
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
          ...noteToday(profile, 'games'),
          rivals: nextRivals,
        };
        setProfile(updatedProfile);
        await saveProfile(updatedProfile);
      } else if (mode !== 'analysis' && finalMoves.length > 0) {
        const updatedProfile = noteToday(profile, 'games');
        setProfile(updatedProfile);
        await saveProfile(updatedProfile);
      }

      let shareHashUrl: string | undefined;
      if (mode === 'whatsapp_rivalry') {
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
        });
      }

      const summary: MatchSummary = {
        id: `match_${Date.now()}`,
        dateIso: new Date().toISOString(),
        mode,
        botId: isVsBot ? activeBot.id : null,
        botName:
          mode === 'tower'
            ? `Floor ${tower.towerFloor}: ${activeBot.name}`
            : mode === 'bot'
              ? gains.grandPrixRound
                ? `Tournament ${gains.grandPrixRound}: ${activeBot.name}`
                : activeBot.name
              : mode === 'whatsapp_rivalry'
                ? `${activeRivalName || 'Friend'} (WhatsApp)`
                : mode === 'live'
                  ? `${activeRivalName || 'Friend'} (Live)`
                : mode === 'pass_and_play'
                  ? activeRivalName
                    ? `${activeRivalName} (same phone)`
                    : 'Same phone'
                  : 'Practice board',
        botElo: isVsBot ? activeBot.elo : profile.elo,
        playerColor,
        result,
        resultReason: reason,
        pgn: chess.pgn() || finalMoves.map((m) => m.san).join(' '),
        whiteAccuracy: analytics.whiteAccuracy,
        blackAccuracy: analytics.blackAccuracy,
        ...gains,
        unrated: isVsBot && rewindUsedRef.current,
        totalPlies: finalMoves.length,
        openingName: getCustomStart(finalMoves) ? 'Custom start' : openingName,
        moves: finalMoves,
        towerFloor: mode === 'tower' ? tower.towerFloor : undefined,
        towerTrialId: tower.activeTowerTrial?.id ?? null,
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
      if (mode !== 'live' && !keepsOtherSave(mode)) {
        await clearActiveGame();
        setSavedGame(null);
      }

      setEndView(isPhoneRef.current ? 'card' : 'report');
      setReviewSummary(summary);
      setReplayPly(finalMoves.length);
      setScreen('gameover');
      if (finalMoves.some((m) => m.pending)) void gradeLeftovers(summary);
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
      withBotGrades,
      gradeLeftovers,
      keepsOtherSave,
    ],
  );

  return { finalizeGame, openReview };
}
