import type { Color } from 'chess.js';
import type { LiveSession } from '../live/game';
import type { SyncState } from './sync';
import type {
  GuidedPlayMode,
  MatchSummary,
  PlayerProfile,
  ProfileBorderId,
  PuzzleStats,
  SavedGameState,
  UserPreferences,
} from '../chess/types';
import {
  ARCHMAGE_PROFILE_BORDER_ID,
  CAMPAIGN_COMPLETION_BADGE_ID,
  DEFAULT_TOWER_PROGRESS,
  normalizeTowerProgress,
} from '../chess/tower';
import { withCurrentAccuracy } from '../chess/review';
import { normalizeRivals, sanitizePlayerName } from '../chess/rivalry';
import { normalizeDojoProgress } from '../chess/dojo';
import { normalizeGrimoireProgress } from '../chess/grimoire';
import { normalizeGrandPrixState } from '../chess/grandPrix';
import { START_PUZZLE_RATING } from '../chess/puzzles';
import { EMPTY_RUSH_BESTS } from '../chess/rush';
import { normalizePlan } from '../chess/spacing';
import { EMPTY_TODAY, normalizeToday } from '../chess/todayRecord';
import { EMPTY_STANDING, normalizeStanding } from './leaderboard';
import { isBoardColorId } from './themes';

const DB_NAME = 'arcane_gambit_offline_db';
const DB_VERSION = 1;
const STORE_KV = 'kv_store';
const LS_PREFIX = 'arcane_gambit_v1_';

export const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'gothic',
  pieceFinish: 'theme_default',
  viewMode: '3d',
  muted: false,
  showEvalBar: true,
  threatRadar: false,
  autoFlipPassAndPlay: true,
  facePlayers: false,
  trainingMode: true,
  instantPremoves: false,
  touchMoveIronman: false,
  guidedPlayMode: 'off',
  boardColor: 'theme',
  moveSuggestions: false,
  safetyCheck: true,
  timeControl: '10+0',
  liveTimeControl: '10+0',
  vibration: true,
  confirmMoves: false,
  autoQueen: false,
};

export const DEFAULT_PUZZLE_STATS: PuzzleStats = {
  currentStreak: 0,
  bestStreak: 0,
  lastSolvedDailyDate: null,
  solvedIds: [],
  totalSolved: 0,
  rating: START_PUZZLE_RATING,
  rated: 0,
  rushBest: EMPTY_RUSH_BESTS,
  missedIds: [],
  restDay: null,
};

/** Low enough that the first bot is a fair match for someone who does not say how well they play. */
const START_ELO = 600;
/** What everyone started with before the app asked. */
const OLD_START_ELO = 1000;

export const DEFAULT_PROFILE: PlayerProfile = {
  displayName: 'You',
  elo: START_ELO,
  eloHistory: [{ dateIso: new Date().toISOString(), elo: START_ELO }],
  unlockedBadges: [],
  profileBorder: 'default',
  unlockedProfileBorders: ['default'],
  gamesPlayed: 0,
  wins: 0,
  draws: 0,
  losses: 0,
  preferences: DEFAULT_PREFERENCES,
  puzzleStats: DEFAULT_PUZZLE_STATS,
  towerProgress: DEFAULT_TOWER_PROGRESS,
  rivals: [],
  dojoProgress: {},
  grimoireProgress: {},
  grandPrix: null,
  grandPrixTrophies: 0,
  practicedMistakes: [],
  reviewPlan: {},
  today: EMPTY_TODAY,
  rulesRead: false,
  visionBest: 0,
  board: EMPTY_STANDING,
};

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDb(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise;
  if (typeof indexedDB === 'undefined') {
    dbPromise = Promise.resolve(null);
    return dbPromise;
  }
  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_KV)) {
          db.createObjectStore(STORE_KV);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

/** Marks a value whose database copy is not confirmed yet, so an older copy is never read back. */
const UNCONFIRMED = `${LS_PREFIX}unconfirmed_`;
let writeCount = 0;

/** Runs one database write and waits until it is really on disk. */
async function write(run: (store: IDBObjectStore) => void): Promise<boolean> {
  const db = await openDb();
  if (!db) return false;
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_KV, 'readwrite');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
      run(tx.objectStore(STORE_KV));
    });
    return true;
  } catch {
    return false;
  }
}

function readLocal<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(LS_PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

/** Notes an unconfirmed write. Returns the function that confirms it, unless a newer one started. */
function markUnconfirmed(key: string): () => void {
  const id = `${Date.now()}-${++writeCount}`;
  try {
    localStorage.setItem(UNCONFIRMED + key, id);
  } catch {
    // Without local storage there is only the database copy anyway
  }
  return () => {
    try {
      if (localStorage.getItem(UNCONFIRMED + key) === id) localStorage.removeItem(UNCONFIRMED + key);
    } catch {
      // ignore
    }
  };
}

function isUnconfirmed(key: string): boolean {
  try {
    return localStorage.getItem(UNCONFIRMED + key) !== null;
  } catch {
    return false;
  }
}

async function kvGet<T>(key: string): Promise<T | null> {
  if (isUnconfirmed(key)) return readLocal<T>(key);
  const db = await openDb();
  if (db) {
    try {
      const val = await new Promise<T | null>((resolve, reject) => {
        const tx = db.transaction(STORE_KV, 'readonly');
        const store = tx.objectStore(STORE_KV);
        const req = store.get(key);
        req.onsuccess = () => resolve((req.result as T) ?? null);
        req.onerror = () => reject(req.error);
      });
      if (val !== null) return val;
    } catch {
      // fall through to localStorage
    }
  }

  return readLocal<T>(key);
}

async function kvSet<T>(key: string, value: T): Promise<void> {
  let confirm = () => {};
  try {
    localStorage.setItem(LS_PREFIX + key, JSON.stringify(value));
    confirm = markUnconfirmed(key);
  } catch {
    // No room for a second copy. An old one must not be mistaken for this one later.
    try {
      localStorage.removeItem(LS_PREFIX + key);
      localStorage.removeItem(UNCONFIRMED + key);
    } catch {
      // ignore
    }
  }
  if (await write((store) => store.put(value, key))) confirm();
}

async function kvDelete(key: string): Promise<void> {
  try {
    localStorage.removeItem(LS_PREFIX + key);
  } catch {
    // ignore
  }
  const confirm = markUnconfirmed(key);
  if (await write((store) => store.delete(key))) confirm();
}

export async function loadProfile(): Promise<PlayerProfile> {
  const stored = await kvGet<PlayerProfile>('profile');
  if (!stored) {
    return {
      ...DEFAULT_PROFILE,
      unlockedBadges: [],
      unlockedProfileBorders: ['default'],
      preferences: { ...DEFAULT_PREFERENCES },
      puzzleStats: { ...DEFAULT_PUZZLE_STATS, solvedIds: [] },
      towerProgress: normalizeTowerProgress(DEFAULT_TOWER_PROGRESS),
      rivals: [],
      dojoProgress: {},
      practicedMistakes: [],
      reviewPlan: {},
    };
  }
  const normalizedTower = normalizeTowerProgress(stored.towerProgress);
  const storedFinish = stored.preferences?.pieceFinish ?? 'theme_default';
  const safeFinish = normalizedTower.unlockedFinishes.includes(storedFinish)
    ? storedFinish
    : 'theme_default';

  const badgeSet = new Set<string>(Array.isArray(stored.unlockedBadges) ? stored.unlockedBadges : []);
  const borderSet = new Set<ProfileBorderId>(['default']);
  if (Array.isArray(stored.unlockedProfileBorders)) {
    for (const b of stored.unlockedProfileBorders) {
      if (b === 'default' || b === ARCHMAGE_PROFILE_BORDER_ID) {
        borderSet.add(b);
      }
    }
  }
  if (normalizedTower.campaignCompleted) {
    badgeSet.add(CAMPAIGN_COMPLETION_BADGE_ID);
    borderSet.add(ARCHMAGE_PROFILE_BORDER_ID);
  }
  const safeBorder: ProfileBorderId =
    stored.profileBorder && borderSet.has(stored.profileBorder)
      ? stored.profileBorder
      : normalizedTower.campaignCompleted && !stored.profileBorder
        ? ARCHMAGE_PROFILE_BORDER_ID
        : 'default';

  // Opened the app before it asked, but has not played: the old start says nothing about this player
  const isUntouched = !stored.gamesPlayed && !stored.levelChosen && stored.elo === OLD_START_ELO;

  const rawGuided = stored.preferences?.guidedPlayMode;
  const safeGuidedPlayMode: GuidedPlayMode =
    rawGuided === 'nudge' || rawGuided === 'aura' || rawGuided === 'off'
      ? rawGuided
      : 'off';

  return {
    ...DEFAULT_PROFILE,
    ...stored,
    ...(isUntouched ? { elo: DEFAULT_PROFILE.elo, eloHistory: DEFAULT_PROFILE.eloHistory } : {}),
    displayName: sanitizePlayerName(stored.displayName, 'You'),
    unlockedBadges: Array.from(badgeSet),
    profileBorder: safeBorder,
    unlockedProfileBorders: Array.from(borderSet),
    preferences: {
      ...DEFAULT_PREFERENCES,
      ...(stored.preferences ?? {}),
      pieceFinish: safeFinish,
      timeControl:
        stored.preferences?.clockChosen || (stored.preferences?.timeControl ?? 'none') !== 'none'
          ? stored.preferences!.timeControl
          : DEFAULT_PREFERENCES.timeControl,
      threatRadar: stored.preferences?.threatsChosen === true && stored.preferences.threatRadar === true,
      guidedPlayMode: safeGuidedPlayMode,
      boardColor: isBoardColorId(stored.preferences?.boardColor) ? stored.preferences.boardColor : 'theme',
    },
    puzzleStats: {
      ...DEFAULT_PUZZLE_STATS,
      ...(stored.puzzleStats ?? {}),
      solvedIds: Array.isArray(stored.puzzleStats?.solvedIds)
        ? stored.puzzleStats.solvedIds
        : [],
      rushBest: { ...EMPTY_RUSH_BESTS, ...(stored.puzzleStats?.rushBest ?? {}) },
      missedIds: Array.isArray(stored.puzzleStats?.missedIds) ? stored.puzzleStats.missedIds : [],
    },
    towerProgress: normalizedTower,
    rivals: normalizeRivals(stored.rivals),
    dojoProgress: normalizeDojoProgress(stored.dojoProgress),
    grimoireProgress: normalizeGrimoireProgress(stored.grimoireProgress),
    practicedMistakes: Array.isArray(stored.practicedMistakes) ? stored.practicedMistakes : [],
    reviewPlan: normalizePlan(stored.reviewPlan),
    today: normalizeToday(stored.today),
    rulesRead: stored.rulesRead === true,
    board: normalizeStanding(stored.board),
    grandPrix: normalizeGrandPrixState(stored.grandPrix),
    grandPrixTrophies:
      typeof stored.grandPrixTrophies === 'number' && stored.grandPrixTrophies >= 0
        ? Math.floor(stored.grandPrixTrophies)
        : 0,
  };
}

export async function saveProfile(profile: PlayerProfile): Promise<void> {
  await kvSet('profile', profile);
}

export async function loadActiveGame(): Promise<SavedGameState | null> {
  return kvGet<SavedGameState>('active_game');
}

export async function saveActiveGame(game: SavedGameState): Promise<void> {
  await kvSet('active_game', game);
}

export async function clearActiveGame(): Promise<void> {
  await kvDelete('active_game');
}

export async function loadMatchHistory(): Promise<MatchSummary[]> {
  const list = await kvGet<MatchSummary[]>('match_history');
  return Array.isArray(list) ? list.map(withCurrentAccuracy) : [];
}

export async function replaceMatchHistory(history: MatchSummary[]): Promise<void> {
  await kvSet('match_history', history.slice(0, 40));
}

export async function saveMatchSummary(summary: MatchSummary): Promise<MatchSummary[]> {
  const existing = await loadMatchHistory();
  const known = existing.some((m) => m.id === summary.id);
  // An older game that is graded later keeps its place in the list
  const next = known ? existing.map((m) => (m.id === summary.id ? summary : m)) : [summary, ...existing].slice(0, 40);
  await kvSet('match_history', next);
  return next;
}

export const loadLiveSession = (): Promise<LiveSession | null> => kvGet<LiveSession>('live_session');
export const saveLiveSession = (session: LiveSession): Promise<void> => kvSet('live_session', session);
export const clearLiveSession = (): Promise<void> => kvDelete('live_session');

type MatchSides = [id: string, side: Color][];

/** Which side this phone plays in a WhatsApp game. The link alone cannot tell whose it is. */
export function readMatchSide(id: string): Color | null {
  const sides = readLocal<MatchSides>('match_sides');
  return (Array.isArray(sides) && sides.find(([key]) => key === id)?.[1]) || null;
}

export function rememberMatchSide(id: string, side: Color): void {
  const sides = readLocal<MatchSides>('match_sides');
  const others = Array.isArray(sides) ? sides.filter(([key]) => key !== id) : [];
  try {
    localStorage.setItem(`${LS_PREFIX}match_sides`, JSON.stringify([[id, side], ...others].slice(0, 40)));
  } catch {
    // Then the link decides, as it does on a phone that has not seen this game
  }
}

/** The code that ties this player's phones together. Null when progress stays on this phone only. */
export function readSyncState(): SyncState | null {
  const state = readLocal<SyncState>('sync');
  return state && typeof state.code === 'string' && typeof state.device === 'string' ? state : null;
}

export function writeSyncState(state: SyncState | null): void {
  try {
    if (state) localStorage.setItem(`${LS_PREFIX}sync`, JSON.stringify(state));
    else localStorage.removeItem(`${LS_PREFIX}sync`);
  } catch {
    // Without storage there is nothing to sync either
  }
}
