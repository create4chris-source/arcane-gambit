import type { Square } from 'chess.js';
import { buildLessonSpells } from './tacticLessons';
import type {
  DojoCoachGuide,
  DojoOverlaySquare,
  GrimoireProgress,
  GrimoireStage,
  TrapSpell,
  TrapSpellId,
} from './types';

const CLASSIC_TRAPS: Omit<TrapSpell, 'section' | 'caution'>[] = [
  {
    id: 'scholars-mate-crush',
    order: 1,
    title: "How to beat Scholar’s Mate",
    openingFamily: 'Wayward Queen Attack',
    playsAs: 'b',
    moveCount: 7,
    hook: 'Stop the early queen attack on f7, then win material with it.',
    finisherLabel: 'Overloaded queen',
    steps: [
      {
        uci: 'e2e4',
        color: 'w',
        headline: 'White opens e4',
        explanation: 'White claims the centre and opens diagonals for both queen and bishop.',
      },
      {
        uci: 'e7e5',
        color: 'b',
        headline: 'Claim the centre',
        explanation: 'Answer e4 with e5 so you have your own share of the centre.',
      },
      {
        uci: 'd1h5',
        color: 'w',
        headline: 'White brings the queen out early',
        explanation: 'White attacks e5 and looks at f7. A common mistake here is g6, which loses a rook after Qxe5+.',
        baitSquare: 'e5',
      },
      {
        uci: 'b8c6',
        color: 'b',
        headline: 'Defend e5 with Nc6',
        explanation: 'Bring the knight out to guard e5 first. Only push g6 once e5 is protected.',
        baitSquare: 'e5',
      },
      {
        uci: 'f1c4',
        color: 'w',
        headline: "White sets up Scholar's Mate on f7",
        explanation: 'White aims queen and bishop at f7, hoping you miss Qxf7#.',
        baitSquare: 'f7',
      },
      {
        uci: 'g7g6',
        color: 'b',
        headline: 'Block the attack on f7 with g6',
        explanation: 'Now that e5 is safely defended, g6 blocks the mate threat and forces the queen to retreat.',
        baitSquare: 'h5',
      },
      {
        uci: 'h5f3',
        color: 'w',
        headline: 'White aims at f7 again',
        explanation: 'The queen drops back to f3 and threatens Qxf7# once more.',
        baitSquare: 'f7',
      },
      {
        uci: 'g8f6',
        color: 'b',
        headline: 'Block the f-file with Nf6',
        explanation: 'Your knight blocks the f-file, so the mate threat on f7 is gone. It also prepares Nd4.',
      },
      {
        uci: 'f3b3',
        color: 'w',
        headline: 'White tries f7 a third time with Qb3',
        explanation: 'White still wants f7 and leaves c2 unguarded. That is your chance.',
        baitSquare: 'c2',
      },
      {
        uci: 'c6d4',
        color: 'b',
        headline: 'Jump in with Nd4!',
        explanation: 'Attack the queen and threaten a fork of king and rook on c2. White takes f7 because it comes with check.',
        baitSquare: 'c2',
      },
      {
        uci: 'c4f7',
        color: 'w',
        headline: 'White takes on f7 with check',
        explanation: 'Bxf7+ looks like a free pawn, but the bishop has no way back.',
        baitSquare: 'f7',
      },
      {
        uci: 'e8e7',
        color: 'b',
        headline: 'Step up with Ke7 attacking the bishop',
        explanation: 'Your king is safe here and attacks the bishop. Your knight still attacks the queen and c2.',
        baitSquare: 'f7',
      },
      {
        uci: 'b3c4',
        color: 'w',
        headline: 'White tries to guard f7 from c4',
        explanation: 'White’s queen now has two jobs: guarding the f7 bishop and guarding c2.',
        baitSquare: 'c4',
      },
      {
        uci: 'b7b5',
        color: 'b',
        headline: 'Push the queen away with b5!',
        explanation: 'The queen cannot guard f7 and c2 at the same time, so you win material.',
        baitSquare: 'f7',
      },
    ],
  },
  {
    id: 'fried-liver-attack',
    order: 2,
    title: 'Fried Liver attack',
    openingFamily: 'Italian Game · Two Knights',
    playsAs: 'w',
    moveCount: 8,
    hook: 'Give up a knight on f7 to pull the black king into the open.',
    finisherLabel: 'King dragged out',
    steps: [
      {
        uci: 'e2e4',
        color: 'w',
        headline: 'Open with e4',
        explanation: 'Take the centre and open the diagonal toward f7.',
      },
      {
        uci: 'e7e5',
        color: 'b',
        headline: 'Black mirrors with e5',
        explanation: 'Black takes a share of the centre.',
      },
      {
        uci: 'g1f3',
        color: 'w',
        headline: 'Develop Nf3',
        explanation: 'Attack e5 and get ready to castle.',
      },
      {
        uci: 'b8c6',
        color: 'b',
        headline: 'Black defends with Nc6',
        explanation: 'Natural developing move guarding the e5 pawn.',
      },
      {
        uci: 'f1c4',
        color: 'w',
        headline: 'Aim the Italian bishop at f7',
        explanation: 'From c4 the bishop looks at f7, which only the king protects.',
        baitSquare: 'f7',
      },
      {
        uci: 'g8f6',
        color: 'b',
        headline: 'Black plays Two Knights (Nf6)',
        explanation: 'Black attacks e4 and allows your knight to jump to g5.',
      },
      {
        uci: 'f3g5',
        color: 'w',
        headline: 'Attack f7 with Ng5',
        explanation: 'Attack f7 twice. Black’s main defence is d5 followed by Na5, but many players take on d5 with the knight instead.',
        baitSquare: 'f7',
      },
      {
        uci: 'd7d5',
        color: 'b',
        headline: 'Black blocks the bishop diagonal',
        explanation: 'The pawn on d5 shuts out your c4 bishop for a moment.',
      },
      {
        uci: 'e4d5',
        color: 'w',
        headline: 'Capture exd5',
        explanation: 'Take the pawn. The natural-looking recapture with the knight is the mistake you want.',
      },
      {
        uci: 'f6d5',
        color: 'b',
        headline: 'Black recaptures with Nxd5',
        explanation: 'This allows the Fried Liver sacrifice on f7.',
        baitSquare: 'f7',
      },
      {
        uci: 'g5f7',
        color: 'w',
        headline: 'Sacrifice with Nxf7!',
        explanation: 'The knight forks queen and rook, so Black takes it with the king and gives up its shelter.',
        baitSquare: 'f7',
      },
      {
        uci: 'e8f7',
        color: 'b',
        headline: 'Black is forced to take Kxf7',
        explanation: 'If Black leaves the knight alone, it takes the queen or the rook.',
      },
      {
        uci: 'd1f3',
        color: 'w',
        headline: 'Check and hit d5 with Qf3+!',
        explanation: 'Your queen checks the king and joins the attack on d5. Only Ke6 keeps the knight protected.',
        baitSquare: 'd5',
      },
      {
        uci: 'f7e6',
        color: 'b',
        headline: 'Black marches the king to e6',
        explanation: 'Black keeps the d5 knight, but the king is now in the middle of the board.',
      },
      {
        uci: 'b1c3',
        color: 'w',
        headline: 'Add another attacker with Nc3',
        explanation: 'Bishop, queen and knight all attack the pinned d5 knight. Black’s king is stuck on e6 and you have a dangerous attack for the piece.',
        baitSquare: 'd5',
      },
    ],
  },
  {
    id: 'legals-mate-trap',
    order: 3,
    title: "Legal’s mate",
    openingFamily: 'Philidor Defense',
    playsAs: 'w',
    moveCount: 7,
    hook: 'Leave your queen to be taken, then mate with a bishop and two knights.',
    finisherLabel: 'Queen sacrifice',
    steps: [
      {
        uci: 'e2e4',
        color: 'w',
        headline: 'Open with e4',
        explanation: 'Open lines for your queen and bishop.',
      },
      {
        uci: 'e7e5',
        color: 'b',
        headline: 'Black plays e5',
        explanation: 'Black takes a share of the centre.',
      },
      {
        uci: 'g1f3',
        color: 'w',
        headline: 'Attack e5 with Nf3',
        explanation: 'Force Black to choose how to defend the e5 pawn.',
      },
      {
        uci: 'd7d6',
        color: 'b',
        headline: 'Black plays the Philidor (d6)',
        explanation: 'd6 protects e5 but shuts in the dark-squared bishop.',
      },
      {
        uci: 'f1c4',
        color: 'w',
        headline: 'Target f7 with Bc4',
        explanation: 'Bring the bishop out and look at f7.',
        baitSquare: 'f7',
      },
      {
        uci: 'c8g4',
        color: 'b',
        headline: 'Black pins your knight with Bg4',
        explanation: 'It looks as if your f3 knight cannot move without losing the queen.',
        baitSquare: 'd1',
      },
      {
        uci: 'b1c3',
        color: 'w',
        headline: 'Bring in the c3 knight',
        explanation: 'This knight controls d5, where the mate will happen.',
        baitSquare: 'd5',
      },
      {
        uci: 'g7g6',
        color: 'b',
        headline: 'Black plays slow g6?',
        explanation: 'Black leaves e5 under-defended, trusting the pin on your f3 knight.',
        baitSquare: 'e5',
      },
      {
        uci: 'f3e5',
        color: 'w',
        headline: 'Play Nxe5!',
        explanation: 'Move the pinned knight and leave the queen. If Black takes it, you mate in two.',
        baitSquare: 'd1',
      },
      {
        uci: 'g4d1',
        color: 'b',
        headline: 'Black takes the queen: Bxd1??',
        explanation: 'The queen looked free. Now your three minor pieces finish the game.',
      },
      {
        uci: 'c4f7',
        color: 'w',
        headline: 'Check with Bxf7+!',
        explanation: 'Your e5 knight protects the bishop, forcing Black’s king onto its only legal square, e7.',
        baitSquare: 'e7',
      },
      {
        uci: 'e8e7',
        color: 'b',
        headline: 'Black king is forced to e7',
        explanation: 'No other legal move exists.',
      },
      {
        uci: 'c3d5',
        color: 'w',
        headline: 'Checkmate with Nd5#!',
        explanation: 'This is Legal’s Mate: a bishop and two knights cover every square around the king.',
        baitSquare: 'e7',
      },
    ],
  },
  {
    id: 'blackburne-shilling-gambit',
    order: 4,
    title: 'Blackburne Shilling Gambit',
    openingFamily: 'Italian Game Counter-Trap',
    playsAs: 'b',
    moveCount: 7,
    hook: 'Offer the e5 pawn. If White gets greedy, a knight gives smothered mate.',
    finisherLabel: 'Smothered mate',
    steps: [
      {
        uci: 'e2e4',
        color: 'w',
        headline: 'White opens e4',
        explanation: 'Standard King’s Pawn opening.',
      },
      {
        uci: 'e7e5',
        color: 'b',
        headline: 'Reply e5',
        explanation: 'Invite White into the Italian Game.',
      },
      {
        uci: 'g1f3',
        color: 'w',
        headline: 'White attacks e5',
        explanation: 'White develops naturally.',
      },
      {
        uci: 'b8c6',
        color: 'b',
        headline: 'Defend with Nc6',
        explanation: 'Guard e5 and get ready for Nd4 next move.',
      },
      {
        uci: 'f1c4',
        color: 'w',
        headline: 'White plays the Italian Bc4',
        explanation: 'White looks at f7. Now set the trap.',
      },
      {
        uci: 'c6d4',
        color: 'b',
        headline: 'Leave e5 unguarded: Nd4',
        explanation: 'The e5 pawn now looks free. Many opponents take it.',
        baitSquare: 'e5',
      },
      {
        uci: 'f3e5',
        color: 'w',
        headline: 'White takes the pawn: Nxe5?',
        explanation: 'White wins a pawn and threatens Nxf7, but this is the mistake.',
        baitSquare: 'g2',
      },
      {
        uci: 'd8g5',
        color: 'b',
        headline: 'Attack two things with Qg5!',
        explanation: 'The queen attacks the e5 knight and the g2 pawn. White usually answers with a fork on f7.',
        baitSquare: 'g2',
      },
      {
        uci: 'e5f7',
        color: 'w',
        headline: 'White forks with Nxf7??',
        explanation: 'White attacks your queen and rook but leaves g2 and the king open.',
        baitSquare: 'g2',
      },
      {
        uci: 'g5g2',
        color: 'b',
        headline: 'Take on g2 with the queen',
        explanation: 'You attack the h1 rook and threaten Qxe4+. White saves the rook with Rf1.',
        baitSquare: 'h1',
      },
      {
        uci: 'h1f1',
        color: 'w',
        headline: 'White hides the rook on f1',
        explanation: 'The rook is safe. Now take on e4 with check.',
      },
      {
        uci: 'g2e4',
        color: 'b',
        headline: 'Check with Qxe4+',
        explanation: 'Blocking with Qe2 loses the queen to your d4 knight, so White blocks with Be2.',
        baitSquare: 'e2',
      },
      {
        uci: 'c4e2',
        color: 'w',
        headline: 'White blocks with Be2',
        explanation: 'The bishop now blocks the king’s last way out.',
        baitSquare: 'e1',
      },
      {
        uci: 'd4f3',
        color: 'b',
        headline: 'Smothered mate with Nf3#',
        explanation: 'The e2 bishop is pinned, so nothing can take the knight. The king is boxed in by its own pieces.',
        baitSquare: 'e1',
      },
    ],
  },
  {
    id: 'englund-gambit-trap',
    order: 5,
    title: 'Englund Gambit trap',
    openingFamily: 'Englund Gambit vs 1. d4',
    playsAs: 'b',
    moveCount: 8,
    hook: 'Give up a pawn on move one and mate on the back rank if White defends carelessly.',
    finisherLabel: 'Back-rank mate',
    steps: [
      {
        uci: 'd2d4',
        color: 'w',
        headline: 'White opens 1. d4',
        explanation: 'White expects a slow game. You can change that on move one.',
      },
      {
        uci: 'e7e5',
        color: 'b',
        headline: 'Play the Englund Gambit: e5',
        explanation: 'Offer the e-pawn. It is not fully sound, but White has to know the traps.',
      },
      {
        uci: 'd4e5',
        color: 'w',
        headline: 'White accepts: dxe5',
        explanation: 'Almost everyone accepts the free centre pawn.',
      },
      {
        uci: 'b8c6',
        color: 'b',
        headline: 'Target e5 with Nc6',
        explanation: 'Develop with tempo against the e5 pawn.',
      },
      {
        uci: 'g1f3',
        color: 'w',
        headline: 'White defends e5 with Nf3',
        explanation: 'A natural move. Add a second attacker with Qe7.',
      },
      {
        uci: 'd8e7',
        color: 'b',
        headline: 'Pressure e5 with Qe7',
        explanation: 'White usually tries to cling to the extra pawn with Bf4.',
        baitSquare: 'e5',
      },
      {
        uci: 'c1f4',
        color: 'w',
        headline: 'White holds e5 with Bf4',
        explanation: 'The bishop has left b2 unguarded, and the diagonal from b4 to the king is open.',
        baitSquare: 'b2',
      },
      {
        uci: 'e7b4',
        color: 'b',
        headline: 'Attack three things with Qb4+',
        explanation: 'The queen gives check and attacks the f4 bishop and the b2 pawn.',
        baitSquare: 'b2',
      },
      {
        uci: 'f4d2',
        color: 'w',
        headline: 'White drops back to Bd2',
        explanation: 'White blocks the check and saves the bishop, but b2 falls.',
        baitSquare: 'b2',
      },
      {
        uci: 'b4b2',
        color: 'b',
        headline: 'Take on b2',
        explanation: 'You attack the a1 rook. Many players answer Bc3 to guard it and hit your queen.',
        baitSquare: 'a1',
      },
      {
        uci: 'd2c3',
        color: 'w',
        headline: 'White plays Bc3?',
        explanation: 'It guards the rook and attacks your queen, but it can be pinned.',
        baitSquare: 'c3',
      },
      {
        uci: 'f8b4',
        color: 'b',
        headline: 'Pin the bishop with Bb4!',
        explanation: 'White’s c3 bishop is pinned to their king, and a1 is still hanging.',
        baitSquare: 'c3',
      },
      {
        uci: 'd1d2',
        color: 'w',
        headline: 'White defends with Qd2',
        explanation: 'White protects the bishop a second time.',
      },
      {
        uci: 'b4c3',
        color: 'b',
        headline: 'Take the bishop with Bxc3',
        explanation: 'White wants to recapture with the queen. That leaves c1 unguarded.',
        baitSquare: 'c1',
      },
      {
        uci: 'd2c3',
        color: 'w',
        headline: 'White recaptures Qxc3??',
        explanation: 'The white queen no longer guards the back rank.',
        baitSquare: 'c1',
      },
      {
        uci: 'b2c1',
        color: 'b',
        headline: 'Checkmate with Qc1#!',
        explanation: 'The king has no free square on the back rank.',
        baitSquare: 'e1',
      },
    ],
  },
  {
    id: 'halosar-trap',
    order: 6,
    title: 'Halosar trap',
    openingFamily: 'Blackmar-Diemer Gambit',
    playsAs: 'w',
    moveCount: 9,
    hook: 'Leave your queen on f3 to be taken, then mate with a knight and a rook.',
    finisherLabel: 'Queen sacrifice',
    steps: [
      {
        uci: 'd2d4',
        color: 'w',
        headline: 'Open 1. d4',
        explanation: 'This line leads to the Blackmar-Diemer Gambit.',
      },
      {
        uci: 'd7d5',
        color: 'b',
        headline: 'Black mirrors 1... d5',
        explanation: 'A solid reply. Now offer the pawn.',
      },
      {
        uci: 'e2e4',
        color: 'w',
        headline: 'Offer the pawn with 2. e4',
        explanation: 'You give a centre pawn for open lines and quick development.',
      },
      {
        uci: 'd5e4',
        color: 'b',
        headline: 'Black takes dxe4',
        explanation: 'Black accepts the gambit pawn.',
      },
      {
        uci: 'b1c3',
        color: 'w',
        headline: 'Attack e4 with Nc3',
        explanation: 'Bring a knight out and threaten Nxe4.',
      },
      {
        uci: 'g8f6',
        color: 'b',
        headline: 'Black guards e4 with Nf6',
        explanation: 'The usual defence. Now open the f-file.',
      },
      {
        uci: 'f2f3',
        color: 'w',
        headline: 'Offer the second pawn: f3!',
        explanation: 'Give a second pawn to open the f-file and bring your queen out.',
      },
      {
        uci: 'e4f3',
        color: 'b',
        headline: 'Black captures exf3',
        explanation: 'Black takes the second pawn and opens the f-file for you.',
      },
      {
        uci: 'd1f3',
        color: 'w',
        headline: 'Recapture Qxf3, baiting d4',
        explanation: 'The d4 pawn is unguarded. If the queen takes it, you gain time by attacking it.',
        baitSquare: 'd4',
      },
      {
        uci: 'd8d4',
        color: 'b',
        headline: 'Black takes Qxd4?',
        explanation: 'The black queen is in the centre and the king has not castled.',
      },
      {
        uci: 'c1e3',
        color: 'w',
        headline: 'Develop Be3 with tempo!',
        explanation: 'Attack the queen and clear the way to castle queenside.',
        baitSquare: 'd4',
      },
      {
        uci: 'd4b4',
        color: 'b',
        headline: 'Black slides Qb4 hitting b2',
        explanation: 'Black attacks b2. You can ignore it and castle.',
      },
      {
        uci: 'e1c1',
        color: 'w',
        headline: 'Castle queenside (O-O-O!)',
        explanation: 'Your rook now controls the d-file, next to the black king.',
        baitSquare: 'd8',
      },
      {
        uci: 'c8g4',
        color: 'b',
        headline: 'Black plays Bg4?',
        explanation: 'The bishop attacks your queen and rook at once, but c7 is unguarded.',
        baitSquare: 'c7',
      },
      {
        uci: 'c3b5',
        color: 'w',
        headline: 'Play Nb5!',
        explanation: 'Leave the queen where it is. You threaten mate with Nxc7.',
        baitSquare: 'c7',
      },
      {
        uci: 'g4f3',
        color: 'b',
        headline: 'Black takes the queen: Bxf3??',
        explanation: 'Black wins the queen and gets mated next move.',
      },
      {
        uci: 'b5c7',
        color: 'w',
        headline: 'Checkmate with Nxc7#!',
        explanation: 'Your d1 rook covers d8 and d7, and the knight gives mate.',
        baitSquare: 'e8',
      },
    ],
  },
  {
    id: 'stafford-gambit',
    order: 7,
    title: 'Stafford Gambit',
    openingFamily: "Petrov's Defense Counter-Gambit",
    playsAs: 'b',
    moveCount: 8,
    hook: 'Leave your queen to be taken, then mate with two bishops and a knight.',
    finisherLabel: 'Two-bishop mate',
    steps: [
      {
        uci: 'e2e4',
        color: 'w',
        headline: 'White opens e4',
        explanation: 'The most common first move.',
      },
      {
        uci: 'e7e5',
        color: 'b',
        headline: 'Answer e5',
        explanation: 'Keep the centre symmetrical for now.',
      },
      {
        uci: 'g1f3',
        color: 'w',
        headline: 'White attacks e5',
        explanation: 'Next you attack e4 in return with Nf6.',
      },
      {
        uci: 'g8f6',
        color: 'b',
        headline: 'Counter-attack e4 with Nf6',
        explanation: 'This is the Petrov. If White takes e5 you can play the Stafford Gambit.',
      },
      {
        uci: 'f3e5',
        color: 'w',
        headline: 'White takes Nxe5',
        explanation: 'Now offer the pawn for good with Nc6.',
      },
      {
        uci: 'b8c6',
        color: 'b',
        headline: 'Play the Stafford Gambit: Nc6',
        explanation: 'You give a pawn to open the d-file and both bishop diagonals.',
      },
      {
        uci: 'e5c6',
        color: 'w',
        headline: 'White trades Nxc6',
        explanation: 'Recapture with the d-pawn. It opens the d-file and frees your c8 bishop.',
      },
      {
        uci: 'd7c6',
        color: 'b',
        headline: 'Recapture dxc6',
        explanation: 'Your bishops and queen can all come out quickly.',
      },
      {
        uci: 'd2d3',
        color: 'w',
        headline: 'White plays cautious d3',
        explanation: 'White protects e4, letting your dark-squared bishop target f2.',
      },
      {
        uci: 'f8c5',
        color: 'b',
        headline: 'Aim at f2 with Bc5',
        explanation: 'The bishop attacks f2. White’s next natural move is a mistake.',
        baitSquare: 'f2',
      },
      {
        uci: 'c1g5',
        color: 'w',
        headline: 'White pins your knight with Bg5?',
        explanation: 'It looks as if your knight cannot move without losing the queen.',
        baitSquare: 'd8',
      },
      {
        uci: 'f6e4',
        color: 'b',
        headline: 'Play Nxe4!',
        explanation: 'Leave the queen on d8. If White takes it, you mate in two.',
        baitSquare: 'd8',
      },
      {
        uci: 'g5d8',
        color: 'w',
        headline: 'White takes the queen: Bxd8??',
        explanation: 'Now your bishops finish the game.',
      },
      {
        uci: 'c5f2',
        color: 'b',
        headline: 'Check with Bxf2+!',
        explanation: 'Protected by your e4 knight, forcing White’s king onto e2.',
        baitSquare: 'e2',
      },
      {
        uci: 'e1e2',
        color: 'w',
        headline: 'White king is forced to e2',
        explanation: 'White has no other legal move.',
      },
      {
        uci: 'c8g4',
        color: 'b',
        headline: 'Checkmate with Bg4#!',
        explanation: 'Two bishops and a knight cover every square around the king.',
        baitSquare: 'e2',
      },
    ],
  },
  {
    id: 'noahs-ark-trap',
    order: 8,
    title: "Noah's Ark trap",
    openingFamily: 'Ruy Lopez · Spanish Torture',
    playsAs: 'b',
    moveCount: 11,
    hook: 'Chase the white bishop with your pawns until it is trapped on b3.',
    finisherLabel: 'Bishop trapped',
    steps: [
      {
        uci: 'e2e4',
        color: 'w',
        headline: 'White opens 1. e4',
        explanation: 'This leads to the Ruy Lopez.',
      },
      {
        uci: 'e7e5',
        color: 'b',
        headline: 'Reply e5',
        explanation: 'Hold the centre firmly.',
      },
      {
        uci: 'g1f3',
        color: 'w',
        headline: 'White plays Nf3',
        explanation: 'Developing toward the Spanish Opening.',
      },
      {
        uci: 'b8c6',
        color: 'b',
        headline: 'Defend with Nc6',
        explanation: 'Invite Bb5.',
      },
      {
        uci: 'f1b5',
        color: 'w',
        headline: 'White plays the Ruy Lopez (Bb5)',
        explanation: 'Ask the bishop to decide with a6.',
      },
      {
        uci: 'a7a6',
        color: 'b',
        headline: 'Push a6',
        explanation: 'The bishop goes back to a4. This is the first pawn of the trap.',
      },
      {
        uci: 'b5a4',
        color: 'w',
        headline: 'White retreats Ba4',
        explanation: 'Now play d6 and prepare b5 and c5.',
      },
      {
        uci: 'd7d6',
        color: 'b',
        headline: 'Support e5 with d6',
        explanation: 'Support e5 and prepare b5 followed by c5. From here the pawns can chase the bishop.',
      },
      {
        uci: 'd2d4',
        color: 'w',
        headline: 'White strikes the centre with d4',
        explanation: 'White opens the centre. Push the bishop back first.',
      },
      {
        uci: 'b7b5',
        color: 'b',
        headline: 'Drive the bishop back with b5!',
        explanation: 'On b3 the bishop has no way out once you get c4 in.',
        baitSquare: 'b3',
      },
      {
        uci: 'a4b3',
        color: 'w',
        headline: 'White retreats Bb3',
        explanation: 'Now take on d4 with the knight.',
      },
      {
        uci: 'c6d4',
        color: 'b',
        headline: 'Take with Nxd4!',
        explanation: 'White will want to recapture, and the queen ends up on d4.',
      },
      {
        uci: 'f3d4',
        color: 'w',
        headline: 'White trades Nxd4',
        explanation: 'Take back with the e-pawn.',
      },
      {
        uci: 'e5d4',
        color: 'b',
        headline: 'Recapture exd4',
        explanation: 'If White now plays Qxd4, the bishop on b3 is lost.',
        baitSquare: 'd4',
      },
      {
        uci: 'd1d4',
        color: 'w',
        headline: 'White takes the pawn: Qxd4?',
        explanation: 'White is level on pawns, but c5 comes with an attack on the queen.',
        baitSquare: 'd4',
      },
      {
        uci: 'c7c5',
        color: 'b',
        headline: 'Hit the queen with c5',
        explanation: 'Hit the queen and threaten c4 to trap the b3 bishop. White tries a desperate trick with Qd5.',
        baitSquare: 'b3',
      },
      {
        uci: 'd4d5',
        color: 'w',
        headline: 'White counter-attacks f7 and a8 with Qd5',
        explanation: 'Be6 covers f7 and attacks the queen, and your own queen already guards a8.',
      },
      {
        uci: 'c8e6',
        color: 'b',
        headline: 'Counter with Be6!',
        explanation: 'Everything is protected. White has one check on c6 before the bishop goes.',
      },
      {
        uci: 'd5c6',
        color: 'w',
        headline: 'White throws in Qc6+',
        explanation: 'Block calmly with Bd7, keeping c4 unstoppable.',
      },
      {
        uci: 'e6d7',
        color: 'b',
        headline: 'Block with Bd7',
        explanation: 'You attack the queen again, and White cannot stop c4.',
      },
      {
        uci: 'c6d5',
        color: 'w',
        headline: 'White retreats Qd5',
        explanation: 'Now shut the bishop in.',
      },
      {
        uci: 'c5c4',
        color: 'b',
        headline: 'Trap the bishop with c4!',
        explanation: 'The b3 bishop has no way out. White gets one pawn for it at most.',
        baitSquare: 'b3',
      },
    ],
  },
];

/** What each classic trap is really worth, and what to do when the opponent sees it coming. */
const CLASSIC_CAUTIONS: Record<string, string> = {
  'scholars-mate-crush':
    'The trap needs 5.Qb3. If White plays the calmer 5.Ne2, the game is about level and you are the one with easy development.',
  'fried-liver-attack':
    'Nxf7 gives White a strong attack, not a forced win. A prepared opponent plays 5...Na5 instead of 5...Nxd5. Then check with Bb5+ and play on.',
  'legals-mate-trap':
    'If Black takes your knight with 5...dxe5, play Qxg4 and you are a pawn up. Do not try this when Black has a knight on c6, because it can take on e5 and guard g4.',
  'blackburne-shilling-gambit':
    'White simply plays 4.Nxd4 exd4 and stands better. Use it in fast games against players who grab pawns.',
  'englund-gambit-trap':
    'The gambit itself is unsound. If White answers 6...Qxb2 with 7.Nc3 instead of 7.Bc3, you are in real trouble.',
  'halosar-trap':
    'Black avoids it with 7...Qg4 or 8...c6. The gambit costs you a pawn or two, so you need to keep attacking.',
  'stafford-gambit':
    'Objectively White is clearly better after 6.Be2. The gambit lives on tricks, so it works best in blitz.',
  'noahs-ark-trap':
    'White avoids it by not recapturing with the queen on move 8. The rest of the line is sound for Black, so you lose nothing by trying.',
};

export const TRAP_GRIMOIRE_SPELLS: TrapSpell[] = [
  ...CLASSIC_TRAPS.map((trap): TrapSpell => ({ ...trap, section: 'opening', caution: CLASSIC_CAUTIONS[trap.id] })),
  ...buildLessonSpells(CLASSIC_TRAPS.length + 1),
];

export const TOTAL_GRIMOIRE_SPELLS = TRAP_GRIMOIRE_SPELLS.length;

export function getTrapSpellById(id: TrapSpellId | string): TrapSpell {
  return TRAP_GRIMOIRE_SPELLS.find((t) => t.id === id) ?? TRAP_GRIMOIRE_SPELLS[0];
}

export function getNextTrapSpell(currentId: TrapSpell['id']): TrapSpell | null {
  const idx = TRAP_GRIMOIRE_SPELLS.findIndex((t) => t.id === currentId);
  if (idx < 0 || idx >= TRAP_GRIMOIRE_SPELLS.length - 1) return null;
  return TRAP_GRIMOIRE_SPELLS[idx + 1];
}

export function normalizeGrimoireProgress(raw?: GrimoireProgress | null): GrimoireProgress {
  if (!raw || typeof raw !== 'object') return {};
  const validIds = new Set<string>(TRAP_GRIMOIRE_SPELLS.map((t) => t.id));
  const out: GrimoireProgress = {};
  for (const [id, rec] of Object.entries(raw)) {
    if (!validIds.has(id) || !rec || typeof rec !== 'object') continue;
    out[id] = {
      learned: Boolean(rec.learned || rec.mastered),
      mastered: Boolean(rec.mastered),
      flawless: rec.flawless === true ? true : undefined,
      masteredAtIso: typeof rec.masteredAtIso === 'string' ? rec.masteredAtIso : undefined,
    };
  }
  return out;
}

export function recordGrimoireLearned(
  progress: GrimoireProgress,
  trapId: TrapSpell['id'],
): GrimoireProgress {
  const existing = progress[trapId];
  return {
    ...progress,
    [trapId]: {
      learned: true,
      mastered: Boolean(existing?.mastered),
      flawless: existing?.flawless,
      masteredAtIso: existing?.masteredAtIso,
    },
  };
}

export function recordGrimoireMastered(
  progress: GrimoireProgress,
  trapId: TrapSpell['id'],
  flawless: boolean,
): GrimoireProgress {
  const existing = progress[trapId];
  return {
    ...progress,
    [trapId]: {
      learned: true,
      mastered: true,
      flawless: Boolean(existing?.flawless || flawless),
      masteredAtIso: new Date().toISOString(),
    },
  };
}

export function getMasteredTrapCount(progress: GrimoireProgress): number {
  return TRAP_GRIMOIRE_SPELLS.filter((t) => Boolean(progress[t.id]?.mastered)).length;
}

/**
 * Counts how many player moves exist in a trap and how many the player has completed so far.
 */
export function getTrapPlayerProgress(
  trap: TrapSpell,
  stepIndex: number,
): { completedPlayerMoves: number; totalPlayerMoves: number } {
  let totalPlayerMoves = 0;
  let completedPlayerMoves = 0;
  for (let i = 0; i < trap.steps.length; i++) {
    if (trap.steps[i].color === trap.playsAs) {
      totalPlayerMoves++;
      if (i < stepIndex) completedPlayerMoves++;
    }
  }
  return { completedPlayerMoves, totalPlayerMoves };
}

/**
 * Builds the glowing target-square overlay for Stage 1 ("Learn the Spell").
 * Returns null in Stage 2 ("Cast It Live") so ALL visual hints are strictly hidden!
 */
export function computeGrimoireCoachGuide(
  trap: TrapSpell,
  stage: GrimoireStage,
  stepIndex: number,
): { guide: DojoCoachGuide | null; arrow: { from: Square; to: Square } | null } {
  if (stage !== 'learn') {
    return { guide: null, arrow: null };
  }
  const step = trap.steps[stepIndex];
  if (!step || step.color !== trap.playsAs) {
    return { guide: null, arrow: null };
  }

  const from = step.uci.slice(0, 2) as Square;
  const to = step.uci.slice(2, 4) as Square;

  const squares: DojoOverlaySquare[] = [
    { square: from, tone: 'gold' },
    { square: to, tone: 'emerald' },
  ];
  if (step.baitSquare && step.baitSquare !== from && step.baitSquare !== to) {
    squares.push({ square: step.baitSquare, tone: 'amber', label: trap.section === 'attack' ? 'Key' : 'Bait' });
  }

  return {
    guide: {
      squares,
      tip: step.explanation,
    },
    arrow: { from, to },
  };
}
