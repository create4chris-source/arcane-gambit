import type { TrapSpell } from '../../chess/types';

/** The five home screens and the sections inside each one. */
export const HOME_PLACES = {
  play: { label: 'Play', about: 'Today, bots, Tower', segments: { today: 'Today', bots: 'Bots', tower: 'Tower', tournament: 'Tournament', practice: 'Practice' } },
  puzzles: { label: 'Puzzles', about: 'Daily, Rush, themes', segments: { solve: 'Solve', rush: 'Rush', themes: 'Themes', mistakes: 'Mistakes', weekly: 'Weekly' } },
  learn: { label: 'Learn', about: 'Basics, openings, endgames', segments: { basics: 'Basics', openings: 'Openings', traps: 'Traps', attacks: 'Attacks', endgames: 'Endgames', vision: 'Vision' } },
  friends: { label: 'Friends', about: 'Live, WhatsApp, same phone', segments: { live: 'Live', whatsapp: 'WhatsApp', phone: 'Same phone' } },
  you: { label: 'You', about: 'Progress, games, settings', segments: { progress: 'Progress', games: 'Games', look: 'Look', settings: 'Settings' } },
} as const;

export type HomeTab = keyof typeof HOME_PLACES;
export type HomeSegment = {
  [T in HomeTab]: keyof (typeof HOME_PLACES)[T]['segments'];
}[HomeTab];

/** The open tab, and the section last used in every tab. */
export interface HomePlace {
  tab: HomeTab;
  segments: Record<HomeTab, HomeSegment>;
}

export const HOME_TABS = Object.keys(HOME_PLACES) as HomeTab[];

export const START_PLACE: HomePlace = {
  tab: 'play',
  segments: { play: 'bots', puzzles: 'solve', learn: 'openings', friends: 'live', you: 'progress' },
};

export function goTo(place: HomePlace, tab: HomeTab, segment?: HomeSegment): HomePlace {
  const known = segment && segment in HOME_PLACES[tab].segments;
  return { tab, segments: known ? { ...place.segments, [tab]: segment } : place.segments };
}

/** Where a lesson is listed. */
export const lessonHome = (lesson: TrapSpell | null): HomeSegment =>
  lesson?.line ? 'openings' : lesson?.section === 'attack' ? 'attacks' : 'traps';
