import React, { lazy, Suspense, useEffect } from 'react';
import { BookOpen, Download, Knight, Pawn, Puzzle, Users, type Icon } from '../icons';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { useBackLayer } from '../../services/backButton';
import { LoadErrorBoundary } from '../LazyMount';
import { UpdateNotice } from '../UpdateNotice';
import { ArcaneTitleCrest } from '../WizardAvatar';
import { HOME_PLACES, HOME_TABS, type HomeSegment, type HomeTab } from './places';
import { LanguageOffer } from './LanguageOffer';
import { PlayTab } from './PlayTab';
import type { HomeProps } from './types';

const loadPuzzles = () => import('./PuzzlesTab');
const loadLearn = () => import('./LearnTab');
const loadFriends = () => import('./FriendsTab');
const loadYou = () => import('./YouTab');
const PuzzlesTab = lazy(() => loadPuzzles().then((m) => ({ default: m.PuzzlesTab })));
const LearnTab = lazy(() => loadLearn().then((m) => ({ default: m.LearnTab })));
const FriendsTab = lazy(() => loadFriends().then((m) => ({ default: m.FriendsTab })));
const YouTab = lazy(() => loadYou().then((m) => ({ default: m.YouTab })));

const ICONS: Record<HomeTab, Icon> = {
  play: Knight,
  puzzles: Puzzle,
  learn: BookOpen,
  friends: Users,
  you: Pawn,
};
const TABS: Record<HomeTab, React.ComponentType<HomeProps>> = {
  play: PlayTab,
  puzzles: PuzzlesTab,
  learn: LearnTab,
  friends: FriendsTab,
  you: YouTab,
};

/** Keeps the open section in view when the row is wider than the screen. */
const showSegment = (button: HTMLButtonElement | null) => {
  const row = button?.closest('[role=tablist]');
  if (!button || !row || row.scrollWidth <= row.clientWidth) return;
  const { left, width } = button.getBoundingClientRect();
  const box = row.getBoundingClientRect();
  row.scrollLeft += left + width / 2 - (box.left + box.width / 2);
};

export const HomeScreen: React.FC<HomeProps> = (props) => {
  const { place, onGo, profile, dailySolvedToday, dailyPuzzle, isLiveFriendWaiting } = props;
  const { tab } = place;
  const segment = place.segments[tab];
  const segments = Object.entries(HOME_PLACES[tab].segments) as [HomeSegment, string][];
  const { isInstallable, install } = usePWAInstall();
  useBackLayer(tab !== 'play', () => onGo('play'));

  // The other tabs are small, so they are fetched as soon as the first one is up
  useEffect(() => {
    const timer = window.setTimeout(() => {
      for (const load of [loadPuzzles, loadLearn, loadFriends, loadYou]) load().catch(() => {});
    }, 1200);
    return () => window.clearTimeout(timer);
  }, []);

  const news: Partial<Record<HomeTab, string>> = {
    puzzles: dailyPuzzle && !dailySolvedToday ? 'New puzzle of the day' : undefined,
    friends: isLiveFriendWaiting ? 'A friend is waiting' : undefined,
  };

  const Content = TABS[tab];

  return (
    <div data-testid="home" className="absolute inset-0 z-30 bg-void flex flex-col-reverse lg:flex-row short:flex-row">
      <nav
        aria-label="Main"
        className="shrink-0 bg-edge pb-[env(safe-area-inset-bottom)] lg:w-64 lg:overflow-y-auto short:w-20 short:pl-[env(safe-area-inset-left)] short:overflow-y-auto"
      >
        <div className="hidden lg:flex items-center gap-3 px-5 py-6">
          <ArcaneTitleCrest className="w-10 h-10" />
          <span className="font-display text-[22px] font-bold leading-none text-ivory">Arcane Gambit</span>
        </div>
        <ul className="grid grid-cols-5 lg:flex lg:flex-col short:flex short:flex-col">
          {HOME_TABS.map((id) => {
            const Icon = ICONS[id];
            const active = id === tab;
            return (
              <li key={id}>
                <button
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onGo(id)}
                  data-testid={`tab-${id}`}
                  className={`relative w-full min-h-[64px] short:min-h-[54px] flex flex-col items-center justify-center gap-0.5 cursor-pointer -outline-offset-2 transition-colors duration-150 lg:min-h-[72px] lg:flex-row lg:justify-start lg:gap-4 lg:px-5 ${
                    active ? 'lit [--figure-line:var(--color-sand)]' : 'text-mute hover:text-ivory hover:bg-tile-2 [--figure-line:var(--color-edge)]'
                  }`}
                >
                  <span className="relative">
                    <Icon className="w-7 h-7 lg:w-8 lg:h-8" aria-hidden="true" />
                    {news[id] && (
                      <span className="keep absolute -top-0.5 -right-1.5 w-3 h-3 rounded-full bg-danger">
                        <span className="sr-only">{news[id]}</span>
                      </span>
                    )}
                  </span>
                  <span className="lg:text-left">
                    <span className="block text-[13px] lg:text-[18px] font-semibold leading-none lg:leading-tight">{HOME_PLACES[id].label}</span>
                    <span className="hidden lg:block text-[14px] leading-tight text-mute">{HOME_PLACES[id].about}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <main className="flex-1 min-w-0 min-h-0 flex flex-col pt-[env(safe-area-inset-top)]">
        <header className="shrink-0 lg:hidden short:hidden pl-4 pr-2 h-14 flex items-center justify-between gap-3">
          <span className="flex items-center gap-2.5 min-w-0">
            <ArcaneTitleCrest className="w-7 h-7 shrink-0" />
            <span className="font-display text-[20px] font-bold leading-none text-ivory truncate">Arcane Gambit</span>
          </span>
          <span className="flex items-center">
            {isInstallable && (
              <button
                type="button"
                onClick={() => void install()}
                data-testid="install-app"
                className="ui-press min-h-[44px] px-2 flex items-center gap-1 text-[15px] font-semibold text-soft cursor-pointer"
              >
                <Download className="w-5 h-5" aria-hidden="true" /> Install
              </button>
            )}
            <button
              type="button"
              onClick={() => onGo('you', 'progress')}
              aria-label={`Your rating is ${profile.elo}. Open your progress`}
              className="ui-press min-h-[44px] px-2 text-[20px] font-bold tabular-nums text-ivory cursor-pointer"
            >
              {profile.elo}
            </button>
          </span>
        </header>

        <div
          role="tablist"
          aria-label={HOME_PLACES[tab].label}
          className="shrink-0 bg-tile overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <div className="mx-auto w-full max-w-4xl flex sm:px-6">
            {segments.map(([id, label], i) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={id === segment}
                ref={id === segment ? showSegment : undefined}
                onClick={() => onGo(tab, id)}
                data-testid={`segment-${id}`}
                className={`flex-auto min-h-[48px] short:min-w-11 min-h-[42px] px-2 max-[379px]:px-1 lg:px-6 text-[15px] max-[379px]:text-[14px] sm:text-[17px] font-semibold whitespace-nowrap cursor-pointer -outline-offset-2 transition-colors duration-150 ${
                  id === segment ? 'lit' : `${i % 2 ? 'bg-tile-2' : 'bg-tile'} text-soft hover:bg-raised hover:text-ivory`
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {tab === 'play' && <LanguageOffer />}
        <UpdateNotice isReturningPlayer={profile.gamesPlayed > 0 || profile.puzzleStats.totalSolved > 0} />

        <LoadErrorBoundary key={tab}>
          <Suspense fallback={<div className="flex-1" />}>
            <div key={`${tab}/${segment}`} role="tabpanel" className="home-page flex-1 min-h-0 flex flex-col">
              <Content {...props} />
            </div>
          </Suspense>
        </LoadErrorBoundary>
      </main>
    </div>
  );
};
