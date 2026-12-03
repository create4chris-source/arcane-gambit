import { BOT_TIERS } from './bots';
import type {
  GrandPrixPairing,
  GrandPrixParticipant,
  GrandPrixResult,
  GrandPrixState,
  MatchResult,
} from './types';

export const GRAND_PRIX_TOTAL_ROUNDS = 5;

const GRAND_PRIX_BOT_IDS = ['novice', 'tactician', 'scholar', 'enchanter', 'master'] as const;

export interface GrandPrixStandingRow {
  rank: number;
  participant: GrandPrixParticipant;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  points: number;
  tiebreak: number; // Sonneborn-Berger score
  crosstable: Record<string, '1' | '½' | '0' | '·' | '×'>;
}

export interface NextGrandPrixMatch {
  round: number;
  opponent: GrandPrixParticipant;
  playerColor: 'w' | 'b';
}

export function createGrandPrixTournament(
  playerName: string,
  playerElo: number,
): GrandPrixState {
  const safeName = playerName.trim() || 'You';
  const safeElo = Math.max(400, Math.min(2800, Math.round(playerElo || 1000)));

  const botParticipants: GrandPrixParticipant[] = GRAND_PRIX_BOT_IDS.map((botId) => {
    const bot = BOT_TIERS.find((b) => b.id === botId) ?? BOT_TIERS[0];
    return {
      id: bot.id,
      name: bot.name,
      title: bot.title,
      elo: bot.elo,
      isPlayer: false,
      botId: bot.id,
    };
  });

  const playerParticipant: GrandPrixParticipant = {
    id: 'player',
    name: safeName,
    title: 'Challenger',
    elo: safeElo,
    isPlayer: true,
  };

  // Canonical display list: Player + 5 Wizard Bots ordered ascending by Elo
  const participants: GrandPrixParticipant[] = [playerParticipant, ...botParticipants];

  // Circle-method ring order engineered so player faces escalating opponents R1..R5:
  // R1: novice (W), R2: tactician (B), R3: scholar (W), R4: enchanter (B), R5: master (W)
  const ring = ['novice', 'master', 'enchanter', 'scholar', 'tactician'];
  const pairings: GrandPrixPairing[] = [];

  for (let roundIdx = 0; roundIdx < GRAND_PRIX_TOTAL_ROUNDS; roundIdx++) {
    const round = roundIdx + 1;
    const p0 = 'player';
    const p1 = ring[0];
    const p2 = ring[1];
    const p3 = ring[2];
    const p4 = ring[3];
    const p5 = ring[4];

    // Alternate player color every round: W, B, W, B, W
    const playerIsWhite = roundIdx % 2 === 0;
    pairings.push({
      round,
      whiteId: playerIsWhite ? p0 : p1,
      blackId: playerIsWhite ? p1 : p0,
      result: null,
      simulated: false,
    });

    // Other two bot-vs-bot matches in this round
    const flipSecond = roundIdx % 2 === 1;
    pairings.push({
      round,
      whiteId: flipSecond ? p5 : p2,
      blackId: flipSecond ? p2 : p5,
      result: null,
      simulated: true,
    });

    const flipThird = roundIdx % 2 === 0;
    pairings.push({
      round,
      whiteId: flipThird ? p3 : p4,
      blackId: flipThird ? p4 : p3,
      result: null,
      simulated: true,
    });

    // Rotate ring right by 1 for next Berger round
    const last = ring.pop()!;
    ring.unshift(last);
  }

  return {
    id: `gp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    createdAtIso: new Date().toISOString(),
    currentRound: 1,
    status: 'active',
    participants,
    pairings,
    lastRoundHighlights: [],
    winnerId: null,
    championRewarded: false,
  };
}

/**
 * Realistic Elo-based bot-vs-bot simulation with white first-move edge and Elo-gap draw scaling.
 */
export function simulateBotMatchByElo(
  whiteElo: number,
  blackElo: number,
  rng: () => number = Math.random,
): GrandPrixResult {
  const diff = whiteElo + 25 - blackElo;
  const expectedWhite = 1 / (1 + Math.pow(10, -diff / 400));
  const drawProb = Math.max(0.06, Math.min(0.28, 0.24 * Math.exp(-Math.abs(diff) / 480)));
  const rawWhiteWin = Math.max(0.02, expectedWhite - drawProb / 2);
  const rawBlackWin = Math.max(0.02, 1 - expectedWhite - drawProb / 2);
  const total = rawWhiteWin + drawProb + rawBlackWin;

  const whiteCut = rawWhiteWin / total;
  const drawCut = (rawWhiteWin + drawProb) / total;
  const roll = rng();

  if (roll < whiteCut) return '1-0';
  if (roll < drawCut) return '1/2-1/2';
  return '0-1';
}

export function computeGrandPrixStandings(state: GrandPrixState): GrandPrixStandingRow[] {
  const stats = new Map<
    string,
    {
      participant: GrandPrixParticipant;
      played: number;
      wins: number;
      draws: number;
      losses: number;
      points: number;
      crosstable: Record<string, '1' | '½' | '0' | '·' | '×'>;
    }
  >();

  for (const p of state.participants) {
    const crosstable: Record<string, '1' | '½' | '0' | '·' | '×'> = {};
    for (const opp of state.participants) {
      crosstable[opp.id] = opp.id === p.id ? '×' : '·';
    }
    stats.set(p.id, {
      participant: p,
      played: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      points: 0,
      crosstable,
    });
  }

  for (const pairing of state.pairings) {
    if (!pairing.result) continue;
    const white = stats.get(pairing.whiteId);
    const black = stats.get(pairing.blackId);
    if (!white || !black) continue;

    white.played += 1;
    black.played += 1;

    if (pairing.result === '1-0') {
      white.wins += 1;
      white.points += 1;
      black.losses += 1;
      white.crosstable[black.participant.id] = '1';
      black.crosstable[white.participant.id] = '0';
    } else if (pairing.result === '0-1') {
      black.wins += 1;
      black.points += 1;
      white.losses += 1;
      white.crosstable[black.participant.id] = '0';
      black.crosstable[white.participant.id] = '1';
    } else {
      white.draws += 1;
      black.draws += 1;
      white.points += 0.5;
      black.points += 0.5;
      white.crosstable[black.participant.id] = '½';
      black.crosstable[white.participant.id] = '½';
    }
  }

  // Compute Sonneborn-Berger tiebreak:
  // Sum of full points of defeated opponents + half points of drawn opponents
  const rows: GrandPrixStandingRow[] = [];
  for (const entry of stats.values()) {
    let sb = 0;
    for (const pairing of state.pairings) {
      if (!pairing.result) continue;
      if (pairing.whiteId === entry.participant.id) {
        const oppPoints = stats.get(pairing.blackId)?.points ?? 0;
        if (pairing.result === '1-0') sb += oppPoints;
        else if (pairing.result === '1/2-1/2') sb += oppPoints * 0.5;
      } else if (pairing.blackId === entry.participant.id) {
        const oppPoints = stats.get(pairing.whiteId)?.points ?? 0;
        if (pairing.result === '0-1') sb += oppPoints;
        else if (pairing.result === '1/2-1/2') sb += oppPoints * 0.5;
      }
    }

    rows.push({
      rank: 0,
      participant: entry.participant,
      played: entry.played,
      wins: entry.wins,
      draws: entry.draws,
      losses: entry.losses,
      points: Number(entry.points.toFixed(1)),
      tiebreak: Number(sb.toFixed(2)),
      crosstable: entry.crosstable,
    });
  }

  rows.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.tiebreak !== a.tiebreak) return b.tiebreak - a.tiebreak;
    // Head-to-head tiebreaker if they have played
    const h2h = a.crosstable[b.participant.id];
    if (h2h === '1') return -1;
    if (h2h === '0') return 1;
    if (b.wins !== a.wins) return b.wins - a.wins;
    return b.participant.elo - a.participant.elo;
  });

  rows.forEach((row, idx) => {
    row.rank = idx + 1;
  });

  return rows;
}

export function getNextPlayerPairing(state: GrandPrixState): NextGrandPrixMatch | null {
  if (state.status === 'completed') return null;
  const pairing = state.pairings.find(
    (p) =>
      p.round === state.currentRound &&
      p.result === null &&
      (p.whiteId === 'player' || p.blackId === 'player'),
  );
  if (!pairing) return null;

  const playerColor: 'w' | 'b' = pairing.whiteId === 'player' ? 'w' : 'b';
  const oppId = playerColor === 'w' ? pairing.blackId : pairing.whiteId;
  const opponent = state.participants.find((p) => p.id === oppId);
  if (!opponent) return null;

  return {
    round: pairing.round,
    opponent,
    playerColor,
  };
}

function shortWizardName(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length <= 1) return name;
  // Keep iconic short names like "Pip", "Bramwell", "Seraphina", "Lord Malakor", "Lyra"
  if (parts[0] === 'Lord' || parts[0] === 'Archivist') {
    return `${parts[0]} ${parts[1]}`;
  }
  return parts[0];
}

export function recordGrandPrixRound(
  state: GrandPrixState,
  roundNumber: number,
  playerMatchResult: MatchResult,
  rng: () => number = Math.random,
): {
  nextState: GrandPrixState;
  standings: GrandPrixStandingRow[];
  playerRank: number;
  wonTournament: boolean;
  newlyEarnedTrophy: boolean;
} {
  const participantMap = new Map(state.participants.map((p) => [p.id, p]));
  const highlights: string[] = [];

  const nextPairings = state.pairings.map((pairing) => {
    if (pairing.round !== roundNumber || pairing.result !== null) {
      return pairing;
    }

    const involvesPlayer = pairing.whiteId === 'player' || pairing.blackId === 'player';
    if (involvesPlayer) {
      const playerIsWhite = pairing.whiteId === 'player';
      let result: GrandPrixResult;
      if (playerMatchResult === 'draw') {
        result = '1/2-1/2';
      } else if (playerMatchResult === 'win') {
        result = playerIsWhite ? '1-0' : '0-1';
      } else {
        result = playerIsWhite ? '0-1' : '1-0';
      }
      return { ...pairing, result, simulated: false };
    }

    // Simulate bot-vs-bot match using their Elo ratings
    const white = participantMap.get(pairing.whiteId);
    const black = participantMap.get(pairing.blackId);
    const simResult = simulateBotMatchByElo(white?.elo ?? 1200, black?.elo ?? 1200, rng);
    const wName = shortWizardName(white?.name ?? pairing.whiteId);
    const bName = shortWizardName(black?.name ?? pairing.blackId);

    if (simResult === '1-0') {
      highlights.push(`${wName} defeated ${bName} (1–0)`);
    } else if (simResult === '0-1') {
      highlights.push(`${bName} defeated ${wName} (0–1)`);
    } else {
      highlights.push(`${wName} drew ${bName} (½–½)`);
    }

    return { ...pairing, result: simResult, simulated: true };
  });

  const allCompleted = nextPairings.every((p) => p.result !== null);
  const nextRound = allCompleted
    ? GRAND_PRIX_TOTAL_ROUNDS
    : Math.min(GRAND_PRIX_TOTAL_ROUNDS, roundNumber + 1);

  const tentativeState: GrandPrixState = {
    ...state,
    currentRound: nextRound,
    status: allCompleted ? 'completed' : 'active',
    pairings: nextPairings,
    lastRoundHighlights: highlights.length > 0 ? highlights : state.lastRoundHighlights,
  };

  const standings = computeGrandPrixStandings(tentativeState);
  const playerRow = standings.find((r) => r.participant.isPlayer);
  const playerRank = playerRow?.rank ?? 6;
  const winnerId = allCompleted ? (standings[0]?.participant.id ?? null) : null;
  const wonTournament = allCompleted && winnerId === 'player';
  const newlyEarnedTrophy = wonTournament && !state.championRewarded;

  const nextState: GrandPrixState = {
    ...tentativeState,
    winnerId,
    championRewarded: state.championRewarded || wonTournament,
  };

  return {
    nextState,
    standings,
    playerRank,
    wonTournament,
    newlyEarnedTrophy,
  };
}

export function normalizeGrandPrixState(raw: unknown): GrandPrixState | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<GrandPrixState>;
  if (
    typeof candidate.id !== 'string' ||
    !Array.isArray(candidate.participants) ||
    candidate.participants.length !== 6 ||
    !Array.isArray(candidate.pairings) ||
    candidate.pairings.length !== 15
  ) {
    return null;
  }

  return {
    id: candidate.id,
    createdAtIso:
      typeof candidate.createdAtIso === 'string'
        ? candidate.createdAtIso
        : new Date().toISOString(),
    currentRound:
      typeof candidate.currentRound === 'number' &&
      candidate.currentRound >= 1 &&
      candidate.currentRound <= GRAND_PRIX_TOTAL_ROUNDS
        ? Math.floor(candidate.currentRound)
        : 1,
    status: candidate.status === 'completed' ? 'completed' : 'active',
    participants: candidate.participants,
    pairings: candidate.pairings,
    lastRoundHighlights: Array.isArray(candidate.lastRoundHighlights)
      ? candidate.lastRoundHighlights.filter((s): s is string => typeof s === 'string')
      : [],
    winnerId: typeof candidate.winnerId === 'string' ? candidate.winnerId : null,
    championRewarded: Boolean(candidate.championRewarded),
  };
}

export function formatGrandPrixPoints(points: number): string {
  if (Number.isInteger(points)) return `${points}`;
  return `${Math.floor(points)}½`;
}
