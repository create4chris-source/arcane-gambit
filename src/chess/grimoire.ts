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
    title: "Scholar's Mate + How to Crush It",
    openingFamily: 'Wayward Queen Attack',
    playsAs: 'b',
    moveCount: 7,
    hook: 'Defuse early Queen aggression and deflect it into a winning tactical crash in 7 moves.',
    finisherLabel: 'Queen Overloaded',
    steps: [
      {
        uci: 'e2e4',
        color: 'w',
        headline: 'White opens e4',
        explanation: 'White claims the center and opens diagonals for both Queen and Bishop.',
      },
      {
        uci: 'e7e5',
        color: 'b',
        headline: 'Claim the center',
        explanation: 'Meet e4 symmetrically with e5 so you fight for central space immediately.',
      },
      {
        uci: 'd1h5',
        color: 'w',
        headline: 'White launches the early Queen raid!',
        explanation: 'White attacks e5 AND eyes f7. Beginners often blunder g6?? here, losing their rook after Qxe5+.',
        baitSquare: 'e5',
      },
      {
        uci: 'b8c6',
        color: 'b',
        headline: 'Defend e5 calmly with Nc6',
        explanation: 'Develop your Knight to guard e5 first—never push g6 before e5 is protected.',
        baitSquare: 'e5',
      },
      {
        uci: 'f1c4',
        color: 'w',
        headline: "White sets up Scholar's Mate on f7",
        explanation: 'White aims Queen and Bishop at f7, hoping you miss Qxf7#.',
        baitSquare: 'f7',
      },
      {
        uci: 'g7g6',
        color: 'b',
        headline: 'Slam the door on f7 and kick the Queen',
        explanation: 'Now that e5 is safely defended, g6 blocks the mate threat and forces the Queen to retreat.',
        baitSquare: 'h5',
      },
      {
        uci: 'h5f3',
        color: 'w',
        headline: 'White reloads the f7 battery',
        explanation: 'Stubborn Scholar’s Mate players drop back to f3, threatening Qxf7# one more time.',
        baitSquare: 'f7',
      },
      {
        uci: 'g8f6',
        color: 'b',
        headline: 'Block the f-file with Nf6',
        explanation: 'Your Knight blocks the f-file, so the mate threat on f7 is gone. It also prepares Nd4.',
      },
      {
        uci: 'f3b3',
        color: 'w',
        headline: 'Greedy White eyes f7 again with Qb3',
        explanation: 'White thinks f7 is still weak and abandons c2, walking straight into your counter-trap.',
        baitSquare: 'c2',
      },
      {
        uci: 'c6d4',
        color: 'b',
        headline: 'Leap in with Nd4!',
        explanation: 'Attack the Queen and threaten a royal fork on c2. White greedily grabs f7 thinking it comes with check.',
        baitSquare: 'c2',
      },
      {
        uci: 'c4f7',
        color: 'w',
        headline: 'White takes the f7 bait with check!',
        explanation: 'White thinks Bxf7+ wins a free pawn—missing that their Bishop is now stranded.',
        baitSquare: 'f7',
      },
      {
        uci: 'e8e7',
        color: 'b',
        headline: 'Step up with Ke7 attacking the Bishop',
        explanation: 'Your King is totally safe and traps White’s Bishop while your Knight still menaces Queen and c2.',
        baitSquare: 'f7',
      },
      {
        uci: 'b3c4',
        color: 'w',
        headline: 'White tries to guard f7 from c4',
        explanation: 'White’s Queen is now the sole defender of BOTH the f7 Bishop and the c2 fork square.',
        baitSquare: 'c4',
      },
      {
        uci: 'b7b5',
        color: 'b',
        headline: 'Crush it with b5!',
        explanation: 'Deflection! White’s overloaded Queen cannot guard f7 and c2—Scholar’s Mate is shattered and you win material.',
        baitSquare: 'f7',
      },
    ],
  },
  {
    id: 'fried-liver-attack',
    order: 2,
    title: 'Fried Liver Attack',
    openingFamily: 'Italian Game · Two Knights',
    playsAs: 'w',
    moveCount: 8,
    hook: 'Sacrifice your Knight on f7 to drag the enemy King into the open center in 8 moves.',
    finisherLabel: 'King Dragged Out',
    steps: [
      {
        uci: 'e2e4',
        color: 'w',
        headline: 'Open with e4',
        explanation: 'Seize the center and unlock the diagonal toward Black’s soft f7 square.',
      },
      {
        uci: 'e7e5',
        color: 'b',
        headline: 'Black mirrors with e5',
        explanation: 'Classical reply contesting central space.',
      },
      {
        uci: 'g1f3',
        color: 'w',
        headline: 'Develop Nf3',
        explanation: 'Attack e5 immediately while preparing your kingside strike.',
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
        headline: 'Aim the Italian Bishop at f7',
        explanation: 'Place your Bishop on c4—its laser sight targets f7, the weakest square in Black’s camp.',
        baitSquare: 'f7',
      },
      {
        uci: 'g8f6',
        color: 'b',
        headline: 'Black plays Two Knights (Nf6)',
        explanation: 'Black attacks e4, inviting our aggressive jump to g5.',
      },
      {
        uci: 'f3g5',
        color: 'w',
        headline: 'Strike with Ng5!',
        explanation: 'Attack f7 twice. Black’s main defence is d5 followed by Na5, but many players take on d5 with the Knight instead.',
        baitSquare: 'f7',
      },
      {
        uci: 'd7d5',
        color: 'b',
        headline: 'Black blocks the Bishop diagonal',
        explanation: 'd5 cuts off c4, setting up the critical crossroads.',
      },
      {
        uci: 'e4d5',
        color: 'w',
        headline: 'Capture exd5',
        explanation: 'Take the pawn and dare Black to recapture reflexively with the Knight.',
      },
      {
        uci: 'f6d5',
        color: 'b',
        headline: 'Black takes the bait: Nxd5?!',
        explanation: 'This automatic recapture walks directly into the legendary Fried Liver sacrifice!',
        baitSquare: 'f7',
      },
      {
        uci: 'g5f7',
        color: 'w',
        headline: 'Unleash Nxf7!!',
        explanation: 'Fork the Queen and Rook! Black is forced to capture with the King, ripping away all king safety.',
        baitSquare: 'f7',
      },
      {
        uci: 'e8f7',
        color: 'b',
        headline: 'Black is forced to take Kxf7',
        explanation: 'Declining loses the Queen or Rook, so Black’s King must step into the fire.',
      },
      {
        uci: 'd1f3',
        color: 'w',
        headline: 'Check and hit d5 with Qf3+!',
        explanation: 'Your Queen checks the King and joins the attack on d5. Only Ke6 keeps the Knight protected.',
        baitSquare: 'd5',
      },
      {
        uci: 'f7e6',
        color: 'b',
        headline: 'Black marches the King to e6',
        explanation: 'Black clings to the d5 Knight, dragging their King right into the middle of the board.',
      },
      {
        uci: 'b1c3',
        color: 'w',
        headline: 'Pile on with Nc3!',
        explanation: 'Bishop, Queen and Knight all attack the pinned d5 Knight. Black’s King is stuck on e6 and you have a dangerous attack for the piece.',
        baitSquare: 'd5',
      },
    ],
  },
  {
    id: 'legals-mate-trap',
    order: 3,
    title: "Legal's Mate Trap",
    openingFamily: 'Philidor Defense',
    playsAs: 'w',
    moveCount: 7,
    hook: 'Offer your Queen on move 5 to unleash a forced Knight-and-Bishop checkmate in 7 moves.',
    finisherLabel: 'Queen Sac Mate',
    steps: [
      {
        uci: 'e2e4',
        color: 'w',
        headline: 'Open with e4',
        explanation: 'Open lines for your pieces to strike rapidly at Black’s uncastled King.',
      },
      {
        uci: 'e7e5',
        color: 'b',
        headline: 'Black plays e5',
        explanation: 'Black contests the center.',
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
        headline: 'Black chooses the passive Philidor (d6)',
        explanation: 'd6 locks in Black’s dark-squared Bishop and slows their kingside development.',
      },
      {
        uci: 'f1c4',
        color: 'w',
        headline: 'Target f7 with Bc4',
        explanation: 'Develop smoothly and lock onto the vulnerable f7 square.',
        baitSquare: 'f7',
      },
      {
        uci: 'c8g4',
        color: 'b',
        headline: 'Black pins your Knight with Bg4',
        explanation: 'Black assumes your f3 Knight is frozen to your Queen on d1.',
        baitSquare: 'd1',
      },
      {
        uci: 'b1c3',
        color: 'w',
        headline: 'Bring in the c3 Knight',
        explanation: 'Control d5—the future checkmating square—while tempting Black to play passively.',
        baitSquare: 'd5',
      },
      {
        uci: 'g7g6',
        color: 'b',
        headline: 'Black plays slow g6?',
        explanation: 'Black leaves e5 under-defended, trusting the pin on your f3 Knight.',
        baitSquare: 'e5',
      },
      {
        uci: 'f3e5',
        color: 'w',
        headline: 'Spring the trap: Nxe5!!',
        explanation: 'Break the pin and hang your Queen! If Black greedily grabs the Queen, checkmate is forced in 2.',
        baitSquare: 'd1',
      },
      {
        uci: 'g4d1',
        color: 'b',
        headline: 'Black takes the Queen bait: Bxd1??',
        explanation: 'Black couldn’t resist the free Queen—now watch the two minor pieces deliver pure art!',
      },
      {
        uci: 'c4f7',
        color: 'w',
        headline: 'Check with Bxf7+!',
        explanation: 'Your e5 Knight protects the Bishop, forcing Black’s King onto its only legal square, e7.',
        baitSquare: 'e7',
      },
      {
        uci: 'e8e7',
        color: 'b',
        headline: 'Black King is forced to e7',
        explanation: 'No other legal move exists.',
      },
      {
        uci: 'c3d5',
        color: 'w',
        headline: 'Checkmate with Nd5#!',
        explanation: 'Legal’s Mate! Three minor pieces surround the King on e7—checkmate with your Queen sacrificed!',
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
    hook: 'Dangle your e5 pawn to lure White into a suffocating smothered checkmate in 7 moves.',
    finisherLabel: 'Smothered Mate',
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
        explanation: 'Prepare the notorious Nd4 bait on the very next move.',
      },
      {
        uci: 'f1c4',
        color: 'w',
        headline: 'White plays the Italian Bc4',
        explanation: 'White sets their sights on f7—time to lay the venomous trap.',
      },
      {
        uci: 'c6d4',
        color: 'b',
        headline: 'Offer the poisoned e5 pawn: Nd4!',
        explanation: 'Leave e5 completely undefended! Greedy opponents snap it up thinking you blundered a free pawn.',
        baitSquare: 'e5',
      },
      {
        uci: 'f3e5',
        color: 'w',
        headline: 'White grabs the bait: Nxe5?',
        explanation: 'White thinks they won a pawn and threatened Nxf7—falling straight into our trap.',
        baitSquare: 'g2',
      },
      {
        uci: 'd8g5',
        color: 'b',
        headline: 'Counter-strike with Qg5!',
        explanation: 'Fork the Knight on e5 AND the undefended g2 pawn! White thinks Nxf7 saves the Knight with a fork of their own.',
        baitSquare: 'g2',
      },
      {
        uci: 'e5f7',
        color: 'w',
        headline: 'White greedily forks with Nxf7??',
        explanation: 'White attacks our Queen and Rook—completely forgetting their own King and g2!',
        baitSquare: 'g2',
      },
      {
        uci: 'g5g2',
        color: 'b',
        headline: 'Crash in with Qxg2!',
        explanation: 'You attack the h1 Rook and threaten Qxe4+. White saves the Rook with Rf1.',
        baitSquare: 'h1',
      },
      {
        uci: 'h1f1',
        color: 'w',
        headline: 'White hides the Rook on f1',
        explanation: 'White thinks they survived—now snatch e4 with check!',
      },
      {
        uci: 'g2e4',
        color: 'b',
        headline: 'Deliver Qxe4+!',
        explanation: 'Blocking with Qe2 loses the Queen to your d4 Knight, so White blocks with Be2.',
        baitSquare: 'e2',
      },
      {
        uci: 'c4e2',
        color: 'w',
        headline: 'White blocks with Be2',
        explanation: 'White’s own Bishop now seals off their King’s last escape square!',
        baitSquare: 'e1',
      },
      {
        uci: 'd4f3',
        color: 'b',
        headline: 'Smothered Checkmate: Nf3#!',
        explanation: 'Pure magic! The e2 Bishop is pinned to the King, so Nf3# is an instant smothered checkmate!',
        baitSquare: 'e1',
      },
    ],
  },
  {
    id: 'englund-gambit-trap',
    order: 5,
    title: 'Englund Gambit Trap',
    openingFamily: 'Englund Gambit vs 1. d4',
    playsAs: 'b',
    moveCount: 8,
    hook: "Bait White's Bishop off the back rank and slam home a lethal Queen mate in 8 moves.",
    finisherLabel: 'Back-Rank Mate',
    steps: [
      {
        uci: 'd2d4',
        color: 'w',
        headline: 'White opens 1. d4',
        explanation: 'White expects a quiet Queen’s Pawn game—let’s flip the script immediately.',
      },
      {
        uci: 'e7e5',
        color: 'b',
        headline: 'Shock White with the Englund Gambit (e5!)',
        explanation: 'Sacrifice the e-pawn on move 1 to drag d4 players into sharp tactical chaos.',
      },
      {
        uci: 'd4e5',
        color: 'w',
        headline: 'White accepts: dxe5',
        explanation: 'Almost everyone accepts the free center pawn.',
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
        explanation: 'Natural move—now add a second attacker with Qe7.',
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
        explanation: 'White left b2 undefended and exposed their King on the a5-e1 diagonal!',
        baitSquare: 'b2',
      },
      {
        uci: 'e7b4',
        color: 'b',
        headline: 'Triple fork with Qb4+!',
        explanation: 'Simultaneously attack White’s King, the f4 Bishop, AND the b2 pawn!',
        baitSquare: 'b2',
      },
      {
        uci: 'f4d2',
        color: 'w',
        headline: 'White drops back to Bd2',
        explanation: 'White saves the Bishop and blocks check—leaving b2 wide open.',
        baitSquare: 'b2',
      },
      {
        uci: 'b4b2',
        color: 'b',
        headline: 'Snatch Qxb2!',
        explanation: 'Attack the trapped a1 Rook. Most players panic and play Bc3 to defend a1 and hit your Queen.',
        baitSquare: 'a1',
      },
      {
        uci: 'd2c3',
        color: 'w',
        headline: 'White takes the bait: Bc3?',
        explanation: 'White thinks Bc3 saves the Rook and chases your Queen—missing the devastating pin!',
        baitSquare: 'c3',
      },
      {
        uci: 'f8b4',
        color: 'b',
        headline: 'Pin the Bishop with Bb4!',
        explanation: 'White’s c3 Bishop is pinned to their King, and a1 is still hanging.',
        baitSquare: 'c3',
      },
      {
        uci: 'd1d2',
        color: 'w',
        headline: 'White defends with Qd2',
        explanation: 'White tries to reinforce c3, stepping right into the final deflection.',
      },
      {
        uci: 'b4c3',
        color: 'b',
        headline: 'Eliminate c3 with Bxc3!',
        explanation: 'White thinks Qxc3 saves the Rook and trades Queens—forgetting c1!',
        baitSquare: 'c1',
      },
      {
        uci: 'd2c3',
        color: 'w',
        headline: 'White recaptures Qxc3??',
        explanation: 'White’s Queen just left the back rank completely unguarded!',
        baitSquare: 'c1',
      },
      {
        uci: 'b2c1',
        color: 'b',
        headline: 'Checkmate with Qc1#!',
        explanation: 'Back-rank devastation! White’s King has zero escape squares—Englund Trap complete!',
        baitSquare: 'e1',
      },
    ],
  },
  {
    id: 'halosar-trap',
    order: 6,
    title: 'Halosar Trap',
    openingFamily: 'Blackmar-Diemer Gambit',
    playsAs: 'w',
    moveCount: 9,
    hook: 'Leave your Queen hanging on f3 to spring a shocking Knight-and-Rook mate in 9 moves.',
    finisherLabel: 'Queen Bait Mate',
    steps: [
      {
        uci: 'd2d4',
        color: 'w',
        headline: 'Open 1. d4',
        explanation: 'Prepare the explosive Blackmar-Diemer Gambit.',
      },
      {
        uci: 'd7d5',
        color: 'b',
        headline: 'Black mirrors 1... d5',
        explanation: 'Solid classical reply—now ignite the gambit.',
      },
      {
        uci: 'e2e4',
        color: 'w',
        headline: 'Strike with 2. e4!',
        explanation: 'Offer a center pawn for blistering open files and development.',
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
        explanation: 'Develop rapidly while threatening Nxe4.',
      },
      {
        uci: 'g8f6',
        color: 'b',
        headline: 'Black guards e4 with Nf6',
        explanation: 'Standard defense—now blast open the f-file!',
      },
      {
        uci: 'f2f3',
        color: 'w',
        headline: 'Offer the second pawn: f3!',
        explanation: 'Give a second pawn to open the f-file and bring your Queen out.',
      },
      {
        uci: 'e4f3',
        color: 'b',
        headline: 'Black captures exf3',
        explanation: 'Black stays greedy and opens our attacking lines.',
      },
      {
        uci: 'd1f3',
        color: 'w',
        headline: 'Recapture Qxf3, baiting d4',
        explanation: 'Leave d4 unprotected—if Black grabs it with the Queen, our tempo lead becomes lethal.',
        baitSquare: 'd4',
      },
      {
        uci: 'd8d4',
        color: 'b',
        headline: 'Greedy Black snaps Qxd4?',
        explanation: 'Black’s Queen wanders into the center while their King sits uncastled on e8.',
      },
      {
        uci: 'c1e3',
        color: 'w',
        headline: 'Develop Be3 with tempo!',
        explanation: 'Hit Black’s Queen while clearing the back rank for Queenside Castling.',
        baitSquare: 'd4',
      },
      {
        uci: 'd4b4',
        color: 'b',
        headline: 'Black slides Qb4 hitting b2',
        explanation: 'Black hopes to keep grabbing pawns—ignore b2 and castle queenside!',
      },
      {
        uci: 'e1c1',
        color: 'w',
        headline: 'Castle Queenside (O-O-O!)',
        explanation: 'Your Rook slams onto the open d-file staring straight through d7 at Black’s King!',
        baitSquare: 'd8',
      },
      {
        uci: 'c8g4',
        color: 'b',
        headline: 'Black plays Bg4? thinking they won the exchange!',
        explanation: 'Black thinks Bg4 skewers your Queen and Rook—completely overlooking c7!',
        baitSquare: 'c7',
      },
      {
        uci: 'c3b5',
        color: 'w',
        headline: 'Spring the Halosar bomb: Nb5!!',
        explanation: 'Ignore your Queen on f3! You threaten Nxc7#—Black greedily grabs the "free" Queen.',
        baitSquare: 'c7',
      },
      {
        uci: 'g4f3',
        color: 'b',
        headline: 'Black takes the Queen: Bxf3??',
        explanation: 'Black celebrates winning your Queen—one move before getting checkmated!',
      },
      {
        uci: 'b5c7',
        color: 'w',
        headline: 'Checkmate with Nxc7#!',
        explanation: 'Halosar Trap perfected! Your d1 Rook seals d8 and d7 while the Knight delivers unstoppable mate!',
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
    hook: 'Sacrifice your Queen with Nxe4 to unleash a ruthless two-Bishop checkmate in 8 moves.',
    finisherLabel: 'Two-Bishop Mate',
    steps: [
      {
        uci: 'e2e4',
        color: 'w',
        headline: 'White opens e4',
        explanation: 'Standard opening—prepare the wicked Petrov counter-gambit.',
      },
      {
        uci: 'e7e5',
        color: 'b',
        headline: 'Answer e5',
        explanation: 'Keep the center symmetrical for now.',
      },
      {
        uci: 'g1f3',
        color: 'w',
        headline: 'White attacks e5',
        explanation: 'Now launch the Petrov setup with Nf6.',
      },
      {
        uci: 'g8f6',
        color: 'b',
        headline: 'Counter-attack e4 with Nf6',
        explanation: 'Invite White to grab e5 so you can unleash the Stafford Gambit.',
      },
      {
        uci: 'f3e5',
        color: 'w',
        headline: 'White takes Nxe5',
        explanation: 'Now offer the pawn permanently with Nc6!',
      },
      {
        uci: 'b8c6',
        color: 'b',
        headline: 'Enter the Stafford Gambit: Nc6!',
        explanation: 'Sacrifice a pawn to rip open both Bishop diagonals and the d-file.',
      },
      {
        uci: 'e5c6',
        color: 'w',
        headline: 'White trades Nxc6',
        explanation: 'Recapture with the d-pawn. It opens the d-file and frees your c8 Bishop.',
      },
      {
        uci: 'd7c6',
        color: 'b',
        headline: 'Recapture dxc6',
        explanation: 'Both your Bishops and Queen are suddenly unleashed with lightning speed.',
      },
      {
        uci: 'd2d3',
        color: 'w',
        headline: 'White plays cautious d3',
        explanation: 'White protects e4, letting your dark-squared Bishop target f2.',
      },
      {
        uci: 'f8c5',
        color: 'b',
        headline: 'Aim Bc5 straight at f2!',
        explanation: 'Set your sniper Bishop on c5 while secretly eyeing the Queen sacrifice.',
        baitSquare: 'f2',
      },
      {
        uci: 'c1g5',
        color: 'w',
        headline: 'White pins your Knight with Bg5?',
        explanation: 'White thinks Nf6 is pinned to your d8 Queen—time for "Oh no, my Queen!"',
        baitSquare: 'd8',
      },
      {
        uci: 'f6e4',
        color: 'b',
        headline: 'Unleash Nxe4!!',
        explanation: 'Leave your Queen hanging on d8! If White takes Bxd8, it is forced checkmate in 2.',
        baitSquare: 'd8',
      },
      {
        uci: 'g5d8',
        color: 'w',
        headline: 'White snaps the Queen: Bxd8??',
        explanation: 'Hook, line, and sinker! Now your Bishops close the coffin.',
      },
      {
        uci: 'c5f2',
        color: 'b',
        headline: 'Check with Bxf2+!',
        explanation: 'Protected by your e4 Knight, forcing White’s King onto e2.',
        baitSquare: 'e2',
      },
      {
        uci: 'e1e2',
        color: 'w',
        headline: 'White King is forced to e2',
        explanation: 'White’s only legal move—right into the fatal diagonal.',
      },
      {
        uci: 'c8g4',
        color: 'b',
        headline: 'Checkmate with Bg4#!',
        explanation: 'Pure Stafford brilliance! Two Bishops and a Knight weave an airtight checkmate in 8 moves!',
        baitSquare: 'e2',
      },
    ],
  },
  {
    id: 'noahs-ark-trap',
    order: 8,
    title: "Noah's Ark Trap",
    openingFamily: 'Ruy Lopez · Spanish Torture',
    playsAs: 'b',
    moveCount: 11,
    hook: "Lure White's Queen to d4, deflect it with tempo, and entomb the Bishop on b3 in 11 moves.",
    finisherLabel: 'Bishop Entombed',
    steps: [
      {
        uci: 'e2e4',
        color: 'w',
        headline: 'White opens 1. e4',
        explanation: 'The classic battleground of the Ruy Lopez.',
      },
      {
        uci: 'e7e5',
        color: 'b',
        headline: 'Reply e5',
        explanation: 'Hold the center firmly.',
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
        explanation: 'Immediately ask the Bishop where it intends to live.',
      },
      {
        uci: 'a7a6',
        color: 'b',
        headline: 'Push a6',
        explanation: 'Force the Bishop to a4—the first plank of Noah’s Ark.',
      },
      {
        uci: 'b5a4',
        color: 'w',
        headline: 'White retreats Ba4',
        explanation: 'Now play d6 to quietly set up b5 and c5.',
      },
      {
        uci: 'd7d6',
        color: 'b',
        headline: 'Prepare the ambush with d6',
        explanation: 'Support e5 and prepare b5 followed by c5. From here the pawns can chase the Bishop.',
      },
      {
        uci: 'd2d4',
        color: 'w',
        headline: 'White strikes the center with d4',
        explanation: 'White hopes to bust open the center before you notice—kick the Bishop right now!',
      },
      {
        uci: 'b7b5',
        color: 'b',
        headline: 'Drive the Bishop back with b5!',
        explanation: 'Force the Bishop onto b3 where it has zero retreat squares once c4 lands.',
        baitSquare: 'b3',
      },
      {
        uci: 'a4b3',
        color: 'w',
        headline: 'White retreats Bb3',
        explanation: 'Now capture the d4 pawn with your Knight to lure White’s Queen into the open!',
      },
      {
        uci: 'c6d4',
        color: 'b',
        headline: 'Take with Nxd4!',
        explanation: 'Force a trade that tempts White to recapture with Qxd4.',
      },
      {
        uci: 'f3d4',
        color: 'w',
        headline: 'White trades Nxd4',
        explanation: 'Recapture exd4 so White’s Queen gets lured onto d4.',
      },
      {
        uci: 'e5d4',
        color: 'b',
        headline: 'Recapture exd4',
        explanation: 'If White plays Qxd4??, the Noah’s Ark trap snaps shut immediately.',
        baitSquare: 'd4',
      },
      {
        uci: 'd1d4',
        color: 'w',
        headline: 'White grabs the bait: Qxd4?',
        explanation: 'White thinks they won back the pawn safely—now spring c5!',
        baitSquare: 'd4',
      },
      {
        uci: 'c7c5',
        color: 'b',
        headline: 'Launch c5!',
        explanation: 'Hit the Queen and threaten c4 to trap the b3 Bishop. White tries a desperate trick with Qd5.',
        baitSquare: 'b3',
      },
      {
        uci: 'd4d5',
        color: 'w',
        headline: 'White counter-attacks f7 and a8 with Qd5',
        explanation: 'Stay calm. Be6 covers f7 and attacks the Queen, and your own Queen already guards a8.',
      },
      {
        uci: 'c8e6',
        color: 'b',
        headline: 'Counter with Be6!',
        explanation: 'Everything is defended—White has one last check on c6 before losing the Bishop.',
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
        headline: 'Block cleanly with Bd7!',
        explanation: 'Attack the Queen again—White has no way left to stop c4.',
      },
      {
        uci: 'c6d5',
        color: 'w',
        headline: 'White retreats Qd5',
        explanation: 'Time to seal the tomb!',
      },
      {
        uci: 'c5c4',
        color: 'b',
        headline: 'Close the Ark with c4!!',
        explanation: 'The b3 Bishop has no way out. White gets one pawn for it at most.',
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
    'If Black takes your Knight with 5...dxe5, play Qxg4 and you are a pawn up. Do not try this when Black has a Knight on c6, because it can take on e5 and guard g4.',
  'blackburne-shilling-gambit':
    'White simply plays 4.Nxd4 exd4 and stands better. Use it in fast games against players who grab pawns.',
  'englund-gambit-trap':
    'The gambit itself is unsound. If White answers 6...Qxb2 with 7.Nc3 instead of 7.Bc3, you are in real trouble.',
  'halosar-trap':
    'Black avoids it with 7...Qg4 or 8...c6. The gambit costs you a pawn or two, so you need to keep attacking.',
  'stafford-gambit':
    'Objectively White is clearly better after 6.Be2. The gambit lives on tricks, so it works best in blitz.',
  'noahs-ark-trap':
    'White avoids it by not recapturing with the Queen on move 8. The rest of the line is sound for Black, so you lose nothing by trying.',
};

export const TRAP_GRIMOIRE_SPELLS: TrapSpell[] = [
  ...CLASSIC_TRAPS.map((trap): TrapSpell => ({ ...trap, section: 'opening', caution: CLASSIC_CAUTIONS[trap.id] })),
  ...buildLessonSpells(CLASSIC_TRAPS.length + 1),
];

export const TOTAL_GRIMOIRE_SPELLS = TRAP_GRIMOIRE_SPELLS.length;

export function getTrapSpellById(id: TrapSpellId | string): TrapSpell {
  return TRAP_GRIMOIRE_SPELLS.find((t) => t.id === id) ?? TRAP_GRIMOIRE_SPELLS[0];
}

export function getNextTrapSpell(currentId: TrapSpellId): TrapSpell | null {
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
  trapId: TrapSpellId,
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
  trapId: TrapSpellId,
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
    { square: from, tone: 'gold', label: 'Move' },
    { square: to, tone: 'emerald', label: 'Target' },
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
