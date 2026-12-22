import React, { lazy, Suspense, useEffect } from 'react';
import { CircleUser, Download, GraduationCap, Puzzle, Swords, Users, type LucideIcon } from 'lucide-react';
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

const ICONS: Record<HomeTab, LucideIcon> = {
  play: Swords,
  puzzles: Puzzle,
  learn: GraduationCap,
  friends: Users,
  you: CircleUser,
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
    <div data-testid="home" className="absolute inset-0 z-30 bg-[#0B0D14] flex flex-col-reverse lg:flex-row short:flex-row">
      <nav
        aria-label="Main"
        className="shrink-0 bg-[#10131D] border-t lg:border-t-0 lg:border-r short:border-t-0 short:border-r border-white/[0.07] pb-[env(safe-area-inset-bottom)] lg:w-60 lg:px-3 lg:py-5 short:w-20 short:pl-[env(safe-area-inset-left)] short:overflow-y-auto"
      >
        <div className="hidden lg:flex items-center gap-2.5 px-2.5 pb-6">
          <ArcaneTitleCrest className="w-9 h-9" />
          <span className="font-display text-[17px] font-bold text-[#F4EFE6]">Arcane Gambit</span>
        </div>
        <ul className="grid grid-cols-5 lg:flex lg:flex-col lg:gap-1 short:flex short:flex-col">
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
                  className={`relative w-full min-h-[58px] short:min-h-[52px] flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors duration-150 lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:rounded-xl ${
                    active ? 'text-[#F0D27A] lg:bg-[#1E2435]' : 'text-[#9AA3B5] hover:text-[#F4EFE6]'
                  }`}
                >
                  <span className="relative">
                    <Icon className="w-[23px] h-[23px]" strokeWidth={active ? 2.3 : 1.8} aria-hidden="true" />
                    {news[id] && (
                      <span className="absolute -top-0.5 -right-1.5 w-2.5 h-2.5 rounded-full bg-[#E5484D] ring-2 ring-[#10131D]">
                        <span className="sr-only">{news[id]}</span>
                      </span>
                    )}
                  </span>
                  <span className="lg:text-left">
                    <span className="block text-[12px] lg:text-[15px] font-semibold leading-none lg:leading-tight">{HOME_PLACES[id].label}</span>
                    <span className="hidden lg:block text-[12px] leading-tight mt-0.5 text-[#9AA3B5]">{HOME_PLACES[id].about}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <main className="flex-1 min-w-0 min-h-0 flex flex-col pt-[env(safe-area-inset-top)]">
        <header className="shrink-0 lg:hidden short:hidden px-4 h-[52px] flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 min-w-0">
            <ArcaneTitleCrest className="w-7 h-7" />
            <span className="font-display text-[16px] font-bold text-[#F4EFE6] truncate">Arcane Gambit</span>
          </span>
          <span className="flex items-center gap-1">
            {isInstallable && (
              <button
                type="button"
                onClick={() => void install()}
                data-testid="install-app"
                className="ui-press min-h-[44px] px-2.5 flex items-center gap-1.5 text-[13px] font-semibold text-[#F0D27A] cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" /> Install
              </button>
            )}
            <button
              type="button"
              onClick={() => onGo('you', 'progress')}
              aria-label={`Your rating is ${profile.elo}. Open your progress`}
              className="ui-press min-h-[44px] px-1 text-[15px] font-bold tabular-nums text-[#F4EFE6] cursor-pointer"
            >
              {profile.elo}
            </button>
          </span>
        </header>

        <div
          role="tablist"
          aria-label={HOME_PLACES[tab].label}
          className="shrink-0 px-2 lg:px-8 lg:pt-4 border-b border-white/[0.08] overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <div className="mx-auto w-full max-w-3xl flex lg:gap-3">
            {segments.map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={id === segment}
                ref={id === segment ? showSegment : undefined}
                onClick={() => onGo(tab, id)}
                data-testid={`segment-${id}`}
                className={`relative flex-auto lg:flex-none min-h-[46px] px-2 max-[350px]:px-1.5 lg:px-3 text-[14px] max-[350px]:text-[13px] sm:text-[15px] font-semibold whitespace-nowrap cursor-pointer transition-colors duration-150 ${
                  id === segment ? 'text-[#F4EFE6]' : 'text-[#9AA3B5] hover:text-[#F4EFE6]'
                }`}
              >
                {label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-2 bottom-0 h-[3px] rounded-full bg-[#D4AF37] transition-transform duration-200 ${
                    id === segment ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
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
