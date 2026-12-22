/**
 * Keeps the same progress on several phones without an account. Everything is encrypted with a code
 * that only the player's own phones have, and left on several public relays. Each phone writes its own
 * copy, so two phones can never overwrite each other, and the copy on the phone always stays complete.
 */
import type { MatchSummary, PlayerProfile } from '../chess/types';
import {
  createRoomSecret, createSigner, decrypt, encrypt, importKey, isRoomSecret, KEPT_KIND, measureClockOffset, sha256, toHex,
  type SignedEvent,
} from '../live/relay';
import { readStored, writeStored } from '../live/relayStore';
import { parseBackup } from './backup';
import { loadMatchHistory, loadProfile, readSyncState, replaceMatchHistory, saveProfile, writeSyncState } from './storage';
import { mergeSaves, toStub, type PhoneSave } from './syncMerge';

const KEEP_FOR_S = 365 * 24 * 3600;
const MAX_BYTES = 4 * 1024 * 1024;

export interface SyncState {
  code: string;
  device: string;
  /** False until this phone has met what the other phones saved. */
  joined: boolean;
  lastSyncAt: number;
}

export interface SyncResult {
  ok: boolean;
  /** Set when another phone had something this one did not. */
  changed: { profile: PlayerProfile; history: MatchSummary[] } | null;
}

async function pack(value: unknown): Promise<Uint8Array> {
  const stream = new Blob([JSON.stringify(value)]).stream().pipeThrough(new CompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function unpack(bytes: Uint8Array): Promise<unknown> {
  const reader = new Blob([new Uint8Array(bytes)]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();
  const parts: Uint8Array<ArrayBuffer>[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > MAX_BYTES) throw new Error('Too large');
    parts.push(new Uint8Array(value));
  }
  return JSON.parse(await new Blob(parts).text());
}

async function openBox(code: string) {
  const [signKey, boxKey] = await Promise.all([sha256(`arcane-sync-sign:${code}`), sha256(`arcane-sync-key:${code}`)]);
  const signer = createSigner(signKey);
  const key = await importKey(boxKey);
  /** The label a relay sees, which says nothing about what is inside. */
  const label = async (name: string) => toHex(await sha256(`arcane-sync-label:${code}:${name}`)).slice(0, 32);
  return { signer, key, label };
}

const tagOf = (event: SignedEvent) => event.tags?.find((t) => t[0] === 'd')?.[1] ?? '';

/** Reads the newest copy of everything, whichever relay has it. */
async function readAll(code: string) {
  const { signer, key } = await openBox(code);
  const relays = await readStored(KEPT_KIND, signer.publicKey);
  const newest = new Map<string, SignedEvent>();
  for (const event of relays.flatMap((r) => r.events)) {
    if (event?.pubkey !== signer.publicKey || typeof event.content !== 'string') continue;
    const tag = tagOf(event);
    if (!newest.has(tag) || (newest.get(tag) as SignedEvent).created_at < event.created_at) newest.set(tag, event);
  }
  const saves: PhoneSave[] = [];
  const games = new Map<string, MatchSummary>();
  for (const event of newest.values()) {
    try {
      const data = (await unpack(await decrypt(key, event.content))) as { save?: PhoneSave; game?: MatchSummary };
      // The same checks as for a backup file, so a damaged copy cannot break the profile
      const checked = parseBackup(
        JSON.stringify({ app: 'arcane-gambit', format: 1, profile: data.save?.profile ?? { elo: 0 }, history: data.game ? [data.game] : [] }),
      );
      if (checked.history[0]) games.set(checked.history[0].id, checked.history[0]);
      if (data.save && typeof data.save.device === 'string' && Array.isArray(data.save.games)) {
        saves.push({ ...data.save, savedAt: Number(data.save.savedAt) || 0, profile: checked.profile });
      }
    } catch {
      // Not made with this code, or damaged
    }
  }
  return { relays, saves, games };
}

let running: Promise<SyncResult> | null = null;

/** Brings this phone and the others to the same progress. */
export function syncNow(state: SyncState): Promise<SyncResult> {
  running ??= run(state).finally(() => {
    running = null;
  });
  return running;
}

async function run(state: SyncState): Promise<SyncResult> {
  const [{ relays, saves, games }, offset] = await Promise.all([
    readAll(state.code),
    measureClockOffset(`${import.meta.env.BASE_URL}releases.json?t=${Date.now()}`),
  ]);
  if (relays.length === 0) return { ok: false, changed: null };

  // Read only now: a game may have ended while the relays were answering
  const [profile, history] = await Promise.all([loadProfile(), loadMatchHistory()]);
  const mine: PhoneSave = { device: state.device, savedAt: Date.now(), profile, games: history.map(toStub) };
  const others = saves.filter((s) => s.device !== state.device);
  const merged = mergeSaves(mine, others, !state.joined);

  const wanted = new Set(merged.games.map((g) => g.id));
  const have = new Set(history.map((m) => m.id));
  const added = [...games.values()].filter((m) => wanted.has(m.id) && !have.has(m.id));
  const nextHistory = [...history, ...added].sort((a, b) => (a.dateIso < b.dateIso ? 1 : -1)).slice(0, 40);
  const isSame = JSON.stringify(merged.profile) === JSON.stringify(profile);
  if (!isSame) await saveProfile(merged.profile);
  if (added.length > 0) await replaceMatchHistory(nextHistory);

  const { signer, key, label } = await openBox(state.code);
  const now = Math.floor((Date.now() + offset) / 1000);
  const seal = async (name: string, value: unknown, at: number) =>
    signer.sign(
      KEPT_KIND,
      [['d', await label(name)], ['expiration', String(now + KEEP_FOR_S)]],
      await encrypt(key, await pack(value)),
      at,
    );
  const ownTag = await label(`phone:${state.device}`);
  const lastOwn = Math.max(0, ...relays.flatMap((r) => r.events).filter((e) => tagOf(e) === ownTag).map((e) => e.created_at));
  const save = await seal(`phone:${state.device}`, { save: { ...merged, savedAt: Date.now() } }, Math.max(now, lastOwn + 1));
  const tagged = await Promise.all(nextHistory.map(async (m) => ({ game: m, tag: await label(`game:${m.id}`) })));
  const sealed = new Map<string, Promise<SignedEvent>>();
  const written = await Promise.all(
    relays.map(async ({ url, events }) => {
      const stored = new Set(events.map(tagOf));
      const missing = tagged.filter(({ tag }) => !stored.has(tag));
      const copies = await Promise.all(
        missing.map(({ game, tag }) => {
          if (!sealed.has(tag)) sealed.set(tag, seal(`game:${game.id}`, { game }, now));
          return sealed.get(tag) as Promise<SignedEvent>;
        }),
      );
      return writeStored(url, [save, ...copies]);
    }),
  );
  const ok = written.some((count) => count > 0);
  // The player may have turned syncing off in the meantime
  if (ok && readSyncState()?.code === state.code) writeSyncState({ ...state, joined: true, lastSyncAt: Date.now() });
  return { ok, changed: !isSame || added.length > 0 ? { profile: merged.profile, history: nextHistory } : null };
}

/** Accepts the bare code or a whole link. */
export function readSyncCode(text: string): string | null {
  const code = text.trim().replace(/^.*#sync=/, '');
  return isRoomSecret(code) ? code : null;
}

const newDevice = () => Math.random().toString(36).slice(2, 12);

export function startSync(): SyncState {
  const state = { code: createRoomSecret(), device: newDevice(), joined: true, lastSyncAt: 0 };
  writeSyncState(state);
  return state;
}

/** Null when nothing was ever saved with this code, or no relay can be reached. */
export async function joinSync(code: string): Promise<{ state: SyncState; elo: number; games: number } | 'unknown' | 'offline'> {
  const { relays, saves } = await readAll(code);
  if (relays.length === 0) return 'offline';
  if (saves.length === 0) return 'unknown';
  const lead = [...saves].sort((a, b) => b.profile.gamesPlayed - a.profile.gamesPlayed)[0];
  return {
    state: { code, device: newDevice(), joined: false, lastSyncAt: 0 },
    elo: lead.profile.elo,
    games: lead.profile.gamesPlayed,
  };
}

export { readSyncState, writeSyncState };
