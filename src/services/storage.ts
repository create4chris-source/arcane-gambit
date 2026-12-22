import type { LiveSession } from '../live/game';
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
import { normalizeRivals, sanitizePlayerName } from '../chess/rivalry';
import { normalizeDojoProgress } from '../chess/dojo';
import { normalizeGrimoireProgress } from '../chess/grimoire';
import { normalizeGrandPrixState } from '../chess/grandPrix';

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
  threatRadar: true,
  autoFlipPassAndPlay: true,
  trainingMode: true,
  instantPremoves: true,
  touchMoveIronman: false,
  guidedPlayMode: 'off',
  timeControl: 'none',
  liveTimeControl: '10+0',
};

export const DEFAULT_PUZZLE_STATS: PuzzleStats = {
  currentStreak: 0,
  bestStreak: 0,
  lastSolvedDailyDate: null,
  solvedIds: [],
  totalSolved: 0,
};

export const DEFAULT_PROFILE: PlayerProfile = {
  displayName: 'You',
  elo: 1000,
  eloHistory: [{ dateIso: new Date().toISOString(), elo: 1000 }],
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

async function kvGet<T>(key: string): Promise<T | null> {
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

  try {
    const raw = localStorage.getItem(LS_PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

async function kvSet<T>(key: string, value: T): Promise<void> {
  try {
    localStorage.setItem(LS_PREFIX + key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }

  const db = await openDb();
  if (db) {
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_KV, 'readwrite');
        const store = tx.objectStore(STORE_KV);
        const req = store.put(value, key);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch {
      // already mirrored in localStorage
    }
  }
}

async function kvDelete(key: string): Promise<void> {
  try {
    localStorage.removeItem(LS_PREFIX + key);
  } catch {
    // ignore
  }
  const db = await openDb();
  if (db) {
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_KV, 'readwrite');
        const store = tx.objectStore(STORE_KV);
        const req = store.delete(key);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch {
      // ignore
    }
  }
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

  const rawGuided = stored.preferences?.guidedPlayMode;
  const safeGuidedPlayMode: GuidedPlayMode =
    rawGuided === 'nudge' || rawGuided === 'aura' || rawGuided === 'off'
      ? rawGuided
      : 'off';

  return {
    ...DEFAULT_PROFILE,
    ...stored,
    displayName: sanitizePlayerName(stored.displayName, 'You'),
    unlockedBadges: Array.from(badgeSet),
    profileBorder: safeBorder,
    unlockedProfileBorders: Array.from(borderSet),
    preferences: {
      ...DEFAULT_PREFERENCES,
      ...(stored.preferences ?? {}),
      pieceFinish: safeFinish,
      guidedPlayMode: safeGuidedPlayMode,
    },
    puzzleStats: {
      ...DEFAULT_PUZZLE_STATS,
      ...(stored.puzzleStats ?? {}),
      solvedIds: Array.isArray(stored.puzzleStats?.solvedIds)
        ? stored.puzzleStats.solvedIds
        : [],
    },
    towerProgress: normalizedTower,
    rivals: normalizeRivals(stored.rivals),
    dojoProgress: normalizeDojoProgress(stored.dojoProgress),
    grimoireProgress: normalizeGrimoireProgress(stored.grimoireProgress),
    practicedMistakes: Array.isArray(stored.practicedMistakes) ? stored.practicedMistakes : [],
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
  return Array.isArray(list) ? list : [];
}

export async function replaceMatchHistory(history: MatchSummary[]): Promise<void> {
  await kvSet('match_history', history.slice(0, 40));
}

export async function saveMatchSummary(summary: MatchSummary): Promise<MatchSummary[]> {
  const existing = await loadMatchHistory();
  const next = [summary, ...existing.filter((m) => m.id !== summary.id)].slice(0, 40);
  await kvSet('match_history', next);
  return next;
}

export const loadLiveSession = (): Promise<LiveSession | null> => kvGet<LiveSession>('live_session');
export const saveLiveSession = (session: LiveSession): Promise<void> => kvSet('live_session', session);
export const clearLiveSession = (): Promise<void> => kvDelete('live_session');
