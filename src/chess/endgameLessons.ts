import type { Chess, Color, PieceSymbol, Square } from 'chess.js';
import type { DojoOverlaySquare, EndgameDrill } from './types';

/** First square holding this piece, or undefined once it has left the board. */
const find = (chess: Chess, color: Color, type: PieceSymbol): Square | undefined =>
  chess.findPiece({ color, type })[0];

const mark = (tone: DojoOverlaySquare['tone'], ...squares: Square[]): DojoOverlaySquare[] =>
  squares.map((square) => ({ square, tone }));

const label = (square: Square, tone: DojoOverlaySquare['tone'], text: string): DojoOverlaySquare => ({
  square,
  tone,
  label: text,
});

const rankOf = (square: Square): number => Number(square[1]);
const fileOf = (square: Square): number => 'abcdefgh'.indexOf(square[0]);
const distance = (a: Square, b: Square): number =>
  Math.max(Math.abs(fileOf(a) - fileOf(b)), Math.abs(rankOf(a) - rankOf(b)));

/**
 * Endgame drills whose coaching lives next to the position it describes.
 * Every start position is checked against Stockfish in dojoAccuracy.test.ts.
 */
export const EXTRA_ENDGAME_DRILLS: EndgameDrill[] = [
  {
    id: 'dojo-ladder',
    order: 9,
    title: 'Ladder mate with two rooks',
    subtitle: 'Walk the king to the edge with two rooks taking turns. Your own king can stay home.',
    category: 'Checkmate',
    difficulty: 'Fundamentals',
    fen: '8/8/8/3k4/8/8/8/R3K2R w - - 0 1',
    playerColor: 'w',
    objective: 'checkmate',
    objectiveLabel: 'Mate in 12',
    maxMoves: 12,
    starThresholds: [7, 9, 12],
    openingTip:
      'One rook guards a rank, the other checks on the next rank. Start by cutting the king off with a rook on the 4th rank.',
    coach: (chess) => {
      const king = find(chess, 'b', 'k')!;
      const rooks = chess.findPiece({ color: 'w', type: 'r' });
      const attacked = rooks.some((r) => distance(r, king) === 1);
      return {
        squares: mark('cyan', `a${rankOf(king)}` as Square, `h${rankOf(king)}` as Square),
        tip: attacked
          ? 'Your rook is being chased. Slide it to the far side of the same rank so the ladder stays intact.'
          : 'Leave one rook guarding the rank next to the king and check with the other. Repeat until the king runs out of ranks.',
      };
    },
  },
  {
    id: 'dojo-bishop-knight',
    order: 10,
    title: 'Mate with bishop and knight',
    subtitle: 'The hardest basic mate. The king must be driven to a corner your bishop controls.',
    category: 'Checkmate',
    difficulty: 'Master',
    fen: '4k3/8/4K3/4N3/8/8/8/5B2 w - - 0 1',
    playerColor: 'w',
    objective: 'checkmate',
    objectiveLabel: 'Mate in 26',
    maxMoves: 26,
    starThresholds: [16, 21, 26],
    openingTip:
      'Your bishop runs on light squares, so mate happens on a8 or h1. Push the king along the back rank toward a8.',
    coach: (chess) => {
      const king = find(chess, 'b', 'k')!;
      const nearCorner = distance(king, 'a8') <= 2;
      return {
        squares: [label('a8', 'gold', 'Mate'), label('h8', 'amber', 'Wrong')],
        tip: nearCorner
          ? 'The king is near a8. Bring your king to b6, take away the last dark squares with the knight and finish with a bishop check.'
          : 'The bishop covers light squares, so your knight and king must cover the dark ones. Keep the king away from h8, where no mate can be forced.',
      };
    },
  },
  {
    id: 'dojo-opposition-defense',
    order: 11,
    title: 'Hold the draw: opposition',
    subtitle: 'A pawn down with only your king. One move draws and every other move loses.',
    category: 'Pawn Endgame',
    difficulty: 'Fundamentals',
    fen: '4k3/8/8/4K3/4P3/8/8/8 b - - 0 1',
    playerColor: 'b',
    objective: 'hold_draw',
    objectiveLabel: 'Hold the draw (14 moves)',
    maxMoves: 14,
    starThresholds: [14, 14, 14],
    openingTip:
      'Face the White king with exactly one square between you while it is White’s turn. That is the opposition, and only one move takes it.',
    coach: (chess) => {
      const enemy = find(chess, 'w', 'k')!;
      const pawn = find(chess, 'w', 'p');
      const facing = `${enemy[0]}${rankOf(enemy) + 2}`;
      const squares = rankOf(enemy) <= 6 ? [label(facing as Square, 'cyan', 'Oppose')] : [];
      const ahead = pawn && rankOf(pawn) >= 6;
      return {
        squares: pawn ? [...squares, label(pawn, 'amber', 'Pawn')] : squares,
        tip: ahead
          ? 'When you must step back, retreat straight back in front of the pawn, never diagonally. Then you can meet the White king head on.'
          : 'Stay in front of the pawn. When the White king steps forward, step directly opposite it.',
      };
    },
  },
  {
    id: 'dojo-rook-pawn',
    order: 12,
    title: 'Hold the draw: rook pawn',
    subtitle: 'An a- or h-pawn cannot win if your king reaches the corner in front of it.',
    category: 'Pawn Endgame',
    difficulty: 'Fundamentals',
    fen: '8/8/8/2k5/8/K7/P7/8 b - - 0 1',
    playerColor: 'b',
    objective: 'hold_draw',
    objectiveLabel: 'Hold the draw (14 moves)',
    maxMoves: 14,
    starThresholds: [14, 14, 14],
    openingTip:
      'Keep your king close to the a-file. If you reach a8 or b7 in front of the pawn, White can only stalemate you.',
    coach: (chess) => ({
      squares: [label('a8', 'gold', 'Corner'), ...mark('cyan', 'b7', 'b8')],
      tip:
        distance(find(chess, 'b', 'k')!, 'a8') <= 2
          ? 'You hold the corner. Shuffle between a8, b8, a7 and b7. White cannot chase you out.'
          : 'Head for the corner in front of the pawn. The White king has no file on the far side to go around you.',
    }),
  },
  {
    id: 'dojo-breakthrough',
    order: 13,
    title: 'Pawn breakthrough',
    subtitle: 'Three pawns against three, no pieces near. Sacrifice two pawns to queen the third.',
    category: 'Pawn Endgame',
    difficulty: 'Intermediate',
    fen: '8/ppp5/8/PPP5/8/6k1/8/6K1 w - - 0 1',
    playerColor: 'w',
    objective: 'promote_safely',
    objectiveLabel: 'Break through',
    maxMoves: 10,
    starThresholds: [6, 8, 10],
    openingTip:
      'Push the middle pawn first: b6! Whichever way Black captures, one of your other pawns gets a clear road.',
    coach: (chess, moves) => {
      const after = [chess.get('a7'), chess.get('c7')];
      const tookWithA = !after[0];
      const tookWithC = !after[1];
      return {
        squares: moves === 0 ? [label('b6', 'gold', 'Break')] : mark('cyan', 'a6', 'c6'),
        tip:
          tookWithA && !tookWithC
            ? 'Black took with the a-pawn, so play c6! The b7 pawn gets pulled away and your a-pawn runs.'
            : tookWithC && !tookWithA
              ? 'Black took with the c-pawn, so play a6! The b7 pawn gets pulled away and your c-pawn runs.'
              : 'Do not recapture out of habit. Count moves and push the pawn with the clear path.',
      };
    },
  },
  {
    id: 'dojo-triangulation',
    order: 14,
    title: 'Triangulation',
    subtitle: 'Lose a move on purpose so that Black is the one who has to give way.',
    category: 'Pawn Endgame',
    difficulty: 'Master',
    fen: '2k5/8/p1P5/P2K4/8/8/8/8 w - - 0 1',
    playerColor: 'w',
    objective: 'promote_safely',
    objectiveLabel: 'Win the a6 pawn',
    maxMoves: 26,
    starThresholds: [16, 21, 26],
    openingTip:
      'If it were Black’s turn here you would win. Walk your king in a triangle, d5–c4–d4–d5, while Black has only two squares to use.',
    coach: (chess, moves) => {
      const enemy = find(chess, 'b', 'k')!;
      const target = chess.get('a6');
      if (!target) {
        return {
          squares: mark('gold', 'a8'),
          tip: 'The a6 pawn is gone. Bring your king in front of your pawns and shepherd one home.',
        };
      }
      return {
        squares: [...mark('cyan', 'c4', 'd4', 'd5'), label('a6', 'amber', 'Target')],
        tip:
          moves > 0 && enemy === 'c8'
            ? 'With Black’s king on c8 you want your king on d5 with Black to move. Then Kc5 and Kb6 follow.'
            : 'While Black’s king is on d8, make your spare move with Kd4 or Kc4. Step back to d5 when it returns to c8.',
      };
    },
  },
  {
    id: 'dojo-outside-passer',
    order: 15,
    title: 'Outside passed pawn',
    subtitle: 'Use the far pawn as a decoy, then eat the pawns on the other wing.',
    category: 'Pawn Endgame',
    difficulty: 'Intermediate',
    fen: '8/5p2/3k2p1/7p/P6P/3K2P1/5P2/8 w - - 0 1',
    playerColor: 'w',
    objective: 'promote_safely',
    objectiveLabel: 'Promote a pawn',
    maxMoves: 26,
    starThresholds: [16, 21, 26],
    openingTip:
      'Centralise your king and push the a-pawn. Black’s king has to go and stop it, which leaves the kingside pawns alone.',
    coach: (chess) => {
      const decoy = chess.get('a4') || chess.get('a5') || chess.get('a6') || chess.get('a7');
      return {
        squares: [...mark('cyan', 'e5', 'f6'), label('g6', 'amber', 'Target')],
        tip: decoy
          ? 'The a-pawn does not have to queen. Its job is to drag Black’s king to the a-file while yours walks to the kingside.'
          : 'The decoy did its job. Win the kingside pawns with your king and make a new passed pawn there.',
      };
    },
  },
  {
    id: 'dojo-reti',
    order: 16,
    title: 'Réti’s idea',
    subtitle: 'Two moves too slow to catch the h-pawn, and still a draw. The most famous king walk in chess.',
    category: 'Pawn Endgame',
    difficulty: 'Master',
    fen: '7K/8/k1P5/7p/8/8/8/8 w - - 0 1',
    playerColor: 'w',
    objective: 'hold_draw',
    objectiveLabel: 'Hold the draw (10 moves)',
    maxMoves: 10,
    starThresholds: [10, 10, 10],
    openingTip:
      'Walk down the long diagonal: Kg7! Every step chases the h-pawn and also comes closer to your own c-pawn.',
    coach: (chess) => ({
      squares: chess.get('c6') || chess.get('c7')
        ? [...mark('cyan', 'g7', 'f6', 'e5'), ...mark('gold', 'd6', 'g4')]
        : [],
      tip: 'If Black spends a move stopping your c-pawn, chase the h-pawn. If Black runs the h-pawn, go to d6 and queen your own pawn.',
    }),
  },
  {
    id: 'dojo-rook-skewer',
    order: 17,
    title: 'The rook skewer trick',
    subtitle: 'Your rook is stuck in front of its own pawn. Free it with one tactical move.',
    category: 'Rook Endgame',
    difficulty: 'Intermediate',
    fen: 'R7/P4k2/8/8/8/8/r7/6K1 w - - 0 1',
    playerColor: 'w',
    objective: 'win_piece',
    objectiveLabel: 'Win the rook',
    maxMoves: 16,
    starThresholds: [10, 13, 16],
    openingTip:
      'Black’s king is on the 7th rank, and that is the mistake. Play Rh8! and if Rxa7, then Rh7+ skewers king and rook.',
    coach: (chess) => {
      const rook = find(chess, 'w', 'r');
      const freed = rook ? rook !== 'a8' : true;
      return {
        squares: [label('h8', 'gold', 'Free'), label('h7', 'cyan', 'Skewer'), label('a7', 'emerald', 'Pawn')],
        tip: freed
          ? 'You threaten a8=Q. If the checks come, walk your king toward the rook until they run out.'
          : 'The rook has to leave a8 with a threat. Look for the square that also sets up a check along the 7th rank.',
      };
    },
  },
  {
    id: 'dojo-vancura',
    order: 18,
    title: 'Vančura’s drawing method',
    subtitle: 'Hold rook against rook and a-pawn by attacking the pawn from the side.',
    category: 'Rook Endgame',
    difficulty: 'Master',
    fen: 'R7/8/P4rk1/8/8/4K3/8/8 b - - 0 1',
    playerColor: 'b',
    objective: 'hold_draw',
    objectiveLabel: 'Hold the draw (14 moves)',
    maxMoves: 14,
    starThresholds: [14, 14, 14],
    openingTip:
      'Keep your rook on the 6th rank hitting a6, so White’s rook is tied to a8. Keep your king on g7 or h7.',
    coach: (chess) => {
      const enemy = find(chess, 'w', 'k')!;
      const pawnOnSeventh = Boolean(chess.get('a7'));
      return {
        squares: [...mark('cyan', 'f6', 'e6'), ...mark('emerald', 'g7', 'h7')],
        tip: pawnOnSeventh
          ? 'The pawn went to a7. Put your rook behind it on the a-file and keep your king on g7 or h7.'
          : distance(enemy, 'a6') <= 2
            ? 'White’s king has come to defend the pawn. Check it from the side with your rook, then return to the 6th rank.'
            : 'Shift between g7 and h7 and keep the rook on the 6th rank. White cannot free the rook without dropping a6.',
      };
    },
  },
  {
    id: 'dojo-queen-vs-pawn',
    order: 19,
    title: 'Queen against a pawn on the 7th',
    subtitle: 'The pawn is one step from queening. Use checks to win time for your king.',
    category: 'Queen Endgame',
    difficulty: 'Intermediate',
    fen: 'Q7/1K6/8/8/8/8/3pk3/8 w - - 0 1',
    playerColor: 'w',
    objective: 'stop_pawn',
    objectiveLabel: 'Win the d2 pawn',
    maxMoves: 30,
    starThresholds: [20, 25, 30],
    openingTip:
      'Check your way closer until Black’s king must stand on d1 in front of its own pawn. That gives your king one free step.',
    coach: (chess) => {
      const enemy = find(chess, 'b', 'k')!;
      const mine = find(chess, 'w', 'k')!;
      return {
        squares: [label('d1', 'gold', 'Block'), ...mark('cyan', 'e4', 'd3', 'e3')],
        tip:
          enemy === 'd1'
            ? distance(mine, 'd2') <= 2
              ? 'Your king is close enough. Take the pawn or go for mate.'
              : 'Black’s king blocks its own pawn. Use this moment to bring your king one step closer.'
            : 'Keep checking in a staircase: e8, e4, d3, e3. Do not let the pawn promote while Black’s king is off d1.',
      };
    },
  },
  {
    id: 'dojo-queen-stalemate',
    order: 20,
    title: 'Hold the draw: bishop pawn',
    subtitle: 'A lone c-pawn on the 7th can hold a queen, thanks to a stalemate trick in the corner.',
    category: 'Queen Endgame',
    difficulty: 'Intermediate',
    fen: '8/8/8/8/4K3/1Q6/2p5/1k6 b - - 0 1',
    playerColor: 'b',
    objective: 'hold_draw',
    objectiveLabel: 'Hold the draw (10 moves)',
    maxMoves: 10,
    starThresholds: [10, 10, 10],
    openingTip:
      'Do not block your own pawn with Kc1. Step into the corner with Ka1! and if the queen takes on c2, it is stalemate.',
    coach: (chess) => ({
      squares: chess.get('c2') ? [label('a1', 'gold', 'Corner'), label('c1', 'amber', 'Avoid')] : [],
      tip: chess.get('c2')
        ? 'Swing between b1, a1 and b2. Each time the queen checks on the b-file near you, the corner saves you.'
        : 'Keep checking or trade queens. A bare queen against a queen is a draw.',
    }),
  },
  {
    id: 'dojo-queen-vs-rook',
    order: 21,
    title: 'Queen against rook',
    subtitle: 'From Philidor’s position, force the rook away from its king and pick it up with a fork.',
    category: 'Queen Endgame',
    difficulty: 'Master',
    fen: '1k6/1r6/2K5/Q7/8/8/8/8 w - - 0 1',
    playerColor: 'w',
    objective: 'win_piece',
    objectiveLabel: 'Win the rook',
    maxMoves: 18,
    starThresholds: [8, 13, 18],
    openingTip:
      'If it were Black’s turn, the rook would have to leave its king. Lose a move with Qe5+, Qa1+ and Qa5 to pass the turn.',
    coach: (chess) => {
      const rook = find(chess, 'b', 'r');
      const king = find(chess, 'b', 'k')!;
      const apart = rook ? distance(rook, king) > 1 : false;
      return {
        squares: rook
          ? [label(rook, 'amber', 'Target'), ...mark('cyan', 'e5', 'a1', 'a5')]
          : mark('cyan', 'a5'),
        tip: apart
          ? 'The rook has left its king. Look for a check that hits both, usually along a diagonal.'
          : 'King and rook are holding hands. Use the triangle e5, a1, a5 so that Black is to move in this same position.',
      };
    },
  },
  {
    id: 'dojo-wrong-bishop',
    order: 22,
    title: 'Hold the draw: wrong bishop',
    subtitle: 'A bishop and a pawn up, and White still cannot win. The h8 corner is the reason.',
    category: 'Bishop Endgame',
    difficulty: 'Intermediate',
    fen: '8/5k2/8/7P/5K2/3B4/8/8 b - - 0 1',
    playerColor: 'b',
    objective: 'hold_draw',
    objectiveLabel: 'Hold the draw (14 moves)',
    maxMoves: 14,
    starThresholds: [14, 14, 14],
    openingTip:
      'The pawn queens on h8, a dark square, and White’s bishop only touches light ones. Get your king to that corner.',
    coach: (chess) => ({
      squares: [label('h8', 'gold', 'Corner'), ...mark('cyan', 'g8', 'g7')],
      tip:
        distance(find(chess, 'b', 'k')!, 'h8') <= 1
          ? 'You are home. Move between h8, g8 and g7. White can never force you off the dark corner.'
          : 'Go to the h8 corner now, before White’s king and bishop shut you out.',
    }),
  },
];
