import type { MatchSummary, PlayerProfile, SavedGameState } from '../chess/types';
import {
  clearActiveGame,
  DEFAULT_PROFILE,
  loadActiveGame,
  loadMatchHistory,
  loadProfile,
  replaceMatchHistory,
  saveActiveGame,
  saveProfile,
} from './storage';

const BACKUP_APP = 'arcane-gambit';
const BACKUP_FORMAT = 1;
const MAX_BACKUP_BYTES = 20 * 1024 * 1024;

export interface Backup {
  app: typeof BACKUP_APP;
  format: number;
  savedAt: string;
  profile: PlayerProfile;
  history: MatchSummary[];
  activeGame: SavedGameState | null;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isMatch = (value: unknown): value is MatchSummary =>
  isObject(value) &&
  typeof value.id === 'string' &&
  typeof value.pgn === 'string' &&
  typeof value.result === 'string' &&
  Array.isArray(value.moves) &&
  value.moves.every((m) => isObject(m) && typeof m.san === 'string' && typeof m.fenAfter === 'string');

/** Reads a backup file, throwing a message fit to show the player when it is not usable. */
export function parseBackup(text: string): Backup {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('This file is not an Arcane Gambit backup.');
  }
  if (!isObject(data) || data.app !== BACKUP_APP || !isObject(data.profile)) {
    throw new Error('This file is not an Arcane Gambit backup.');
  }
  if (typeof data.format !== 'number' || data.format > BACKUP_FORMAT) {
    throw new Error('This backup is from a newer version. Update the app first.');
  }

  // Keep only values of the type the app expects, so a damaged file cannot break the profile
  const stored = data.profile;
  const profile: Record<string, unknown> = { ...DEFAULT_PROFILE };
  for (const [key, value] of Object.entries(stored)) {
    const expected = (DEFAULT_PROFILE as unknown as Record<string, unknown>)[key];
    const matches =
      expected === undefined || expected === null
        ? true
        : typeof value === typeof expected && Array.isArray(value) === Array.isArray(expected) && value !== null;
    if (matches && !(typeof value === 'number' && !Number.isFinite(value))) profile[key] = value;
  }
  if (typeof stored.elo !== 'number') throw new Error('This backup is damaged and cannot be restored.');

  const active = data.activeGame;
  return {
    app: BACKUP_APP,
    format: data.format,
    savedAt: typeof data.savedAt === 'string' ? data.savedAt : '',
    profile: profile as unknown as PlayerProfile,
    history: Array.isArray(data.history) ? data.history.filter(isMatch) : [],
    activeGame:
      isObject(active) && typeof active.fen === 'string' && Array.isArray(active.moves)
        ? (active as unknown as SavedGameState)
        : null,
  };
}

/** Saves the player's progress, finished games and unfinished game to a file. */
export async function downloadBackup(): Promise<void> {
  const [profile, history, activeGame] = await Promise.all([
    loadProfile(),
    loadMatchHistory(),
    loadActiveGame(),
  ]);
  const savedAt = new Date().toISOString();
  const backup: Backup = { app: BACKUP_APP, format: BACKUP_FORMAT, savedAt, profile, history, activeGame };
  const url = URL.createObjectURL(new Blob([JSON.stringify(backup)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `arcane-gambit-backup-${savedAt.slice(0, 10)}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export async function readBackupFile(file: File): Promise<Backup> {
  if (file.size > MAX_BACKUP_BYTES) throw new Error('This file is too large to be a backup.');
  return parseBackup(await file.text());
}

/** Replaces everything saved on this device with the backup. */
export async function restoreBackup(backup: Backup): Promise<void> {
  await saveProfile(backup.profile);
  await replaceMatchHistory(backup.history);
  if (backup.activeGame) await saveActiveGame(backup.activeGame);
  else await clearActiveGame();
}
