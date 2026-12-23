import type { Square } from 'chess.js';
import { type Dispatch, type RefObject, type SetStateAction, useEffect } from 'react';
import type { GameMode, MatchSummary, PremoveSpec } from '../chess/types';
import type { ConfirmRequest } from '../components/ConfirmDialog';
import { goTo, type HomePlace } from '../components/home/places';
import type { LiveSnapshot } from '../live/game';
import { useBackLayer } from '../services/backButton';
import type { useHighlightReel } from './useHighlightReel';
import type { useLiveGame } from './useLiveGame';
import type { usePremove } from './usePremove';
import type { AppScreenState } from './usePuzzleSession';
import { useScreenAwake } from './useScreenAwake';
import type { useSync } from './useSync';
import type { useTowerMode } from './useTowerMode';

interface BackAndKeysDeps {
  screen: AppScreenState;
  mode: GameMode;
  liveSnapshot: LiveSnapshot | null;
  setConfirmRequest: Dispatch<SetStateAction<ConfirmRequest | null>>;
  handleReturnToTitle: (playClick?: boolean) => void;
  pendingPromotion: { from: Square; to: Square } | null;
  setPendingPromotion: Dispatch<SetStateAction<{ from: Square; to: Square } | null>>;
  highlightReel: ReturnType<typeof useHighlightReel>;
  live: ReturnType<typeof useLiveGame>;
  sync: ReturnType<typeof useSync>;
  profileLoaded: boolean;
  setHomePlace: Dispatch<SetStateAction<HomePlace>>;
  reviewSummary: MatchSummary | null;
  isClockInPlay: boolean;
  tower: ReturnType<typeof useTowerMode>;
  queuedPremoveRef: RefObject<PremoveSpec | null>;
  premove: ReturnType<typeof usePremove>;
  clearPremoveState: () => void;
  setMenuOpen: Dispatch<SetStateAction<boolean>>;
}

/** The Back button of the phone and the Escape key. */
export function useBackAndKeys({
  screen,
  mode,
  liveSnapshot,
  setConfirmRequest,
  handleReturnToTitle,
  pendingPromotion,
  setPendingPromotion,
  highlightReel,
  live,
  sync,
  profileLoaded,
  setHomePlace,
  reviewSummary,
  isClockInPlay,
  tower,
  queuedPremoveRef,
  premove,
  clearPremoveState,
  setMenuOpen,
}: BackAndKeysDeps) {
  // The phone's Back button closes what is on top, then leaves the game, and only then the app
  useBackLayer(screen !== 'title', () => {
    if (screen === 'playing' && mode === 'live' && liveSnapshot?.phase === 'playing') {
      setConfirmRequest({
        title: 'Leave this live game?',
        body: liveSnapshot.stranger
          ? 'Your opponent can claim the win if you stay away.'
          : liveSnapshot.timeControl === 'none'
            ? 'The game is kept. You can both come back to it from the title screen, even days later.'
            : `${liveSnapshot.friendName} will be left waiting. You can come back from the title screen.`,
        confirmLabel: 'Leave',
        cancelLabel: 'Keep playing',
        onConfirm: () => handleReturnToTitle(),
      });
      return;
    }
    handleReturnToTitle();
  });
  useBackLayer(Boolean(pendingPromotion), () => setPendingPromotion(null));
  useBackLayer(highlightReel.isPlaying, () => highlightReel.stopReel(true));
  useBackLayer(Boolean(live.search), live.stopSearch);
  // A link from the player's other phone opens the sync settings
  useEffect(() => {
    if (sync.incoming && profileLoaded) setHomePlace((prev) => goTo(prev, 'you', 'settings'));
  }, [sync.incoming, profileLoaded]);
  useBackLayer(Boolean(live.invite) && live.invite !== live.secret && profileLoaded, live.dismissInvite);
  useScreenAwake(
    screen === 'playing' && !reviewSummary && (mode === 'live' || isClockInPlay || tower.towerClockMs !== null),
  );

  // Keyboard shortcuts: Escape exits Highlight Reel or toggles Menu / Library
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (highlightReel.isPlaying && e.key === 'Escape') {
        e.preventDefault();
        highlightReel.stopReel(true);
        return;
      }
      if (screen === 'playing' && e.key === 'Escape') {
        if (queuedPremoveRef.current || premove.originRef.current) {
          clearPremoveState();
        } else {
          setMenuOpen((prev) => !prev);
        }
      } else if (
        (screen === 'puzzle' || screen === 'dojo' || screen === 'grimoire') &&
        e.key === 'Escape'
      ) {
        handleReturnToTitle();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    highlightReel.isPlaying,
    highlightReel.stopReel,
    screen,
    handleReturnToTitle,
    clearPremoveState,
  ]);
}
