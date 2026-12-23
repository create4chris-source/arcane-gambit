import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Copy,
  Check,
  Crown,
  Film,
  Play,
  RotateCcw,
  Send,
  Share2,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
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

const Side: React.FC<{ color: 'w' | 'b' }> = ({ color }) => (
  <span
    role="img"
    aria-label={color === 'w' ? 'White' : 'Black'}
    className={`inline-block w-3 h-3 shrink-0 rounded-full ring-1 ring-white/40 ${color === 'w' ? 'bg-[#F4EFE6]' : 'bg-[#0B0D14]'}`}
  />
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
    const stage = document.querySelector('[data-board-stage]');
    const below = stage ? window.innerHeight - stage.getBoundingClientRect().bottom : 0;
    const { style } = document.documentElement;
    style.setProperty('--review-sheet', `${Math.max(0, height - below)}px`);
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
  const controls = (
    <>
          <input
            type="range"
            min={0}
            max={totalPlies}
            value={replayPly}
            onChange={(e) => step(Number(e.target.value))}
            aria-label="Go to a move"
            className="w-full accent-[#D4AF37] cursor-pointer"
          />

          <div className="grid grid-cols-4 gap-1.5">
            <button
              type="button"
              onClick={() => step(0)}
              disabled={replayPly === 0}
              aria-label="First move"
              className="ui-press min-h-[44px] flex items-center justify-center rounded-lg bg-[#1A1F2E] hover:bg-[#232A3E] text-[#F3EFE6] disabled:opacity-40 cursor-pointer"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => step(Math.max(0, replayPly - 1))}
              disabled={replayPly === 0}
              aria-label="Previous move"
              className="ui-press min-h-[44px] flex items-center justify-center rounded-lg bg-[#1A1F2E] hover:bg-[#232A3E] text-[#F3EFE6] disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => step(Math.min(totalPlies, replayPly + 1))}
              disabled={replayPly >= totalPlies}
              aria-label="Next move"
              className="ui-press min-h-[44px] flex items-center justify-center rounded-lg bg-[#1A1F2E] hover:bg-[#232A3E] text-[#F3EFE6] disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => step(totalPlies)}
              disabled={replayPly >= totalPlies}
              aria-label="Final move"
              className="ui-press min-h-[44px] flex items-center justify-center rounded-lg bg-[#1A1F2E] hover:bg-[#232A3E] text-[#F3EFE6] disabled:opacity-40 cursor-pointer"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>
    </>
  );
  const moveNote = activeMove && (
    <div className="text-[13px]">
              <div className="flex items-center gap-2">
                <span
                  className="inline-flex items-center justify-center w-5 h-5 rounded-full font-mono-chess text-[10px] font-bold"
                  style={{
                    backgroundColor: CLASSIFICATION_META[activeMove.classification].bgColor,
                    color: CLASSIFICATION_META[activeMove.classification].textColor,
                  }}
                >
                  {CLASSIFICATION_META[activeMove.classification].symbol}
                </span>
                <span className="font-mono-chess font-semibold text-[#F3EFE6]">
                  {Math.ceil(activeMove.ply / 2)}.{activeMove.color === 'b' ? '..' : ''} {activeMove.san}
                </span>
                <span
                  className="font-medium"
                  style={{ color: CLASSIFICATION_META[activeMove.classification].color }}
                >
                  {CLASSIFICATION_META[activeMove.classification].label}
                </span>
              </div>
              <p className="mt-1 text-[#A9B1C2] leading-relaxed">{activeMove.explanation}</p>
            </div>
  );

  const hereFen = activeMove?.fenAfter ?? activeSummary.moves[0]?.fenBefore;
  const playFromHere = hereFen && replayPly > 0 && !new Chess(hereFen).isGameOver() && (
    <button
      type="button"
      onClick={() => onPlayFromHere(hereFen)}
      data-testid="play-from-here"
      className="ui-press flex-1 w-full min-h-[44px] px-3 rounded-xl bg-[#2A3249] hover:bg-[#343C52] text-[14px] font-semibold text-[#F4EFE6] cursor-pointer"
    >
      Play from here
    </button>
  );

  return (
    <div
      data-state={shown ? 'open' : 'closed'}
      className={`ui-review-sheet fixed inset-x-0 bottom-0 sm:inset-auto sm:right-4 sm:top-4 sm:bottom-4 z-40 w-full sm:w-[400px] max-h-[72vh] sm:max-h-none flex flex-col rounded-t-3xl sm:rounded-2xl bg-[#141824] border border-[#D4AF37]/30 shadow-2xl overflow-hidden ${onBoard ? 'short:right-auto short:left-[max(0.5rem,env(safe-area-inset-left))] short:top-2 short:bottom-auto short:w-[248px]' : ''}`}
      role="dialog"
      aria-label="Review of the game"
      data-testid="post-game-review"
    >
      {onBoard && (
        <div ref={foldedRef} className="roomy:hidden px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] space-y-2" data-testid="review-on-board">
          <div className="h-[64px] overflow-y-auto">{moveNote || <p className="text-[13px] text-[#A9B1C2]">The starting position. Tap the right arrow for the first move.</p>}</div>
          {controls}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOnBoard(false)}
              data-testid="review-report"
              className="ui-press flex-1 min-h-[44px] rounded-xl text-[14px] font-semibold text-[#F0D27A] cursor-pointer"
            >
              Back to the report
            </button>
            {playFromHere}
          </div>
        </div>
      )}
      {/* Header Banner */}
      <div className={`flex items-center justify-between px-4 py-3.5 bg-[#0F131E] border-b border-white/10 ${onBoard ? 'fold:hidden' : ''}`}>
        <div className="flex items-center gap-2.5">
          <Trophy
            className={`w-5 h-5 ${
              getOwnResult(activeSummary) === 'win'
                ? 'text-[#D4AF37]'
                : activeSummary.result === 'draw'
                  ? 'text-[#F0C15C]'
                  : 'text-[#A9B1C2]'
            }`}
          />
          <div>
            <h2 className="font-display text-base font-bold text-[#F3EFE6]">
              {getResultTitle(activeSummary)}
            </h2>
            <p className="text-xs text-[#A9B1C2]">
              {activeSummary.resultReason !== getResultTitle(activeSummary) && activeSummary.resultReason}
              {activeSummary.unrated && (
                <span className="ml-1 text-[#9AA3B5]">(unrated)</span>
              )}
              {activeSummary.eloDelta !== 0 && (
                <span
                  className={`ml-1.5 font-mono-chess font-semibold ${
                    activeSummary.eloDelta > 0 ? 'text-[#96BC4B]' : 'text-[#CA3431]'
                  }`}
                >
                  {activeSummary.eloDelta > 0 ? '+' : ''}{activeSummary.eloDelta}
                </span>
              )}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onCloseReview}
          aria-label="Close the review"
          className="ui-press min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#A9B1C2] hover:text-white hover:bg-white/10 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Review Content */}
      <div className={`flex-1 overflow-y-auto p-4 space-y-4 ${onBoard ? 'fold:hidden' : ''}`}>
        {/* Tournament round or trophy */}
        {activeSummary.grandPrixRound && (
          <div
            data-testid="review-grand-prix-banner"
            className={`p-3.5 rounded-2xl border space-y-2.5 ${
              activeSummary.grandPrixWonTournament
                ? 'bg-gradient-to-br from-[#2B220F] via-[#1C1A16] to-[#141824] border-[#F7DF84]/70'
                : 'bg-gradient-to-br from-[#1C1A12] to-[#141824] border-[#D4AF37]/45'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#D4AF37]/20 ring-1 ring-[#D4AF37]/55 flex items-center justify-center shrink-0">
                {activeSummary.grandPrixWonTournament ? (
                  <Crown className="w-5 h-5 text-[#F7DF84]" />
                ) : (
                  <Trophy className="w-4 h-4 text-[#D4AF37]" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-display font-bold text-[#F7DF84] tracking-wide truncate">
                  {activeSummary.grandPrixWonTournament
                    ? `You won the tournament. Trophy number ${Math.max(1, activeSummary.grandPrixTrophiesTotal ?? grandPrixTrophies)}`
                    : `Round ${activeSummary.grandPrixRound} of the tournament is done`}
                </div>
                <div className="text-[12px] text-[#CBD3E1] tabular-nums">
                  {activeSummary.grandPrixWonTournament
                    ? 'Your battle cards now carry the champion’s banner.'
                    : `You are number ${activeSummary.grandPrixRank ?? 1} of 6`}
                </div>
              </div>
            </div>

            {onOpenGrandPrix && (
              <button
                type="button"
                data-testid="review-open-grand-prix-btn"
                onClick={onOpenGrandPrix}
                className="ui-press w-full min-h-[44px] px-3.5 rounded-xl bg-[#D4AF37] hover:bg-[#E8C967] text-[#0B0D14] font-bold text-[13px] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Trophy className="w-4 h-4" />
                <span>See the table</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {/* Won with the touch-move rule on */}
        {isIronmanWin && (
          <div
            data-testid="ironman-laurel-badge"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-[#231D11] via-[#1B2030] to-[#231D11] ring-1 ring-[#D4AF37]/55"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <svg
                viewBox="0 0 36 36"
                className="w-8 h-8 shrink-0"
                aria-hidden="true"
              >
                <path
                  d="M15 29C7.5 26 5.5 18 8.5 9.5M21 29C28.5 26 30.5 18 27.5 9.5"
                  fill="none"
                  stroke="#E8C967"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <ellipse cx="9.5" cy="22" rx="3.4" ry="1.6" transform="rotate(-24 9.5 22)" fill="#D4AF37" />
                <ellipse cx="7.5" cy="16.5" rx="3.4" ry="1.6" transform="rotate(-6 7.5 16.5)" fill="#E8C967" />
                <ellipse cx="9" cy="11.5" rx="3.2" ry="1.5" transform="rotate(22 9 11.5)" fill="#F5DC87" />
                <ellipse cx="26.5" cy="22" rx="3.4" ry="1.6" transform="rotate(24 26.5 22)" fill="#D4AF37" />
                <ellipse cx="28.5" cy="16.5" rx="3.4" ry="1.6" transform="rotate(6 28.5 16.5)" fill="#E8C967" />
                <ellipse cx="27" cy="11.5" rx="3.2" ry="1.5" transform="rotate(-22 27 11.5)" fill="#F5DC87" />
                <polygon
                  points="18,9 23.5,12.2 22.8,20.5 18,24.5 13.2,20.5 12.5,12.2"
                  fill="#242A3B"
                  stroke="#F5DC87"
                  strokeWidth="1.5"
                />
              </svg>
              <div className="min-w-0">
                <div className="text-[13px] font-bold text-[#F5DC87]">Touch-move win</div>
                <div className="text-[12px] text-[#CBD3E1]">Every piece you touched, you moved.</div>
              </div>
            </div>
          </div>
        )}

        {/* What a Tower win unlocked */}
        {activeSummary.mode === 'tower' &&
          activeSummary.result === 'win' &&
          (activeSummary.newlyUnlockedFinish ||
            activeSummary.newlyUnlockedFloor ||
            activeSummary.newlyUnlockedCampaignBadge ||
            activeSummary.newlyUnlockedProfileBorder) && (() => {
            const rewardSpec = activeSummary.newlyUnlockedFinish
              ? getPieceFinish(activeSummary.newlyUnlockedFinish)
              : null;
            const isEquipped = Boolean(rewardSpec && equippedFinish === rewardSpec.id);
            return (
              <div
                data-testid="tower-victory-reward"
                className="p-3.5 rounded-2xl bg-gradient-to-br from-[#1C2236] to-[#111524] border border-[#D4AF37]/45 space-y-2.5"
              >
                <div className="flex items-center gap-2 text-[14px] font-semibold text-[#F6D365]">
                  <Sparkles className="w-4 h-4 text-[#D4AF37] shrink-0" />
                  <span>
                    {activeSummary.newlyUnlockedFloor
                      ? `Floor ${activeSummary.towerFloor} beaten. Floor ${activeSummary.newlyUnlockedFloor} is open.`
                      : `Floor ${activeSummary.towerFloor} beaten`}
                  </span>
                </div>

                {(activeSummary.newlyUnlockedCampaignBadge ||
                  activeSummary.newlyUnlockedProfileBorder) && (
                  <div
                    data-testid="campaign-completion-reward"
                    className="flex items-center gap-2.5 p-2.5 rounded-xl bg-gradient-to-r from-[#241B3E]/90 to-[#2B1F0B]/90 border border-[#F6D365]/55"
                  >
                    <Crown className="w-5 h-5 text-[#F6D365] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-[#F6D365]">You beat the whole Tower</div>
                      <div className="text-[12px] text-[#D6DBE6]/90">
                        {activeSummary.newlyUnlockedProfileBorder
                          ? 'Your profile now has a gold border.'
                          : 'The Tower badge is on your profile.'}
                      </div>
                    </div>
                  </div>
                )}

                {rewardSpec && (
                  <div className="flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-9 h-9 rounded-full border border-white/25 shrink-0 shadow-md"
                        style={{ background: rewardSpec.swatchGradient }}
                      />
                      <div className="min-w-0">
                        <div className="text-[13px] font-semibold text-[#F3EFE6]">New 3D pieces: {rewardSpec.name}</div>
                        <div className="text-[12px] text-[#A9B1C2]">
                          {rewardSpec.subtitle}
                        </div>
                      </div>
                    </div>

                    {onEquipFinish && (
                      <button
                        type="button"
                        onClick={() => onEquipFinish(rewardSpec.id)}
                        className={`ui-press min-h-[44px] px-3 rounded-xl text-xs font-semibold shrink-0 whitespace-nowrap cursor-pointer ${
                          isEquipped
                            ? 'bg-[#96BC4B]/20 text-[#C7E78B] border border-[#96BC4B]/45'
                            : 'bg-[#D4AF37] hover:bg-[#E8C967] text-[#0B0D14]'
                        }`}
                      >
                        {isEquipped ? 'In use' : 'Use them'}
                      </button>
                    )}
                  </div>
                )}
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
            <div className="p-3 rounded-xl bg-[#0F131E] border border-[#D4AF37]/35 flex items-center justify-between gap-2.5">
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-[#F3EFE6]">Send the last move to {receiverName}</div>
                <div className="text-[12px] text-[#A9B1C2]">So the game ends on their phone too.</div>
              </div>
              {canShare ? (
                <button
                  type="button"
                  onClick={() => {
                    navigator
                      .share({
                        title: `Arcane Gambit · ${activeSummary.whiteName ?? 'White'} vs ${activeSummary.blackName ?? 'Black'}`,
                        text: shareText.replace(`\n${activeSummary.shareHashUrl}`, ''),
                        url: activeSummary.shareHashUrl,
                      })
                      .catch(() => {});
                  }}
                  className="ui-press min-h-[44px] px-3 rounded-xl bg-[#D4AF37] hover:bg-[#E8C967] text-[#0B0D14] text-xs font-bold inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5 shrink-0" />
                  <span>Send on WhatsApp</span>
                </button>
              ) : (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ui-press min-h-[44px] px-3 rounded-xl bg-[#D4AF37] hover:bg-[#E8C967] text-[#0B0D14] text-xs font-bold inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5 shrink-0" />
                  <span>Send on WhatsApp</span>
                </a>
              )}
            </div>
          );
        })()}

        <div className="grid grid-cols-2 gap-2.5">
          {(['w', 'b'] as const).map((color) => (
            <div key={color} className="min-w-0 p-3 rounded-xl bg-[#0F131E] border border-white/8 text-center">
              <div className="flex items-center justify-center gap-1.5 text-[13px] text-[#A9B1C2]">
                <Side color={color} />
                <span className="truncate">{nameOf(color)}</span>
              </div>
              <div className="mt-1 font-mono-chess text-2xl font-bold text-[#F3EFE6]">
                {(color === 'w' ? analytics.whiteMoves : analytics.blackMoves) === 0
                  ? '–'
                  : `${color === 'w' ? analytics.whiteAccuracy : analytics.blackAccuracy}%`}
              </div>
              <div className="text-[12px] text-[#A9B1C2]">accuracy</div>
            </div>
          ))}
        </div>

        {/* Replay Scrubber (high-frequency board stepping remains instant / zero artificial delay) */}
        <div className="p-3 rounded-xl bg-[#0F131E] border border-white/8 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#F3EFE6]">Move by move</span>
            <span className="font-mono-chess text-[#D4AF37]">
              {replayPly} / {totalPlies}
            </span>
          </div>

          <div className="fold:hidden space-y-2.5">{controls}</div>
          {totalPlies > 0 && (
            <button
              type="button"
              onClick={() => step(0)}
              data-testid="review-moves"
              className="ui-press roomy:hidden w-full min-h-[48px] px-4 rounded-xl bg-[#2A3249] hover:bg-[#343C52] text-[#F4EFE6] text-[15px] font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 text-[#F0D27A]" aria-hidden="true" /> Go through the moves
            </button>
          )}

          {onWatchHighlightReel && totalPlies > 0 && highlightCount > 0 && (
            <button
              type="button"
              onClick={onWatchHighlightReel}
              data-testid="watch-highlight-reel-btn"
              className="ui-press w-full min-h-[44px] px-3.5 rounded-xl bg-gradient-to-r from-[#262013] via-[#1E2336] to-[#262013] hover:from-[#302715] hover:to-[#302715] border border-[#D4AF37]/45 text-[#F5DC87] text-[13px] font-semibold flex items-center justify-between gap-2 cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <Film className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <span className="text-left">Watch the highlights</span>
              </span>
              <span className="text-[12px] text-[#D4AF37] tabular-nums whitespace-nowrap shrink-0">
                {highlightCount === 1 ? '1 moment' : `${highlightCount} moments`}
              </span>
            </button>
          )}

          {mistakeCount > 0 && (
            <button
              type="button"
              onClick={onPractiseMistakes}
              data-testid="practise-review-mistakes"
              className="ui-press w-full min-h-[44px] px-3.5 rounded-xl bg-[#1A1F2E] hover:bg-[#232A3E] ring-1 ring-[#34D399]/40 text-[#A7F3D0] text-[13px] font-semibold flex items-center justify-between gap-2 cursor-pointer"
            >
              <span className="truncate">Practise your mistakes from this game</span>
              <span className="tabular-nums shrink-0">{mistakeCount}</span>
            </button>
          )}

          <div className="fold:hidden space-y-2.5">
            {moveNote}
            {playFromHere}
          </div>
        </div>

        {/* How good the moves were Chart (GPU scaleX bars — zero width animation) */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <Side color="w" />
            <h3 className="text-xs font-semibold text-[#A9B1C2]">How good the moves were</h3>
            <Side color="b" />
          </div>
          <div className="space-y-1.5">
            {CLASS_ORDER.map((cls) => {
              const meta = CLASSIFICATION_META[cls];
              const wCount = analytics.whiteCounts[cls];
              const bCount = analytics.blackCounts[cls];
              return (
                <div key={cls} className="grid grid-cols-12 items-center gap-2 text-xs">
                  <span className="col-span-2 text-right font-mono-chess text-[#F3EFE6]">
                    {wCount}
                  </span>
                  <div className="col-span-2 h-2 rounded-full bg-white/6 overflow-hidden">
                    <div
                      className="w-full h-full rounded-full origin-right ui-segmented-pill"
                      style={{
                        transform: `scaleX(${wCount / maxCount})`,
                        backgroundColor: meta.color,
                      }}
                    />
                  </div>
                  <div className="col-span-4 flex items-center justify-center gap-1 text-[12px] whitespace-nowrap">
                    <span className="font-mono-chess font-bold" style={{ color: meta.color }}>
                      {meta.symbol}
                    </span>
                    <span className="text-[#A9B1C2]">{meta.label}</span>
                  </div>
                  <div className="col-span-2 h-2 rounded-full bg-white/6 overflow-hidden">
                    <div
                      className="w-full h-full rounded-full origin-left ui-segmented-pill"
                      style={{
                        transform: `scaleX(${bCount / maxCount})`,
                        backgroundColor: meta.color,
                      }}
                    />
                  </div>
                  <span className="col-span-2 font-mono-chess text-[#F3EFE6]">
                    {bCount}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Moments that decided it */}
        {analytics.turningPoints.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold text-[#A9B1C2] mb-2">
              Moments that decided it
            </h3>
            <div className="space-y-1.5">
              {analytics.turningPoints.map((tp) => {
                const meta = CLASSIFICATION_META[tp.classification];
                return (
                  <button
                    key={tp.ply}
                    type="button"
                    onClick={() => step(tp.ply)}
                    className={`ui-press w-full text-left p-2.5 rounded-xl border cursor-pointer ${
                      replayPly === tp.ply
                        ? 'bg-[#1D2436] border-[#D4AF37]/50'
                        : 'bg-[#0F131E] border-white/8 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono-chess font-semibold text-[#F3EFE6]">
                        {tp.moveNumber}.{tp.color === 'b' ? '..' : ''} {tp.san}
                      </span>
                      <span className="font-semibold" style={{ color: meta.color }}>
                        {meta.label} ({meta.symbol})
                      </span>
                    </div>
                    <p className="text-[12px] text-[#A9B1C2] mt-0.5 line-clamp-2">
                      {tp.explanation}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Footer CTAs */}
      <div className={`p-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] bg-[#0F131E] border-t border-white/10 flex flex-wrap items-center gap-2 ${onBoard ? 'fold:hidden' : ''}`}>
        <button
          type="button"
          onClick={handleShareBattleCard}
          data-testid="share-battle-card-btn"
          className="ui-press flex-auto justify-center min-h-[48px] px-3 rounded-xl bg-[#1A1F2E] hover:bg-[#232A3E] border border-[#D4AF37]/30 text-xs font-semibold text-[#F5DC87] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          {cardShareState === 'done' ? (
            <Check className="w-4 h-4 text-[#34D399]" />
          ) : (
            <Share2 className="w-4 h-4 text-[#D4AF37]" />
          )}
          <span>
            {cardShareState === 'working'
              ? 'Saving…'
              : cardShareState === 'done'
                ? 'Saved'
                : 'Share'}
          </span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          aria-label={copiedPgn ? 'Copied' : 'Copy the moves (PGN)'}
          className="ui-press flex-auto justify-center min-h-[48px] px-3 rounded-xl bg-[#1A1F2E] hover:bg-[#232A3E] border border-white/10 text-xs font-medium text-[#F3EFE6] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          {copiedPgn ? <Check className="w-4 h-4 text-[#96BC4B]" /> : <Copy className="w-4 h-4" />}
          <span aria-hidden="true">{copiedPgn ? 'Copied' : 'PGN'}</span>
        </button>

        {activeSummary.mode === 'tower' &&
        activeSummary.result === 'win' &&
        activeSummary.towerFloor &&
        activeSummary.towerFloor < 6 &&
        onAscendTowerFloor ? (
          <button
            type="button"
            data-start="true"
            onClick={() => onAscendTowerFloor(activeSummary.towerFloor! + 1)}
            className="ui-press flex-[1000_1_auto] min-h-[48px] px-4 rounded-xl bg-[#D4AF37] hover:bg-[#E8C967] text-[#0B0D14] font-semibold text-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <span>{`Go to floor ${activeSummary.towerFloor + 1}`}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            data-start="true"
            onClick={onPlayAgain}
            className="ui-press flex-[1000_1_auto] min-h-[48px] px-4 rounded-xl bg-[#D4AF37] hover:bg-[#E8C967] text-[#0B0D14] font-semibold text-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Play again</span>
          </button>
        )}
      </div>
    </div>
  );
};
