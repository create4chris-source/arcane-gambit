import React from 'react';
import { AlertTriangle } from './icons';
import { BoardNote } from './GameParts';
import type { GuidedPlayMode } from '../chess/types';

interface CriticalPositionPillProps {
  visible: boolean;
  mode: GuidedPlayMode;
}

/** Shown over the board before the player commits to a move that matters. */
export const CriticalPositionPill: React.FC<CriticalPositionPillProps> = ({ visible, mode }) => {
  if (!visible || mode === 'off') return null;
  return (
    <div
      data-testid="critical-position-pill"
      role="status"
      aria-live="polite"
      className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 z-25 w-max max-w-full"
    >
      <BoardNote icon={AlertTriangle} tint="#E5C158">Important moment. Take your time</BoardNote>
    </div>
  );
};
