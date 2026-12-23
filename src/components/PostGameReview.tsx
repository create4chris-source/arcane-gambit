import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Gold, PieceArt } from './Art';
import { Chess } from 'chess.js';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Copy,
  Crown,
  Film,
  King,
  Play,
  Send,
  Share2,
  Shield,
  Target,
  Trophy,
  X,
} from './icons';
import { GOLD_BUTTON, List, QUIET_BUTTON, Row, Section } from './home/ui';
import { shouldAwardIronmanLaurel } from '../chess/competitiveRules';
import { buildWhatsAppDeepLink, buildWhatsAppShareText } from '../chess/rivalry';
import { getBotById } from '../chess/bots';
import { getPieceFinish } from '../chess/tower';
import {
  CLASSIFICATION_META,
  type MatchSummary,
  type MoveClassification,
  type PieceFinishId,
} from '../chess/types';
import { computeReviewAnalytics, getOwnResult, getResultTitle } from '../chess/review';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';
import { shareOrDownloadBattleCard } from '../services/battleCardExport';

const CLASS_ORDER: MoveClassification[] = [
  'brilliant',
  'great',
  'best',
  'excellent',
  'good',
  'book',
  'inaccuracy',
  'mistake',
  'blunder',
];

/** The board square that stands for a grade. */
const Grade: React.FC<{ of: MoveClassification; className?: string }> = ({ of, className = '' }) => (
  <span
    className={`shrink-0 grid place-items-center font-bold leading-none tabular-nums ${className}`}
    style={{ backgroundColor: CLASSIFICATION_META[of].bgColor, color: CLASSIFICATION_META[of].textColor }}
    aria-hidden="true"
  >
    {CLASSIFICATION_META[of].symbol}
  </span>
);

interface PostGameReviewProps {
  summary: MatchSummary | null;
  hidden?: boolean;
  replayPly: number; // 0 = starting position, 1..N = move index
  highlightCount?: number;
  playerDisplayName?: string;
  grandPrixTrophies?: number;
  equippedFinish?: PieceFinishId;
  onEquipFinish?: (finish: PieceFinishId) => void;
  onAscendTowerFloor?: (nextFloor: number) => void;
  onOpenGrandPrix?: () => void;
  onSetReplayPly: (ply: number) => void;
  onWatchHighlightReel?: () => void;
  mistakeCount: number;
  onPractiseMistakes: () => void;
  onPlayAgain: () => void;
  onPlayFromHere: (fen: string) => void;
  onCloseReview: () => void;
}

export const PostGameReview: React.FC<PostGameReviewProps> = ({
  summary,
  hidden = false,
  replayPly,
  highlightCount = 0,
  playerDisplayName = 'You',
  grandPrixTrophies = 0,
  equippedFinish,
  onEquipFinish,
  onAscendTowerFloor,
  onOpenGrandPrix,
  onSetReplayPly,
  onWatchHighlightReel,
  mistakeCount,
  onPractiseMistakes,
  onPlayAgain,
  onPlayFromHere,
  onCloseReview,
}) => {
  /** On a phone: the sheet is folded down to the move controls. */
  const [onBoard, setOnBoard] = useState(false);
  useEffect(() => setOnBoard(false), [summary?.id]);
  const folded = onBoard && Boolean(summary) && !hidden;
  const foldedRef = useRef<HTMLDivElement>(null);
  // The board moves up to sit above the folded sheet
  useEffect(() => {
    const height = folded ? foldedRef.current?.offsetHeight : 0;
    if (!height) return;
    const { style } = document.documentElement;
    style.setProperty('--review-sheet', `${height}px`);
    return () => void style.removeProperty('--review-sheet');
  }, [folded]);
  const [copiedPgn, setCopiedPgn] = useState(false);
  const [cardShareState, setCardShareState] = useState<'idle' | 'working' | 'done'>('idle');
  const { mounted, shown } = useAnimatedPresence(Boolean(summary) && !hidden, 340);
  const lastSummaryRef = useRef<MatchSummary | null>(summary);
  if (summary) lastSummaryRef.current = summary;
  const activeSummary = summary ?? lastSummaryRef.current;

  const analytics = useMemo(
    () => computeReviewAnalytics(activeSummary?.moves ?? []),
    [activeSummary?.moves],
  );

  const maxCount = useMemo(() => {
    let m = 1;
    for (const c of CLASS_ORDER) {
      m = Math.max(m, analytics.whiteCounts[c], analytics.blackCounts[c]);
    }
    return m;
  }, [analytics]);

  if (!mounted || !activeSummary) return null;

  const activeMove = replayPly > 0 ? activeSummary.moves[replayPly - 1] : null;
  const totalPlies = activeSummary.moves.length;
  const nameOf = (color: 'w' | 'b'): string => {
    const given = color === 'w' ? activeSummary.whiteName : activeSummary.blackName;
    if (given) return given;
    if (activeSummary.botId) return color === activeSummary.playerColor ? 'You' : getBotById(activeSummary.botId).name;
    return color === 'w' ? 'White' : 'Black';
  };
  const isIronmanWin = shouldAwardIronmanLaurel(
    activeSummary.result,
    activeSummary.ironmanTouchMove,
  );

  const handleCopy = () => {
    navigator.clipboard?.writeText(activeSummary.pgn).catch(() => {});
    setCopiedPgn(true);
    setTimeout(() => setCopiedPgn(false), 1800);
  };

  const handleShareBattleCard = async () => {
    if (cardShareState === 'working') return;
    setCardShareState('working');
    try {
      const outcome = await shareOrDownloadBattleCard(
        activeSummary,
        playerDisplayName,
        grandPrixTrophies,
      );
      if (outcome !== 'cancelled') {
        setCardShareState('done');
        setTimeout(() => setCardShareState('idle'), 2000);
        return;
      }
    } catch {
      // ignore export errors
    }
    setCardShareState('idle');
  };

  /** Any step through the game puts the board in view, which the full report covers on a phone. */
  const step = (ply: number) => {
    onSetReplayPly(ply);
    setOnBoard(true);
  };
  const goTo = [
    { label: 'First move', Icon: ChevronsLeft, ply: 0, off: replayPly === 0 },
    { label: 'Previous move', Icon: ChevronLeft, ply: Math.max(0, replayPly - 1), off: replayPly === 0 },
    { label: 'Next move', Icon: ChevronRight, ply: Math.min(totalPlies, replayPly + 1), off: replayPly >= totalPlies },
    { label: 'Final move', Icon: ChevronsRight, ply: totalPlies, off: replayPly >= totalPlies },
  ];
  const controls = (
    <div>
      <input
        type="range"
        min={0}
        max={totalPlies}
        value={replayPly}
        onChange={(e) => step(Number(e.target.value))}
        aria-label="Go to a move"
        style={{ '--at': `${totalPlies ? (replayPly / totalPlies) * 100 : 0}%` } as React.CSSProperties}
        className="ruler block w-full cursor-pointer"
      />
      <div className="mt-2 grid grid-cols-4 gap-2">
        {goTo.map(({ label, Icon, ply, off }) => (
          <button
            key={label}
            type="button"
            onClick={() => step(ply)}
            disabled={off}
            aria-label={label}
            className="min-h-[56px] grid place-items-center slab slab-press text-ivory disabled:opacity-40 enabled:cursor-pointer"
          >
            <Icon className="w-8 h-8" />
          </button>
        ))}
      </div>
    </div>
  );
  const moveNote = activeMove && (
    <div className="slab mb-3 flex items-stretch min-h-[96px] overflow-hidden">
      <Grade of={activeMove.classification} className="medal ml-3 self-center w-14 h-14 text-[26px]" />
      <div className="relative min-w-0 flex-1">
        <div className="absolute inset-0 overflow-y-auto no-scrollbar px-4 py-2.5 flex flex-col">
          <div className="my-auto">
            <p className="text-[18px] font-bold leading-tight text-ivory">
              <span style={{ color: CLASSIFICATION_META[activeMove.classification].color }}>{CLASSIFICATION_META[activeMove.classification].label}</span>{' '}
              <span className="tabular-nums" translate="no">
                {Math.ceil(activeMove.ply / 2)}.{activeMove.color === 'b' ? '..' : ''} {activeMove.san}
              </span>
            </p>
            <p className="mt-0.5 text-[16px] leading-snug text-soft">{activeMove.explanation}</p>
          </div>
        </div>
      </div>
    </div>
  );

  const hereFen = activeMove?.fenAfter ?? activeSummary.moves[0]?.fenBefore;
  const playFromHere = hereFen && replayPly > 0 && !new Chess(hereFen).isGameOver() && (
    <button type="button" onClick={() => onPlayFromHere(hereFen)} data-testid="play-from-here" className={`${QUIET_BUTTON} w-full`}>
      Play from here
    </button>
  );
  const own = getOwnResult(activeSummary);

  return (
    <div
      data-state={shown ? 'open' : 'closed'}
      className={`ui-review-sheet fixed inset-x-0 bottom-0 sm:inset-y-0 sm:left-auto sm:right-0 z-40 w-full sm:w-[420px] sm:h-auto ${onBoard ? '' : 'h-dvh'} page-blue flex flex-col overflow-hidden ${onBoard ? 'short:right-auto short:left-0 short:top-0 short:bottom-auto short:w-[256px]' : ''}`}
      role="dialog"
      aria-label="Review of the game"
      data-testid="post-game-review"
    >
      {onBoard && (
        <div ref={foldedRef} className="roomy:hidden px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] space-y-2.5" data-testid="review-on-board">
          {moveNote || (
            <p className="slab mb-3 min-h-[96px] px-4 grid items-center text-[17px] leading-snug text-soft">The starting position. Tap the right arrow for the first move.</p>
          )}
          {controls}
          <div className="grid grid-flow-col auto-cols-fr gap-2.5">
            <button type="button" onClick={() => setOnBoard(false)} data-testid="review-report" className={QUIET_BUTTON}>
              Back to the report
            </button>
            {playFromHere}
          </div>
        </div>
      )}
      <div className={`shrink-0 pt-[env(safe-area-inset-top)] flex items-center min-h-[92px] pl-3 ${onBoard ? 'fold:hidden' : ''}`}>
        <span
          className="w-20 shrink-0 grid place-items-center"
          aria-hidden="true"
        >
          {own === 'win' ? <Gold of="trophy" className="w-[74px] h-[74px]" /> : <PieceArt type="k" color={activeSummary.playerColor} className="w-20 h-20" />}
        </span>
        <div className="min-w-0 flex-1 px-4 py-3 flex flex-col justify-center">
          <h2 className="font-display text-[26px] font-bold leading-[1.1] text-ivory text-balance">{getResultTitle(activeSummary)}</h2>
          <p className="mt-0.5 text-[16px] leading-snug tabular-nums text-soft">
            {activeSummary.resultReason !== getResultTitle(activeSummary) && activeSummary.resultReason}
            {activeSummary.unrated && <span className="ml-1.5 text-mute">(unrated)</span>}
            {activeSummary.eloDelta !== 0 && (
              <span className={`ml-1.5 font-bold ${activeSummary.eloDelta > 0 ? 'text-win' : 'text-danger-ink'}`}>
                {activeSummary.eloDelta > 0 ? '+' : ''}
                {activeSummary.eloDelta}
              </span>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={onCloseReview}
          aria-label="Close the review"
          className="w-16 min-h-11 shrink-0 grid place-items-center ui-press text-soft hover:text-ivory cursor-pointer -outline-offset-2"
        >
          <X className="w-7 h-7" />
        </button>
      </div>

      <div className={`flex-1 overflow-y-auto overscroll-contain ${onBoard ? 'fold:hidden' : ''}`}>
        {/* One side each */}
        <div className="px-4 pt-2 grid grid-cols-2 gap-3">
          {(['w', 'b'] as const).map((color) => (
            <div key={color} className={`relative min-w-0 px-4 py-4 rounded-[20px] overflow-hidden ${color === 'w' ? 'mark-pale' : 'mark-blue'}`}>
              <PieceArt type="k" color={color} className="absolute -right-3 -bottom-3 w-24 h-24 max-[359px]:hidden" />
              <div className="truncate text-[17px] font-semibold leading-tight">{nameOf(color)}</div>
              <div className="mt-1 text-[40px] font-bold leading-none tabular-nums">
                {(color === 'w' ? analytics.whiteMoves : analytics.blackMoves) === 0
                  ? '–'
                  : `${color === 'w' ? analytics.whiteAccuracy : analytics.blackAccuracy}%`}
              </div>
              <div className="mt-1 text-[15px]">accuracy</div>
            </div>
          ))}
        </div>

        <div className="px-4 py-6 space-y-7 [--gutter:1rem]">
          {(totalPlies > 0 || mistakeCount > 0) && (
            <List>
              {totalPlies > 0 && (
                <li className="roomy:hidden">
                  <ul>
                    <Row onClick={() => step(0)} testId="review-moves" lead={<Gold of="play" />} title="Go through the moves" />
                  </ul>
                </li>
              )}
              {mistakeCount > 0 && (
                <Row
                  onClick={onPractiseMistakes}
                  testId="practise-review-mistakes"
                  lead={<Gold of="target" />}
                  title="Practise your mistakes from this game"
                  trail={mistakeCount}
                />
              )}
              {onWatchHighlightReel && totalPlies > 0 && highlightCount > 0 && (
                <Row
                  onClick={onWatchHighlightReel}
                  testId="watch-highlight-reel-btn"
                  lead={<Gold of="film" />}
                  title="Watch the highlights"
                  detail={highlightCount === 1 ? '1 moment' : `${highlightCount} moments`}
                />
              )}
            </List>
          )}

          <div className="fold:hidden">
            <Section title="Move by move" aside={`${replayPly} / ${totalPlies}`}>
              <div>
                {moveNote}
                {controls}
                {playFromHere}
              </div>
            </Section>
          </div>

          {activeSummary.grandPrixRound && (
            <div data-testid="review-grand-prix-banner">
              <List>
                <Row
                  onClick={onOpenGrandPrix}
                  testId="review-open-grand-prix-btn"
                  lead={activeSummary.grandPrixWonTournament ? <Gold of="crown" /> : <Gold of="trophy" />}
                  title={
                    activeSummary.grandPrixWonTournament
                      ? `You won the tournament. Trophy number ${Math.max(1, activeSummary.grandPrixTrophiesTotal ?? grandPrixTrophies)}`
                      : `Round ${activeSummary.grandPrixRound} of the tournament is done`
                  }
                  detail={
                    activeSummary.grandPrixWonTournament
                      ? 'Your battle cards now carry the champion’s banner.'
                      : `You are number ${activeSummary.grandPrixRank ?? 1} of 6`
                  }
                />
              </List>
            </div>
          )}

          {isIronmanWin && (
            <div data-testid="ironman-laurel-badge">
              <List>
                <Row lead={<Gold of="shield" />} title="Touch-move win" detail="Every piece you touched, you moved." />
              </List>
            </div>
          )}

          {/* What a Tower win unlocked */}
          {activeSummary.mode === 'tower' &&
            activeSummary.result === 'win' &&
            (activeSummary.newlyUnlockedFinish ||
              activeSummary.newlyUnlockedFloor ||
              activeSummary.newlyUnlockedCampaignBadge ||
              activeSummary.newlyUnlockedProfileBorder) &&
            (() => {
              const rewardSpec = activeSummary.newlyUnlockedFinish ? getPieceFinish(activeSummary.newlyUnlockedFinish) : null;
              const isEquipped = Boolean(rewardSpec && equippedFinish === rewardSpec.id);
              return (
                <div data-testid="tower-victory-reward">
                  <Section
                    title={`Floor ${activeSummary.towerFloor} beaten`}
                    note={activeSummary.newlyUnlockedFloor ? `Floor ${activeSummary.newlyUnlockedFloor} is open.` : undefined}
                  >
                    <List>
                      {(activeSummary.newlyUnlockedCampaignBadge || activeSummary.newlyUnlockedProfileBorder) && (
                        <Row
                          testId="campaign-completion-reward"
                          lead={<Gold of="crown" />}
                          title="You beat the whole Tower"
                          detail={
                            activeSummary.newlyUnlockedProfileBorder
                              ? 'Your profile now has a gold border.'
                              : 'The Tower badge is on your profile.'
                          }
                        />
                      )}
                      {rewardSpec && (
                        <Row
                          onClick={onEquipFinish ? () => onEquipFinish(rewardSpec.id) : undefined}
                          selected={isEquipped}
                          lead={<span className="keep w-11 h-11 rounded-full" style={{ background: rewardSpec.swatchGradient }} />}
                          title={<>New 3D pieces: {rewardSpec.name}</>}
                          detail={rewardSpec.subtitle}
                          trail={onEquipFinish ? (isEquipped ? 'In use' : 'Use them') : undefined}
                        />
                      )}
                    </List>
                  </Section>
                </div>
              );
            })()}

        {/* Only the player who made the last move still has it to send */}
        {activeSummary.mode === 'whatsapp_rivalry' &&
          activeSummary.shareHashUrl &&
          activeSummary.moves[activeSummary.moves.length - 1]?.color === activeSummary.playerColor && (() => {
          const lastMove = activeSummary.moves[activeSummary.moves.length - 1] ?? null;
          const senderName =
            activeSummary.playerColor === 'w'
              ? activeSummary.whiteName || 'You'
              : activeSummary.blackName || 'You';
          const receiverName =
            activeSummary.playerColor === 'w'
              ? activeSummary.blackName || 'Friend'
              : activeSummary.whiteName || 'Friend';
          const shareText = buildWhatsAppShareText({
            senderName,
            receiverName,
            lastMoveSan: lastMove?.san ?? null,
            moveNumber: lastMove ? Math.ceil(lastMove.ply / 2) : undefined,
            classification: lastMove?.classification,
            isGameOver: true,
            resultReason: activeSummary.resultReason,
            url: activeSummary.shareHashUrl,
          });
          const waHref = buildWhatsAppDeepLink(shareText);
          const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

          return (
            <div>
              <p className="text-[17px] font-semibold leading-snug text-ivory">Send the last move to {receiverName}</p>
              <p className="text-[15px] text-mute">So the game ends on their phone too.</p>
              <button
                type="button"
                onClick={() => {
                  if (!canShare) return void window.open(waHref, '_blank', 'noopener');
                  navigator
                    .share({
                      title: `Arcane Gambit · ${activeSummary.whiteName ?? 'White'} vs ${activeSummary.blackName ?? 'Black'}`,
                      text: shareText.replace(`\n${activeSummary.shareHashUrl}`, ''),
                      url: activeSummary.shareHashUrl,
                    })
                    .catch(() => {});
                }}
                className={`${QUIET_BUTTON} mt-3 w-full`}
              >
                <Send className="w-6 h-6" />
                <span>Send on WhatsApp</span>
              </button>
            </div>
          );
        })()}

          <Section title="How good the moves were">
            <ul className="space-y-1">
              {CLASS_ORDER.map((cls) => {
                const meta = CLASSIFICATION_META[cls];
                const counts = [analytics.whiteCounts[cls], analytics.blackCounts[cls]];
                return (
                  <li key={cls} className="grid grid-cols-[2rem_1fr_8.5rem_1fr_2rem] items-center gap-2 text-[16px]">
                    <span className="text-right font-bold tabular-nums text-ivory" aria-label={`White ${counts[0]}`}>
                      {counts[0]}
                    </span>
                    <span className="h-2.5 rounded-full overflow-hidden bg-[#050a1b]" aria-hidden="true">
                      <span className="block h-full origin-right" style={{ transform: `scaleX(${counts[0] / maxCount})`, backgroundColor: meta.color }} />
                    </span>
                    <span className="flex items-center justify-center gap-2 leading-7 whitespace-nowrap text-soft">
                      <span className="font-bold" style={{ color: meta.color }} aria-hidden="true">
                        {meta.symbol}
                      </span>
                      {meta.label}
                    </span>
                    <span className="h-2.5 rounded-full overflow-hidden bg-[#050a1b]" aria-hidden="true">
                      <span className="block h-full origin-left" style={{ transform: `scaleX(${counts[1] / maxCount})`, backgroundColor: meta.color }} />
                    </span>
                    <span className="font-bold tabular-nums text-ivory" aria-label={`Black ${counts[1]}`}>
                      {counts[1]}
                    </span>
                  </li>
                );
              })}
            </ul>
          </Section>

          {analytics.turningPoints.length > 0 && (
            <Section title="Moments that decided it">
              <List>
                {analytics.turningPoints.map((tp) => (
                  <Row
                    key={tp.ply}
                    onClick={() => step(tp.ply)}
                    selected={replayPly === tp.ply}
                    lead={<Grade of={tp.classification} className="medal w-12 h-12 text-[23px]" />}
                    title={
                      <span className="tabular-nums" translate="no">
                        {tp.moveNumber}.{tp.color === 'b' ? '..' : ''} {tp.san}
                      </span>
                    }
                    detail={tp.explanation}
                  />
                ))}
              </List>
            </Section>
          )}
        </div>
      </div>

      <div className={`shrink-0 px-3 pt-2 pb-[max(0.875rem,env(safe-area-inset-bottom))] flex items-stretch gap-2.5 ${onBoard ? 'fold:hidden' : ''}`}>
        <button
          type="button"
          onClick={handleShareBattleCard}
          data-testid="share-battle-card-btn"
          className="slab slab-press min-w-[68px] px-2 min-h-[58px] flex flex-col items-center justify-center gap-1 text-ivory text-[14px] font-semibold leading-none cursor-pointer -outline-offset-2"
        >
          {cardShareState === 'done' ? <Check className="w-6 h-6 text-win" /> : <Share2 className="w-6 h-6" />}
          <span>{cardShareState === 'working' ? 'Saving…' : cardShareState === 'done' ? 'Saved' : 'Share'}</span>
        </button>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copiedPgn ? 'Copied' : 'Copy the moves (PGN)'}
          className="slab slab-press min-w-[68px] px-2 min-h-[58px] flex flex-col items-center justify-center gap-1 text-ivory text-[14px] font-semibold leading-none cursor-pointer -outline-offset-2"
        >
          {copiedPgn ? <Check className="w-6 h-6 text-win" /> : <Copy className="w-6 h-6" />}
          <span aria-hidden="true">{copiedPgn ? 'Copied' : 'PGN'}</span>
        </button>
        {activeSummary.mode === 'tower' &&
        activeSummary.result === 'win' &&
        activeSummary.towerFloor &&
        activeSummary.towerFloor < 6 &&
        onAscendTowerFloor ? (
          <button type="button" data-start="true" onClick={() => onAscendTowerFloor(activeSummary.towerFloor! + 1)} className={`${GOLD_BUTTON} flex-1`}>
            <span>{`Go to floor ${activeSummary.towerFloor + 1}`}</span>
            <ArrowRight className="w-6 h-6" />
          </button>
        ) : (
          <button type="button" data-start="true" onClick={onPlayAgain} className={`${GOLD_BUTTON} flex-1`}>
            Play again
          </button>
        )}
      </div>
    </div>
  );
};
