import type { PlayerProfile } from './types';

export type LevelId = 'new' | 'rules' | 'sometimes' | 'often';

/**
 * Where the rating starts for each answer to "How well do you play?". It only has to be roughly right, because the
 * first games move it quickly. All stay under the ratings that earn an achievement.
 */
export const LEVEL_CHOICES: readonly { id: LevelId; label: string; elo: number; puzzles: number }[] = [
  { id: 'new', label: 'I am new', elo: 400, puzzles: 600 },
  { id: 'rules', label: 'I know the rules', elo: 600, puzzles: 750 },
  { id: 'sometimes', label: 'I play sometimes', elo: 1000, puzzles: 950 },
  { id: 'often', label: 'I play often', elo: 1150, puzzles: 1150 },
];

/** The question is for someone who has not played a game that says more than an answer could. */
export const asksForLevel = (profile: PlayerProfile): boolean => profile.gamesPlayed === 0 && !profile.levelChosen;

export function withLevel(profile: PlayerProfile, id: LevelId): PlayerProfile {
  const level = LEVEL_CHOICES.find((l) => l.id === id);
  if (!level || profile.gamesPlayed > 0) return profile;
  return {
    ...profile,
    levelChosen: true,
    preferences: id === 'often' ? { ...profile.preferences, showAll: true } : profile.preferences,
    elo: level.elo,
    eloHistory: [{ dateIso: new Date().toISOString(), elo: level.elo }],
    puzzleStats: profile.puzzleStats.rated > 0 ? profile.puzzleStats : { ...profile.puzzleStats, rating: level.puzzles },
  };
}
