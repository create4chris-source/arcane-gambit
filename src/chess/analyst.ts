import { Chess } from 'chess.js';
import { getBotById } from './bots';
import { botSearchOptions, pickHumanMove } from './botPolicy';
import { explainMove, gradeMove, winChance } from './classify';
import type { MoveEvaluationOutput } from './engine';
import { identifyOpening, isBookMoveInPosition, pickRandomBookMove } from './openings';
import type { CriticalPositionHint } from './types';
import { MATE_CP, type UciEngine } from './uciEngine';

/** Time given to a position the player is waiting on. Usually far less is needed. */
const FOREGROUND_MS = 450;
/** Upper bound for thinking on the player's time. */
const BACKGROUND_MS = 1500;

export interface BotMoveResult {
  uci: string | null;
  san: string | null;
  evalCp: number;
  mateIn: number | null;
  depth: number;
  isBook: boolean;
  openingName: string | null;
}

const toSan = (fen: string, uci: string | null | undefined): string | null => {
  if (!uci) return null;
  try {
    return new Chess(fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san;
  } catch {
    return null;
  }
};

/** Chess-level questions answered with Stockfish. */
export class Analyst {
  constructor(private readonly engine: UciEngine) {}

  get isDown(): boolean {
    return this.engine.isDown;
  }

  shutDown(): void {
    this.engine.fail(new Error('Shut down'));
  }

  /** Starts studying a position on the player's time so their move can be graded at once. */
  prepare(fen: string): void {
    if (new Chess(fen).isGameOver()) return;
    this.engine.analyse(fen, BACKGROUND_MS, true).catch(() => {});
  }

  async botMove(fen: string, botId: string, historyUci?: string[]): Promise<BotMoveResult> {
    const bot = getBotById(botId);
    const chess = new Chess(fen);
    const sign = chess.turn() === 'w' ? 1 : -1;
    const empty = { depth: 0, isBook: false, openingName: null };
    if (chess.isGameOver()) return { uci: null, san: null, evalCp: 0, mateIn: null, ...empty };

    if (bot.useOpeningBook) {
      const pick = pickRandomBookMove(fen);
      const san = toSan(fen, pick?.uci);
      if (pick && san) {
        return { uci: pick.uci, san, evalCp: 20, mateIn: null, depth: 0, isBook: true, openingName: pick.openingName };
      }
    }

    const outcome = await this.engine.search({ fen, historyUci, ...botSearchOptions(bot) });
    const line = bot.engine.human
      ? pickHumanMove(outcome.lines, bot.engine.human.temperatureCp)
      : (outcome.lines.find((l) => l.uci === outcome.bestMove) ?? outcome.lines[0]);
    const uci = bot.engine.human ? (line?.uci ?? outcome.bestMove) : outcome.bestMove;
    const san = toSan(fen, uci);
    if (!uci || !san) throw new Error('Engine returned no playable move');
    return {
      ...empty,
      uci,
      san,
      evalCp: (line?.cp ?? 0) * sign,
      mateIn: line?.mate != null ? line.mate * sign : null,
      depth: outcome.depth,
    };
  }

  async evaluateMove(
    fenBefore: string,
    moveUci: string,
    fenAfter: string,
    moveHistoryUci: string[] = [],
  ): Promise<MoveEvaluationOutput> {
    const chessBefore = new Chess(fenBefore);
    const chessAfter = new Chess(fenAfter);
    const sign = chessBefore.turn() === 'w' ? 1 : -1;

    const before = await this.engine.analyse(fenBefore, FOREGROUND_MS);
    const known = before.lines.find((l) => l.uci === moveUci);

    // All of these are from the mover's perspective.
    let playedCp: number;
    let mate: number | null = null;
    let replyUci: string | undefined;
    if (chessAfter.isCheckmate()) {
      playedCp = MATE_CP;
      mate = 1;
    } else if (chessAfter.isDraw()) {
      playedCp = 0;
    } else if (known) {
      playedCp = known.cp;
      mate = known.mate;
      replyUci = known.pv[1];
    } else {
      const after = await this.engine.analyse(fenAfter, FOREGROUND_MS);
      const top = after.lines[0];
      playedCp = -(top?.cp ?? 0);
      mate = top?.mate != null ? -top.mate : null;
      replyUci = top?.uci;
    }

    const openingName = identifyOpening(fenAfter, moveHistoryUci);
    const grade = gradeMove({
      fenBefore,
      playedUci: moveUci,
      linesBefore: before.lines,
      playedCp,
      isBook: isBookMoveInPosition(fenBefore, moveUci),
      previousUci: moveHistoryUci[moveHistoryUci.length - 2] ?? null,
    });
    const best = before.lines[0];
    const bestMoveUci = best?.uci ?? null;
    const bestMoveSan = toSan(fenBefore, bestMoveUci);

    return {
      classification: grade.classification,
      evalBeforeCp: (best?.cp ?? playedCp) * sign,
      evalAfterCp: playedCp * sign,
      mateIn: mate !== null ? mate * sign : null,
      cpLoss: Math.round(grade.cpLoss),
      accuracy: grade.accuracy,
      bestMoveUci,
      bestMoveSan,
      explanation: explainMove({
        grade,
        fenBefore,
        fenAfter,
        playedUci: moveUci,
        bestSan: bestMoveSan,
        mateForMover: mate,
        mateMissed: best?.mate ?? null,
        replyUci,
        openingName,
      }),
      openingName,
    };
  }

  async evaluatePosition(fen: string) {
    const sign = new Chess(fen).turn() === 'w' ? 1 : -1;
    const outcome = await this.engine.analyse(fen, FOREGROUND_MS);
    const top = outcome.lines[0];
    return {
      evalCp: (top?.cp ?? 0) * sign,
      mateIn: top?.mate != null ? top.mate * sign : null,
      bestMoveUci: top?.uci ?? null,
      bestMoveSan: toSan(fen, top?.uci),
      depth: outcome.depth,
    };
  }

  /** "Critical" = one or two moves hold the position and everything else clearly drops it. */
  async criticalPosition(fen: string): Promise<CriticalPositionHint> {
    const quiet = { isCritical: false, winningMoveCount: 0, dropCp: 0, keyPieceSquare: null };
    const chess = new Chess(fen);
    if (chess.isGameOver() || chess.moves().length < 2) return quiet;
    const { lines } = await this.engine.analyse(fen, BACKGROUND_MS, true);
    if (lines.length < 2 || lines[0].cp < -80) return quiet;
    const bestWin = winChance(lines[0].cp);
    const firstDrop = lines.findIndex((l) => bestWin - winChance(l.cp) >= 12);
    if (firstDrop === -1) return quiet;
    return {
      isCritical: true,
      winningMoveCount: firstDrop,
      dropCp: Math.min(9999, Math.round(lines[0].cp - lines[firstDrop].cp)),
      keyPieceSquare: lines[0].uci.slice(0, 2) as CriticalPositionHint['keyPieceSquare'],
    };
  }
}
