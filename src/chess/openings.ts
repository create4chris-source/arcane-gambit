import { Chess } from 'chess.js';

export interface OpeningEntry {
  name: string;
  moves: string[]; // UCI move list e.g. ['e2e4', 'c7c5']
}

// 42 classic chess openings & main-line variations for live Opening Name recognition & Engine Book replies
export const OPENING_BOOK_LINES: OpeningEntry[] = [
  // Open Games (1. e4 e5)
  { name: "King's Pawn Game", moves: ['e2e4'] },
  { name: "King's Pawn Opening", moves: ['e2e4', 'e7e5'] },
  { name: "King's Knight Opening", moves: ['e2e4', 'e7e5', 'g1f3'] },
  { name: 'Ruy Lopez (Spanish Opening)', moves: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1b5'] },
  { name: 'Ruy Lopez: Morphy Defense', moves: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1b5', 'a7a6', 'b5a4', 'g8f6', 'e1g1', 'f8e7'] },
  { name: 'Ruy Lopez: Berlin Defense', moves: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1b5', 'g8f6', 'e1g1', 'f6e4'] },
  { name: 'Italian Game', moves: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4'] },
  { name: 'Italian Game: Giuoco Piano', moves: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'f8c5', 'c2c3', 'g8f6', 'd2d3'] },
  { name: 'Italian Game: Evans Gambit', moves: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'f8c5', 'b2b4', 'c5b4', 'c2c3'] },
  { name: 'Italian Game: Two Knights Defense', moves: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'g8f6', 'd2d3', 'f8c5'] },
  { name: 'Scotch Game', moves: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'd2d4', 'e5d4', 'f3d4', 'g8f6'] },
  { name: 'Four Knights Game', moves: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'b1c3', 'g8f6', 'f1b5', 'f8b4'] },
  { name: "Petrov's Defense", moves: ['e2e4', 'e7e5', 'g1f3', 'g8f6', 'f3e5', 'd7d6', 'e5f3', 'f6e4'] },
  { name: 'Vienna Game', moves: ['e2e4', 'e7e5', 'b1c3', 'g8f6', 'f2f4', 'd7d5'] },
  { name: "King's Gambit", moves: ['e2e4', 'e7e5', 'f2f4', 'e5f4', 'g1f3', 'g7g5'] },
  { name: 'Philidor Defense', moves: ['e2e4', 'e7e5', 'g1f3', 'd7d6', 'd2d4', 'g8f6'] },

  // Semi-Open Games (1. e4 ...)
  { name: 'Sicilian Defense', moves: ['e2e4', 'c7c5'] },
  { name: 'Sicilian Defense: Open', moves: ['e2e4', 'c7c5', 'g1f3', 'd7d6', 'd2d4', 'c5d4', 'f3d4', 'g8f6', 'b1c3'] },
  { name: 'Sicilian Defense: Najdorf', moves: ['e2e4', 'c7c5', 'g1f3', 'd7d6', 'd2d4', 'c5d4', 'f3d4', 'g8f6', 'b1c3', 'a7a6', 'f1e2', 'e7e5'] },
  { name: 'Sicilian Defense: Dragon', moves: ['e2e4', 'c7c5', 'g1f3', 'd7d6', 'd2d4', 'c5d4', 'f3d4', 'g8f6', 'b1c3', 'g7g6', 'c1e3', 'f8g7'] },
  { name: 'Sicilian Defense: Classical', moves: ['e2e4', 'c7c5', 'g1f3', 'b8c6', 'd2d4', 'c5d4', 'f3d4', 'g8f6', 'b1c3', 'd7d6'] },
  { name: 'Sicilian Defense: Alapin', moves: ['e2e4', 'c7c5', 'c2c3', 'g8f6', 'e4e5', 'f6d5'] },
  { name: 'French Defense', moves: ['e2e4', 'e7e6', 'd2d4', 'd7d5'] },
  { name: 'French Defense: Advance', moves: ['e2e4', 'e7e6', 'd2d4', 'd7d5', 'e4e5', 'c7c5', 'c2c3', 'b8c6'] },
  { name: 'French Defense: Classical', moves: ['e2e4', 'e7e6', 'd2d4', 'd7d5', 'b1c3', 'g8f6', 'c1g5', 'f8e7'] },
  { name: 'French Defense: Winawer', moves: ['e2e4', 'e7e6', 'd2d4', 'd7d5', 'b1c3', 'f8b4', 'e4e5', 'c7c5'] },
  { name: 'Caro-Kann Defense', moves: ['e2e4', 'c7c6', 'd2d4', 'd7d5'] },
  { name: 'Caro-Kann Defense: Classical', moves: ['e2e4', 'c7c6', 'd2d4', 'd7d5', 'b1c3', 'd5e4', 'c3e4', 'c8f5'] },
  { name: 'Caro-Kann Defense: Advance', moves: ['e2e4', 'c7c6', 'd2d4', 'd7d5', 'e4e5', 'c8f5', 'g1f3', 'e7e6'] },
  { name: 'Scandinavian Defense', moves: ['e2e4', 'd7d5', 'e4d5', 'd8d5', 'b1c3', 'd5a5'] },
  { name: 'Pirc Defense', moves: ['e2e4', 'd7d6', 'd2d4', 'g8f6', 'b1c3', 'g7g6', 'g1f3', 'f8g7'] },
  { name: "Alekhine's Defense", moves: ['e2e4', 'g8f6', 'e4e5', 'f6d5', 'd2d4', 'd7d6'] },

  // Closed & Queen's Pawn Games (1. d4 ...)
  { name: "Queen's Pawn Game", moves: ['d2d4'] },
  { name: "Queen's Gambit", moves: ['d2d4', 'd7d5', 'c2c4'] },
  { name: "Queen's Gambit Declined", moves: ['d2d4', 'd7d5', 'c2c4', 'e7e6', 'b1c3', 'g8f6', 'c1g5', 'f8e7'] },
  { name: "Queen's Gambit Accepted", moves: ['d2d4', 'd7d5', 'c2c4', 'd5c4', 'g1f3', 'g8f6', 'e2e3', 'e7e6'] },
  { name: 'Slav Defense', moves: ['d2d4', 'd7d5', 'c2c4', 'c7c6', 'g1f3', 'g8f6', 'b1c3', 'd5c4'] },
  { name: 'London System', moves: ['d2d4', 'd7d5', 'c1f4', 'g8f6', 'e2e3', 'c7c5', 'c2c3', 'b8c6'] },
  { name: 'London System: Indian', moves: ['d2d4', 'g8f6', 'c1f4', 'd7d5', 'e2e3', 'e7e6', 'g1f3', 'f8d6'] },
  { name: "King's Indian Defense", moves: ['d2d4', 'g8f6', 'c2c4', 'g7g6', 'b1c3', 'f8g7', 'e2e4', 'd7d6', 'g1f3', 'e8g8'] },
  { name: 'Nimzo-Indian Defense', moves: ['d2d4', 'g8f6', 'c2c4', 'e7e6', 'b1c3', 'f8b4', 'e2e3', 'e8g8'] },
  { name: 'Grünfeld Defense', moves: ['d2d4', 'g8f6', 'c2c4', 'g7g6', 'b1c3', 'd7d5', 'c4d5', 'f6d5', 'e2e4', 'd5c3'] },
  { name: "Queen's Indian Defense", moves: ['d2d4', 'g8f6', 'c2c4', 'e7e6', 'g1f3', 'b7b6', 'g2g3', 'c8b7'] },
  { name: 'Catalan Opening', moves: ['d2d4', 'g8f6', 'c2c4', 'e7e6', 'g2g3', 'd7d5', 'f1g2', 'f8e7'] },
  { name: 'Dutch Defense', moves: ['d2d4', 'f7f5', 'g2g3', 'g8f6', 'f1g2', 'e7e6', 'g1f3', 'f8e7'] },
  { name: 'Benoni Defense', moves: ['d2d4', 'g8f6', 'c2c4', 'c7c5', 'd4d5', 'e7e6', 'b1c3', 'e6d5'] },

  // Flank Openings
  { name: 'English Opening', moves: ['c2c4', 'e7e5', 'b1c3', 'g8f6', 'g1f3', 'b8c6'] },
  { name: 'English Opening: Symmetrical', moves: ['c2c4', 'c7c5', 'b1c3', 'b8c6', 'g2g3', 'g7g6'] },
  { name: 'Réti Opening', moves: ['g1f3', 'd7d5', 'c2c4', 'e7e6', 'g2g3', 'g8f6'] },
  { name: "Bird's Opening", moves: ['f2f4', 'd7d5', 'g1f3', 'g8f6', 'e2e3', 'g7g6'] },

  // Names shown as soon as the defining move is played
  { name: "Petrov's Defense", moves: ['e2e4', 'e7e5', 'g1f3', 'g8f6'] },
  { name: 'Philidor Defense', moves: ['e2e4', 'e7e5', 'g1f3', 'd7d6'] },
  { name: 'Scotch Game', moves: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'd2d4'] },
  { name: 'Four Knights Game', moves: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'b1c3', 'g8f6'] },
  { name: 'Italian Game: Two Knights Defense', moves: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'g8f6'] },
  { name: 'Italian Game: Giuoco Piano', moves: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'f8c5'] },
  { name: 'Vienna Game', moves: ['e2e4', 'e7e5', 'b1c3'] },
  { name: "King's Gambit", moves: ['e2e4', 'e7e5', 'f2f4'] },
  { name: 'French Defense', moves: ['e2e4', 'e7e6'] },
  { name: 'Caro-Kann Defense', moves: ['e2e4', 'c7c6'] },
  { name: 'Scandinavian Defense', moves: ['e2e4', 'd7d5'] },
  { name: 'Pirc Defense', moves: ['e2e4', 'd7d6'] },
  { name: "Alekhine's Defense", moves: ['e2e4', 'g8f6'] },
  { name: "Queen's Gambit Declined", moves: ['d2d4', 'd7d5', 'c2c4', 'e7e6'] },
  { name: "Queen's Gambit Accepted", moves: ['d2d4', 'd7d5', 'c2c4', 'd5c4'] },
  { name: 'Slav Defense', moves: ['d2d4', 'd7d5', 'c2c4', 'c7c6'] },
  { name: 'London System', moves: ['d2d4', 'd7d5', 'c1f4'] },
  { name: 'Dutch Defense', moves: ['d2d4', 'f7f5'] },
  { name: 'English Opening', moves: ['c2c4'] },
  { name: 'Réti Opening', moves: ['g1f3'] },
  { name: "Bird's Opening", moves: ['f2f4'] },
];

interface BookNode {
  openingName: string;
  openingDepth: number;
  nextMoves: string[];
}

let cachedPositionBook: Map<string, BookNode> | null = null;

function fenKey(fen: string): string {
  // Position + turn + castling + ep
  return fen.split(' ').slice(0, 4).join(' ');
}

function buildPositionBook(): Map<string, BookNode> {
  if (cachedPositionBook) return cachedPositionBook;
  const map = new Map<string, BookNode>();

  for (const entry of OPENING_BOOK_LINES) {
    const chess = new Chess();
    for (let i = 0; i < entry.moves.length; i++) {
      const beforeKey = fenKey(chess.fen());
      const uci = entry.moves[i];

      let beforeNode = map.get(beforeKey);
      if (!beforeNode) {
        beforeNode = { openingName: '', openingDepth: 999, nextMoves: [] };
        map.set(beforeKey, beforeNode);
      }
      if (!beforeNode.nextMoves.includes(uci)) {
        beforeNode.nextMoves.push(uci);
      }

      const from = uci.slice(0, 2);
      const to = uci.slice(2, 4);
      const promotion = uci.length > 4 ? uci[4] : undefined;
      try {
        chess.move({ from, to, promotion });
      } catch {
        break;
      }

      const afterKey = fenKey(chess.fen());
      const isFinalMoveOfLine = i === entry.moves.length - 1;
      let afterNode = map.get(afterKey);
      if (!afterNode) {
        afterNode = {
          openingName: isFinalMoveOfLine ? entry.name : '',
          openingDepth: isFinalMoveOfLine ? entry.moves.length : 999,
          nextMoves: [],
        };
        map.set(afterKey, afterNode);
      } else if (isFinalMoveOfLine && (!afterNode.openingName || entry.moves.length <= afterNode.openingDepth)) {
        afterNode.openingName = entry.name;
        afterNode.openingDepth = entry.moves.length;
      }
    }
  }

  cachedPositionBook = map;
  return map;
}

export function lookupBookMoves(fen: string): string[] {
  const book = buildPositionBook();
  const node = book.get(fenKey(fen));
  return node ? node.nextMoves : [];
}

export function isBookMoveInPosition(fenBefore: string, moveUci: string): boolean {
  const candidates = lookupBookMoves(fenBefore);
  return candidates.includes(moveUci);
}

export function identifyOpening(fen: string, moveHistoryUci?: string[]): string | null {
  const book = buildPositionBook();
  const direct = book.get(fenKey(fen));
  if (direct && direct.openingName) return direct.openingName;

  if (moveHistoryUci && moveHistoryUci.length > 0) {
    // Walk history from start and keep the deepest matched opening name
    const chess = new Chess();
    let lastMatch: string | null = null;
    for (const uci of moveHistoryUci) {
      try {
        chess.move({
          from: uci.slice(0, 2),
          to: uci.slice(2, 4),
          promotion: uci.length > 4 ? uci[4] : undefined,
        });
        const node = book.get(fenKey(chess.fen()));
        if (node && node.openingName) {
          lastMatch = node.openingName;
        }
      } catch {
        break;
      }
    }
    return lastMatch;
  }

  return null;
}

export function pickRandomBookMove(fen: string): { uci: string; openingName: string | null } | null {
  const moves = lookupBookMoves(fen);
  if (moves.length === 0) return null;
  const uci = moves[Math.floor(Math.random() * moves.length)];
  const chess = new Chess(fen);
  try {
    chess.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      promotion: uci.length > 4 ? uci[4] : undefined,
    });
    const openingName = identifyOpening(chess.fen());
    return { uci, openingName };
  } catch {
    return null;
  }
}
