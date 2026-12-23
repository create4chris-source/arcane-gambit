import React, { lazy, Suspense, useEffect } from 'react';
import { NavFigure, warmPieces, type NavName } from '../Art';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { DownloadAppButton } from '../DownloadApp';
import { useBackLayer } from '../../services/backButton';
import { LoadErrorBoundary } from '../LazyMount';
import { UpdateNotice } from '../UpdateNotice';
import { ArcaneTitleCrest } from '../WizardAvatar';
import { isDailyTooHard } from '../../chess/puzzles';
import { HOME_PLACES, HOME_TABS, sectionsFor, type HomeTab } from './places';
import { LanguageOffer } from './LanguageOffer';
import { PlayTab } from './PlayTab';
import type { HomeProps } from './types';
import { QUIET_BUTTON } from './ui';

const loadPuzzles = () => import('./PuzzlesTab');
const loadLearn = () => import('./LearnTab');
const loadFriends = () => import('./FriendsTab');
const loadYou = () => import('./YouTab');
const PuzzlesTab = lazy(() => loadPuzzles().then((m) => ({ default: m.PuzzlesTab })));
const LearnTab = lazy(() => loadLearn().then((m) => ({ default: m.LearnTab })));
const FriendsTab = lazy(() => loadFriends().then((m) => ({ default: m.FriendsTab })));
const YouTab = lazy(() => loadYou().then((m) => ({ default: m.YouTab })));

const FIGURES: Record<HomeTab, NavName> = { play: 'knight', puzzles: 'puzzle', learn: 'book', friends: 'users', you: 'king' };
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
  const { place, onGo, onUpdatePrefs, profile, dailySolvedToday, dailyPuzzle, isLiveFriendWaiting } = props;
  const { tab } = place;
  const segment = place.segments[tab];
  const { shown: segments, hidden } = sectionsFor(tab, segment, profile);
  const { isInstalled } = usePWAInstall();
  useBackLayer(tab !== 'play', () => onGo('play'));

  // The other tabs are small, so they are fetched as soon as the first one is up
  useEffect(() => {
    warmPieces();
    const timer = window.setTimeout(() => {
      for (const load of [loadPuzzles, loadLearn, loadFriends, loadYou]) load().catch(() => {});
    }, 1200);
    return () => window.clearTimeout(timer);
  }, []);

  const news: Partial<Record<HomeTab, string>> = {
    puzzles: dailyPuzzle && !dailySolvedToday && !isDailyTooHard(dailyPuzzle, profile.puzzleStats) ? 'New puzzle of the day' : undefined,
    friends: isLiveFriendWaiting ? 'A friend is waiting' : undefined,
  };

  const Content = TABS[tab];

  return (
    <div data-testid="home" className="page-blue absolute inset-0 z-30 flex flex-col-reverse lg:flex-row short:flex-row">
      <nav
        aria-label="Main"
        className="nav-shelf relative z-20 shrink-0 pb-[env(safe-area-inset-bottom)] lg:w-64 lg:overflow-y-auto short:w-20 short:pl-[env(safe-area-inset-left)] short:overflow-y-auto"
      >
        <div className="hidden lg:flex items-center gap-3 px-5 py-6">
          <ArcaneTitleCrest className="w-10 h-10" />
          <span className="font-display text-[22px] font-bold leading-none text-ivory">Arcane Gambit</span>
        </div>
        <ul className="grid grid-cols-5 lg:flex lg:flex-col short:flex short:flex-col short:pt-3">
          {HOME_TABS.map((id) => {
            const active = id === tab;
            return (
              <li key={id}>
                <button
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onGo(id)}
                  data-testid={`tab-${id}`}
                  className={`relative w-full min-h-[70px] short:min-h-[60px] pt-1 flex flex-col items-center justify-center gap-1 cursor-pointer -outline-offset-2 transition-colors duration-150 lg:min-h-[76px] lg:flex-row lg:justify-start lg:gap-5 lg:px-6 ${
                    active ? 'text-gold-hi' : 'text-mute hover:text-ivory'
                  }`}
                >
                  <span className="nav-figure">
                    <NavFigure of={FIGURES[id]} />
                    {news[id] && (
                      <span className="absolute -top-0.5 -right-1 w-3 h-3 rounded-full bg-[#ff5d57] shadow-[0_0_0_2px_#081132]">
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
        <div className="hidden lg:block px-5 py-6">
          <DownloadAppButton onlyIfPossible testId="download-app-side" className={`${QUIET_BUTTON} w-full`} />
        </div>
      </nav>

      <main className="flex-1 min-w-0 min-h-0 flex flex-col pt-[env(safe-area-inset-top)]">
        <header className="shrink-0 lg:hidden short:hidden pl-4 pr-2 h-14 flex items-center justify-between gap-3">
          <span className="flex items-center gap-2.5 min-w-0">
            <ArcaneTitleCrest className="w-7 h-7 shrink-0" />
            {/* On a narrow phone the name stands on two lines to make room for the button */}
            <span className={`font-display font-bold leading-none text-ivory text-[20px] ${isInstalled ? '' : 'max-[429px]:text-[17px]'}`}>
              Arcane Gambit
            </span>
          </span>
          <span className="flex items-center">
            <DownloadAppButton
              testId="download-app"
              className="stone min-h-[44px] px-3 flex items-center gap-1.5 text-[15px] font-semibold whitespace-nowrap text-ivory cursor-pointer max-[359px]:[&_svg]:hidden"
            />
            <button
              type="button"
              onClick={() => onGo('you', 'progress')}
              aria-label={`Your training rating is ${profile.elo}. Open your progress`}
              className="ui-press min-h-[44px] px-2 text-[20px] font-bold tabular-nums text-ivory cursor-pointer"
            >
              {profile.elo}
            </button>
          </span>
        </header>

        <div className="shrink-0 px-3 sm:px-6 pb-2.5 lg:pt-6 short:pt-2 flex justify-center gap-2">
          <div
            role="tablist"
            aria-label={HOME_PLACES[tab].label}
            className="well min-w-0 w-full max-w-[848px] p-1 flex overflow-x-auto overscroll-x-contain no-scrollbar"
          >
            {segments.map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={id === segment}
                ref={id === segment ? showSegment : undefined}
                onClick={() => onGo(tab, id)}
                data-testid={`segment-${id}`}
                className={`ui-press grow shrink-0 basis-auto min-w-11 min-h-[44px] px-2 max-[413px]:px-1.5 max-[379px]:px-1 lg:px-6 rounded-[13px] text-[15px] max-[379px]:text-[14px] sm:text-[17px] font-semibold whitespace-nowrap cursor-pointer -outline-offset-2 ${
                  id === segment ? 'lit' : 'text-soft hover:text-ivory'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          {hidden > 0 && (
            <button
              type="button"
              onClick={() => onUpdatePrefs({ showAll: true })}
              data-testid="show-all"
              className="ui-press shrink-0 min-h-[44px] px-3 text-[15px] font-semibold text-soft hover:text-ivory cursor-pointer"
            >
              More
            </button>
          )}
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
