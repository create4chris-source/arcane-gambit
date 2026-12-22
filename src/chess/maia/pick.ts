import type { Chess } from 'chess.js';
import type { MaiaChoice } from './encode';

export type HumanLevel = 1100 | 1500 | 1900;
/** Below 1 favours the moves people play most. Set per level so that the three are clearly apart in strength. */
const TEMPERATURE: Record<HumanLevel, number> = { 1100: 0.85, 1500: 0.6, 1900: 0.25 };
/** The rarest moves, which together make up the last few percent, are left out. */
const COVERED = 0.93;

/** Draws a move the way a person of that level might, rather than the most common one every time. */
export function pickLikeHuman(choices: MaiaChoice[], level: HumanLevel, random: () => number = Math.random): MaiaChoice | null {
  if (choices.length === 0) return null;
  const kept: MaiaChoice[] = [];
  let covered = 0;
  for (const choice of choices) {
    kept.push(choice);
    covered += choice.chance;
    if (covered >= COVERED) break;
  }
  const weights = kept.map((c) => c.chance ** (1 / TEMPERATURE[level]));
  let left = random() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < kept.length; i++) {
    left -= weights[i];
    if (left <= 0) return kept[i];
  }
  return kept[0];
}

/** Leaves out moves that would repeat the position a third time, unless there is nothing else. */
export function avoidRepeating(choices: MaiaChoice[], chess: Chess): MaiaChoice[] {
  const fresh = choices.filter((choice) => {
    chess.move({ from: choice.uci.slice(0, 2), to: choice.uci.slice(2, 4), promotion: choice.uci[4] });
    const repeats = chess.isThreefoldRepetition();
    chess.undo();
    return !repeats;
  });
  return fresh.length > 0 ? fresh : choices;
}
