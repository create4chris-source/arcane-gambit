/** Short buzzes for moves and mistakes, on phones that can. */
let enabled = true;

export const canVibrate = (): boolean => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
export const setVibration = (on: boolean): void => {
  enabled = on;
};

const PATTERNS = {
  move: 8,
  capture: 18,
  check: [14, 40, 14],
  wrong: [30, 50, 30],
  mate: [25, 60, 25, 60, 90],
};

export function buzz(kind: keyof typeof PATTERNS): void {
  // Browsers refuse, and complain, before the first tap
  if (!enabled || !canVibrate() || navigator.userActivation?.hasBeenActive === false) return;
  navigator.vibrate(PATTERNS[kind]);
}
