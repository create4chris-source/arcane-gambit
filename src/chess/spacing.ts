import { noteToday } from './todayRecord';
import type { PlayerProfile, ReviewItem, ReviewPlan } from './types';
import { getLocalDateKey, MISSED_LIMIT } from './puzzles';

/** Days until something comes back after the first, second, third and fourth clean solve. */
export const REVIEW_GAPS = [1, 3, 7, 21];
/** The step of something that came back every time and is now known. */
const KNOWN = REVIEW_GAPS.length + 1;
const PLAN_LIMIT = 800;

export function addDays(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  // Noon keeps the day right where the clocks change
  return getLocalDateKey(new Date(y, m - 1, d + days, 12));
}

/** Whole days from one date to a later one. */
export function daysBetween(from: string, to: string): number {
  const noon = (key: string) => {
    const [y, m, d] = key.split('-').map(Number);
    return Date.UTC(y, m - 1, d, 12);
  };
  return Math.round((noon(to) - noon(from)) / 86_400_000);
}

export const isKnown = (item: ReviewItem | undefined): boolean => (item?.step ?? 0) >= KNOWN;
export const isDue = (item: ReviewItem | undefined, today: string): boolean => !item || (!isKnown(item) && item.due <= today);

function put(plan: ReviewPlan, id: string, item: ReviewItem): ReviewPlan {
  const next = { ...plan, [id]: item };
  const ids = Object.keys(next);
  if (ids.length <= PLAN_LIMIT) return next;
  // Known items go first, then whatever has not been touched for longest
  const spare = ids.sort((a, b) => Number(isKnown(next[b])) - Number(isKnown(next[a])) || next[a].at - next[b].at);
  for (const old of spare.slice(0, ids.length - PLAN_LIMIT)) delete next[old];
  return next;
}

/** Something was answered. A clean answer moves it further away, a slip brings it back to the start. */
export function review(plan: ReviewPlan, id: string, clean: boolean, today = getLocalDateKey(), at = Date.now()): ReviewPlan {
  const item = plan[id];
  if (!clean) return put(plan, id, { step: 0, due: today, at });
  if (!isDue(item, today)) return plan; // solving it again the same day proves nothing new
  const step = (item?.step ?? 0) + 1;
  return put(plan, id, { step, due: step >= KNOWN ? '' : addDays(today, REVIEW_GAPS[step - 1]), at });
}

/** A puzzle went wrong: it joins the list and is due at once. */
export function missPuzzle(profile: PlayerProfile, id: string, today?: string): PlayerProfile {
  const { missedIds } = profile.puzzleStats;
  return {
    ...profile,
    puzzleStats: { ...profile.puzzleStats, missedIds: [...missedIds.filter((m) => m !== id), id].slice(-MISSED_LIMIT) },
    reviewPlan: review(profile.reviewPlan, id, false, today),
  };
}

/** A puzzle from that list was solved without a slip or a hint. */
export function passPuzzle(profile: PlayerProfile, id: string, today?: string): PlayerProfile {
  const { missedIds } = profile.puzzleStats;
  if (!missedIds.includes(id)) return profile;
  const reviewPlan = review(profile.reviewPlan, id, true, today);
  if (reviewPlan === profile.reviewPlan) return profile;
  const counted = { ...noteToday(profile, 'mistakes', today), reviewPlan };
  if (!isKnown(reviewPlan[id])) return counted;
  return { ...counted, puzzleStats: { ...profile.puzzleStats, missedIds: missedIds.filter((m) => m !== id) } };
}

/** One of the player's own mistakes was put right. With a slip on the way it is back tomorrow. */
export function passMistake(profile: PlayerProfile, id: string, clean: boolean, today = getLocalDateKey()): PlayerProfile {
  const start = clean ? profile.reviewPlan : review(profile.reviewPlan, id, false, today);
  return {
    ...noteToday(profile, 'mistakes', today),
    practicedMistakes: [...profile.practicedMistakes.filter((m) => m !== id), id].slice(-400),
    reviewPlan: review(start, id, true, today),
  };
}

/** Splits a list into what is due now, the longest waiting first, and how many come back later. */
export function splitDue<T extends { id: string }>(items: T[], plan: ReviewPlan, today: string): { due: T[]; later: number } {
  const due = items.filter((item) => isDue(plan[item.id], today));
  const when = (item: T) => plan[item.id]?.due ?? '';
  // Things never tried keep their own order and come after what is coming back
  const back = due.filter((item) => plan[item.id]?.step).sort((a, b) => (when(a) < when(b) ? -1 : 1));
  const fresh = due.filter((item) => !plan[item.id]?.step);
  return { due: [...back, ...fresh], later: items.filter((item) => !isDue(plan[item.id], today) && !isKnown(plan[item.id])).length };
}

/** Days until something comes back, 0 once it is known, null when nothing is planned. */
export function comesBackIn(item: ReviewItem | undefined, today: string): number | null {
  if (!item || item.step === 0) return null;
  return isKnown(item) ? 0 : Math.max(1, daysBetween(today, item.due));
}

/** Combines the plans of two phones. Whatever was answered last is right. */
export function mergePlans(a: ReviewPlan = {}, b: ReviewPlan = {}): ReviewPlan {
  const merged = { ...a };
  for (const [id, item] of Object.entries(b)) if (!merged[id] || item.at > merged[id].at) merged[id] = item;
  return merged;
}

export function normalizePlan(raw: unknown): ReviewPlan {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const plan: ReviewPlan = {};
  for (const [id, item] of Object.entries(raw as Record<string, Partial<ReviewItem>>)) {
    if (item && typeof item.step === 'number' && typeof item.due === 'string') {
      plan[id] = { step: item.step, due: item.due, at: typeof item.at === 'number' ? item.at : 0 };
    }
  }
  return plan;
}
