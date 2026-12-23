import { say } from '../i18n/language';
import { Chess, type Color } from 'chess.js';
import { gameAccuracy } from './review';
import {
  CLASSIFICATION_META,
  type MoveClassification,
  type RivalProfile,
  type ThemeId,
  type WhatsAppMatchPayload,
} from './types';

const VALID_THEMES = new Set<ThemeId>(['gothic', 'ice', 'cardboard']);
const VALID_CLASSIFICATIONS = new Set<MoveClassification>(
  Object.keys(CLASSIFICATION_META) as MoveClassification[],
);
const MAX_NAME_LEN = 28;
const MAX_PGN_LEN = 4000;
const MAX_TOKEN_LEN = 8192;

/**
 * Sanitizes player or friend display names (strips control chars, collapses spaces, bounds length).
 */
export function sanitizePlayerName(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_NAME_LEN);
  return cleaned || fallback;
}

/** True for a name someone typed, false for the ones the app fills in itself. */
export function isRealName(name: unknown): name is string {
  return !['', 'you', 'friend', 'white', 'black', 'black player', 'opponent'].includes(sanitizePlayerName(name, '').toLowerCase());
}

/** "You win" or "Ada wins". */
export const winsText = (name: string): string => (name === 'You' ? 'You win' : `${name} wins`);

/** Who is who on the phone that opens a turn link. `myName` is the name saved on that phone. */
export function namesFromLink(
  payload: Pick<WhatsAppMatchPayload, 'w' | 'b'>,
  myColor: Color,
  myName: string,
): { w: string; b: string } {
  const [mine, theirs] = myColor === 'w' ? [payload.w, payload.b] : [payload.b, payload.w];
  const me = isRealName(mine) ? mine : sanitizePlayerName(myName, 'You');
  const friend = isRealName(theirs) ? theirs : 'Friend';
  return myColor === 'w' ? { w: me, b: friend } : { w: friend, b: me };
}

export function normalizeRivalKey(name: string): string {
  return sanitizePlayerName(name, '').toLowerCase();
}

export function createRivalryMatchId(): string {
  const rand = Math.random().toString(36).slice(2, 7);
  return `wr_${Date.now().toString(36)}_${rand}`;
}

/**
 * Extracts compact headerless algebraic movetext (e.g. "1. e4 e5 2. Nf3 Nc6") for tight URLs.
 */
export function extractCompactMovetext(chessOrPgn: Chess | string): string {
  if (typeof chessOrPgn === 'string') {
    const trimmed = chessOrPgn.trim();
    if (!trimmed) return '';
    const temp = new Chess();
    try {
      temp.loadPgn(trimmed);
      return extractCompactMovetext(temp);
    } catch {
      return '';
    }
  }
  const history = chessOrPgn.history();
  if (history.length === 0) return '';
  const tokens: string[] = [];
  for (let i = 0; i < history.length; i++) {
    if (i % 2 === 0) {
      tokens.push(`${Math.floor(i / 2) + 1}.`, history[i]);
    } else {
      tokens.push(history[i]);
    }
  }
  return tokens.join(' ');
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 =
    typeof btoa === 'function'
      ? btoa(binary)
      : Buffer.from(bytes).toString('base64');
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(input: string): Uint8Array | null {
  if (!/^[A-Za-z0-9\-_]+$/.test(input)) return null;
  let b64 = input.replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4 !== 0) b64 += '=';
  try {
    if (typeof atob === 'function') {
      const binary = atob(b64);
      const out = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        out[i] = binary.charCodeAt(i);
      }
      return out;
    }
    return new Uint8Array(Buffer.from(b64, 'base64'));
  } catch {
    return null;
  }
}

/**
 * Encodes a compact WhatsApp Rivalry match state into a URL-safe Base64 token.
 */
export function encodeWhatsAppMatchPayload(payload: WhatsAppMatchPayload): string {
  const safe: WhatsAppMatchPayload = {
    v: 1,
    id:
      typeof payload.id === 'string' && payload.id.trim()
        ? payload.id.trim().slice(0, 40)
        : createRivalryMatchId(),
    pgn: extractCompactMovetext(payload.pgn),
    // A name nobody typed stays out of the link, or the friend would play against "You"
    w: isRealName(payload.w) ? sanitizePlayerName(payload.w, '') : '',
    b: isRealName(payload.b) ? sanitizePlayerName(payload.b, '') : '',
    t: VALID_THEMES.has(payload.t) ? payload.t : 'gothic',
    ts: Number.isFinite(payload.ts) ? Math.floor(payload.ts) : Date.now(),
    ...(payload.lc && VALID_CLASSIFICATIONS.has(payload.lc) ? { lc: payload.lc } : {}),
  };
  const json = JSON.stringify(safe);
  const bytes = new TextEncoder().encode(json);
  return bytesToBase64Url(bytes);
}

/**
 * Decodes and strictly validates a `#match=...` hash or raw encoded token.
 * Verifies every PGN move is legal via chess.js before accepting.
 */
export function decodeWhatsAppMatchPayload(hashOrToken: string): WhatsAppMatchPayload | null {
  if (typeof hashOrToken !== 'string') return null;
  let token = hashOrToken.trim();
  if (!token) return null;

  if (token.startsWith('#')) token = token.slice(1);
  if (token.includes('match=')) {
    const params = new URLSearchParams(token);
    const extracted = params.get('match');
    if (!extracted) return null;
    token = extracted.trim();
  }

  if (!token || token.length > MAX_TOKEN_LEN) return null;
  const bytes = base64UrlToBytes(token);
  if (!bytes) return null;

  let parsed: unknown;
  try {
    const text = new TextDecoder().decode(bytes);
    parsed = JSON.parse(text);
  } catch {
    return null;
  }

  if (!parsed || typeof parsed !== 'object') return null;
  const obj = parsed as Record<string, unknown>;
  if (obj.v !== 1) return null;

  const rawPgn = typeof obj.pgn === 'string' ? obj.pgn.trim() : '';
  if (rawPgn.length > MAX_PGN_LEN) return null;

  // Validate PGN legality via chess.js
  const validator = new Chess();
  if (rawPgn.length > 0) {
    try {
      validator.loadPgn(rawPgn);
    } catch {
      return null;
    }
  }

  const theme: ThemeId =
    typeof obj.t === 'string' && VALID_THEMES.has(obj.t as ThemeId)
      ? (obj.t as ThemeId)
      : 'gothic';

  const lc: MoveClassification | undefined =
    typeof obj.lc === 'string' && VALID_CLASSIFICATIONS.has(obj.lc as MoveClassification)
      ? (obj.lc as MoveClassification)
      : undefined;

  const id =
    typeof obj.id === 'string' && obj.id.trim()
      ? obj.id.trim().slice(0, 40)
      : createRivalryMatchId();

  const ts =
    typeof obj.ts === 'number' && Number.isFinite(obj.ts) && obj.ts > 0
      ? Math.floor(obj.ts)
      : Date.now();

  return {
    v: 1,
    id,
    pgn: extractCompactMovetext(validator),
    w: sanitizePlayerName(obj.w, ''),
    b: sanitizePlayerName(obj.b, ''),
    t: theme,
    ts,
    ...(lc ? { lc } : {}),
  };
}

/**
 * Builds the full shareable URL containing `#match=<encoded>`.
 */
export function buildWhatsAppTurnUrl(baseHref: string, payload: WhatsAppMatchPayload): string {
  const token = encodeWhatsAppMatchPayload(payload);
  try {
    const parsed = new URL(baseHref);
    parsed.search = '';
    parsed.hash = `match=${token}`;
    return parsed.toString();
  } catch {
    const cleanBase = baseHref.split('#')[0].split('?')[0];
    return `${cleanBase}#match=${token}`;
  }
}

export function buildWhatsAppShareText(params: {
  senderName: string;
  receiverName: string;
  lastMoveSan: string | null;
  moveNumber?: number;
  classification?: MoveClassification;
  isGameOver?: boolean;
  resultReason?: string;
  url: string;
}): string {
  const sender = isRealName(params.senderName) ? sanitizePlayerName(params.senderName, '') : say('Your friend');
  const receiver = isRealName(params.receiverName) ? sanitizePlayerName(params.receiverName, '') : '';
  const badge =
    params.classification && CLASSIFICATION_META[params.classification]
      ? ` (${CLASSIFICATION_META[params.classification].label} ${CLASSIFICATION_META[params.classification].symbol})`
      : '';

  if (params.isGameOver && params.lastMoveSan) {
    const moveText = params.moveNumber ? `${params.moveNumber}. ${params.lastMoveSan}` : params.lastMoveSan;
    const suffix = params.resultReason ? `; ${say(params.resultReason)}` : '';
    return `${say('Arcane Gambit Chess: {0} played {1}. Replay our match:', sender, `${moveText}${badge}${suffix}`)}\n${params.url}`;
  }

  if (params.lastMoveSan) {
    const moveText = params.moveNumber ? `${params.moveNumber}. ${params.lastMoveSan}` : params.lastMoveSan;
    const move = `${moveText}${badge}`;
    const text = receiver
      ? say('Arcane Gambit Chess: {0} played {1}. Your move, {2}:', sender, move, receiver)
      : say('Arcane Gambit Chess: {0} played {1}. Your move:', sender, move);
    return `${text}\n${params.url}`;
  }

  const invite = receiver
    ? say('Arcane Gambit Chess: {0} wants to play chess with you, {1}. You are White, make the first move:', sender, receiver)
    : say('Arcane Gambit Chess: {0} wants to play chess with you. You are White, make the first move:', sender);
  return `${invite}\n${params.url}`;
}

export function buildWhatsAppDeepLink(shareText: string): string {
  return `https://wa.me/?text=${encodeURIComponent(shareText)}`;
}

/**
 * Formats a friendly relative move timestamp (e.g., "Just now", "4m ago", "2h ago").
 */
export function formatRelativeMoveTime(timestampMs: number, nowMs = Date.now()): string {
  const diffSec = Math.max(0, Math.floor((nowMs - timestampMs) / 1000));
  if (diffSec < 45) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  return `${diffDays}d ago`;
}

export function normalizeRivals(raw?: RivalProfile[] | null): RivalProfile[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Map<string, RivalProfile>();
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const name = sanitizePlayerName(item.name, '');
    if (!name) continue;
    const key = normalizeRivalKey(name);
    if (seen.has(key)) continue;
    const wins = Math.max(0, Math.floor(Number(item.wins) || 0));
    const losses = Math.max(0, Math.floor(Number(item.losses) || 0));
    const draws = Math.max(0, Math.floor(Number(item.draws) || 0));
    const gamesPlayed = Math.max(wins + losses + draws, Math.floor(Number(item.gamesPlayed) || 0));
    const storedSum = Math.max(0, Number(item.accuracySum) || 0);
    const accuracySum =
      item.accuracyScale === 2 || gamesPlayed === 0 ? storedSum : gameAccuracy(storedSum / gamesPlayed) * gamesPlayed;
    const brilliantMoves = Math.max(0, Math.floor(Number(item.brilliantMoves) || 0));
    seen.set(key, {
      id: typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `rival_${key}`,
      name,
      wins,
      losses,
      draws,
      gamesPlayed,
      accuracySum,
      accuracyScale: 2,
      brilliantMoves,
      lastPlayedIso:
        typeof item.lastPlayedIso === 'string' && item.lastPlayedIso
          ? item.lastPlayedIso
          : new Date().toISOString(),
    });
  }
  return Array.from(seen.values()).sort((a, b) => b.lastPlayedIso.localeCompare(a.lastPlayedIso));
}

export function findRivalByName(rivals: RivalProfile[], name: string): RivalProfile | null {
  const key = normalizeRivalKey(name);
  if (!key) return null;
  return rivals.find((r) => normalizeRivalKey(r.name) === key) ?? null;
}

export function upsertRivalProfile(
  rivals: RivalProfile[],
  rawName: string,
  nowIso = new Date().toISOString(),
): { rivals: RivalProfile[]; rival: RivalProfile | null } {
  const name = sanitizePlayerName(rawName, '');
  if (!name) return { rivals, rival: null };
  const key = normalizeRivalKey(name);
  const existing = rivals.find((r) => normalizeRivalKey(r.name) === key);
  if (existing) {
    const updated: RivalProfile = { ...existing, name, lastPlayedIso: nowIso };
    return {
      rival: updated,
      rivals: [updated, ...rivals.filter((r) => r.id !== existing.id)],
    };
  }
  const created: RivalProfile = {
    id: `rival_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    name,
    wins: 0,
    losses: 0,
    draws: 0,
    gamesPlayed: 0,
    accuracySum: 0,
    accuracyScale: 2,
    brilliantMoves: 0,
    lastPlayedIso: nowIso,
  };
  return {
    rival: created,
    rivals: [created, ...rivals].slice(0, 30),
  };
}

export function recordRivalryMatchResult(
  rivals: RivalProfile[],
  params: {
    rivalName: string;
    outcome: 'win' | 'loss' | 'draw';
    playerAccuracy: number;
    brilliantMoves: number;
    dateIso?: string;
  },
): RivalProfile[] {
  const cleanName = sanitizePlayerName(params.rivalName, '');
  if (!cleanName) return rivals;
  const nowIso = params.dateIso ?? new Date().toISOString();
  const { rivals: seeded, rival } = upsertRivalProfile(rivals, cleanName, nowIso);
  if (!rival) return rivals;

  const clampedAcc = Math.max(0, Math.min(100, Number(params.playerAccuracy) || 0));
  const clampedBrilliant = Math.max(0, Math.floor(Number(params.brilliantMoves) || 0));

  const updated: RivalProfile = {
    ...rival,
    wins: rival.wins + (params.outcome === 'win' ? 1 : 0),
    losses: rival.losses + (params.outcome === 'loss' ? 1 : 0),
    draws: rival.draws + (params.outcome === 'draw' ? 1 : 0),
    gamesPlayed: rival.gamesPlayed + 1,
    accuracySum: Math.round((rival.accuracySum + clampedAcc) * 10) / 10,
    brilliantMoves: rival.brilliantMoves + clampedBrilliant,
    lastPlayedIso: nowIso,
  };

  return [updated, ...seeded.filter((r) => r.id !== updated.id)];
}

/** Puts right what a finished game added, once moves that were still waiting have been graded. */
export function correctRivalryMatch(
  rivals: RivalProfile[],
  rivalName: string,
  change: { accuracy: number; brilliantMoves: number },
): RivalProfile[] {
  const rival = findRivalByName(rivals, rivalName);
  if (!rival || rival.gamesPlayed === 0) return rivals;
  const corrected: RivalProfile = {
    ...rival,
    accuracySum: Math.max(0, Math.round((rival.accuracySum + change.accuracy) * 10) / 10),
    brilliantMoves: Math.max(0, rival.brilliantMoves + change.brilliantMoves),
  };
  return rivals.map((r) => (r.id === rival.id ? corrected : r));
}

export function getRivalAverageAccuracy(rival: RivalProfile): number {
  if (!rival || rival.gamesPlayed <= 0) return 0;
  return Math.round((rival.accuracySum / rival.gamesPlayed) * 10) / 10;
}
