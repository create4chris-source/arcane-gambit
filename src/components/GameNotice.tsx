import type { Color, Square } from 'chess.js';
import { winsText } from '../chess/rivalry';
import type {
  BotTier,
  CriticalPositionHint,
  EvaluatedMove,
  GameMode,
  LastMoveVisual,
  MatchSummary,
  PlayerProfile,
  PremoveSpec,
  TacticalMotif,
} from '../chess/types';
import type { useHighlightReel } from '../hooks/useHighlightReel';
import type { AppScreenState } from '../hooks/usePuzzleSession';
import type { useVoiceCommand } from '../hooks/useVoiceCommand';
import type { useWhatsAppRivalry } from '../hooks/useWhatsAppRivalry';
import { CheckmateNotice } from './CheckmateCinematic';
import { Notice } from './GameParts';
import { AlertTriangle, Crosshair, Lightbulb, Lock, Swords, Timer } from './icons';
import { VoiceCommandHud } from './VoiceCommandHud';

interface GameNoticeDeps {
  displayedLastMove: LastMoveVisual | null;
  screen: AppScreenState;
  mode: GameMode;
  playerColor: Color;
  moves: EvaluatedMove[];
  activeBot: BotTier;
  rivalry: ReturnType<typeof useWhatsAppRivalry>;
  reviewSummary: MatchSummary | null;
  highlightReel: ReturnType<typeof useHighlightReel>;
  displayedFen: string;
  latestMove: EvaluatedMove | null;
  voiceCommand: ReturnType<typeof useVoiceCommand>;
  helpNote: string | null;
  queuedPremove: PremoveSpec | null;
  touchMoveLockedSquare: Square | null;
  enPassantBannerVisible: boolean;
  shownMotif: TacticalMotif | null;
  motifBannerVisible: boolean;
  criticalHint: CriticalPositionHint | null;
  profile: PlayerProfile;
}

/** The news above the board, and how a checkmate is announced. */
export function gameNotice({
  displayedLastMove,
  screen,
  mode,
  playerColor,
  moves,
  activeBot,
  rivalry,
  reviewSummary,
  highlightReel,
  displayedFen,
  latestMove,
  voiceCommand,
  helpNote,
  queuedPremove,
  touchMoveLockedSquare,
  enPassantBannerVisible,
  shownMotif,
  motifBannerVisible,
  criticalHint,
  profile,
}: GameNoticeDeps) {
  const mateWinner = displayedLastMove?.color ?? 'w';
  const hasOwnSide = screen !== 'playing' || (mode !== 'pass_and_play' && mode !== 'analysis');
  const mateTone: 'win' | 'loss' = hasOwnSide && screen === 'playing' && mateWinner !== playerColor ? 'loss' : 'win';
  const mateHeadline =
    screen === 'playing' && hasOwnSide
      ? mateWinner === playerColor
        ? `You win in ${Math.ceil(moves.length / 2)} moves`
        : winsText(
            mode === 'bot' || mode === 'tower'
              ? activeBot.name
              : mateWinner === 'w'
                ? rivalry.rivalryWhiteName
                : rivalry.rivalryBlackName,
          )
      : screen === 'playing' && mode === 'pass_and_play'
        ? winsText(mateWinner === 'w' ? rivalry.rivalryWhiteName : rivalry.rivalryBlackName)
        : screen === 'playing'
          ? `${mateWinner === 'w' ? 'White' : 'Black'} wins`
          : 'Well done';
  const isLive = screen === 'playing' && !reviewSummary && !highlightReel.isPlaying;
  const mateKey =
    screen !== 'title' && !reviewSummary && !highlightReel.isPlaying && displayedLastMove?.isCheckmate ? displayedFen : null;
  /** One piece of news at a time, the most pressing first. It stands in the strip above the board. */
  const notice = mateKey ? (
    <CheckmateNotice key={mateKey} tone={mateTone} move={latestMove?.isCheckmate ? latestMove.san : ''} headline={mateHeadline} />
  ) : isLive && (voiceCommand.isListening || voiceCommand.feedbackMessage) ? (
    <VoiceCommandHud
      isListening={voiceCommand.isListening}
      liveTranscript={voiceCommand.liveTranscript}
      feedbackTone={voiceCommand.feedbackTone}
      feedbackMessage={voiceCommand.feedbackMessage}
      onStopListening={() => voiceCommand.stopListening(false)}
    />
  ) : helpNote && screen === 'playing' ? (
    <Notice icon={Lightbulb}>{helpNote}</Notice>
  ) : isLive && queuedPremove ? (
    <Notice icon={Timer} tint="#FDA4AF" testId="premove-queued-pill">
      Next: {queuedPremove.from} to {queuedPremove.to}. Tap to cancel
    </Notice>
  ) : isLive && touchMoveLockedSquare ? (
    <Notice icon={Lock} testId="touch-move-lock-pill">
      You must move the piece on {touchMoveLockedSquare}
    </Notice>
  ) : !reviewSummary && !highlightReel.isPlaying && enPassantBannerVisible && screen !== 'title' ? (
    <Notice icon={Swords} testId="en-passant-banner">
      En passant
    </Notice>
  ) : !reviewSummary && shownMotif && motifBannerVisible && screen !== 'title' ? (
    <Notice
      icon={shownMotif.type === 'absolute_pin' || shownMotif.type === 'skewer' ? Crosshair : Swords}
      testId="tactical-motif-banner"
    >
      {shownMotif.label}
    </Notice>
  ) : isLive && criticalHint?.isCritical && profile.preferences.guidedPlayMode !== 'off' ? (
    <Notice icon={AlertTriangle} testId="critical-position-pill">
      Important moment. Take your time
    </Notice>
  ) : null;

  return { notice, mateKey, mateTone };
}
