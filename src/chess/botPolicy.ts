import type { BotTier } from './types';
import type { EngineLine } from './uciEngine';

/**
 * Picks a move for every tier below full strength. Each candidate is weighted by how much worse it is than the
 * best one, so a slightly inferior move is common while throwing away a queen is rare for beginners and never
 * happens to stronger tiers.
 */
export function pickHumanMove(
  lines: EngineLine[],
  temperatureCp: number,
  random: () => number = Math.random,
): EngineLine | null {
  if (lines.length === 0) return null;
  const clamp = (cp: number) => Math.max(-1200, Math.min(1200, cp));
  const best = Math.max(...lines.map((l) => clamp(l.cp)));
  const weights = lines.map((l) => Math.exp((clamp(l.cp) - best) / temperatureCp));
  const total = weights.reduce((sum, w) => sum + w, 0);
  let roll = random() * total;
  for (let i = 0; i < lines.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return lines[i];
  }
  return lines[0];
}

export function botSearchOptions(bot: BotTier) {
  const { moveTimeMs, human } = bot.engine;
  return {
    moveTimeMs,
    depth: human?.depth,
    multiPv: human?.candidates ?? 1,
  };
}
