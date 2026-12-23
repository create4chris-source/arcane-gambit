import React from 'react';
import { Library, Lightbulb, Restart } from './icons';
import type { ViewMode } from '../chess/types';
import { ViewButtons } from './BottomDock';
import { Dock, DockButton } from './GameParts';

interface PuzzleBottomDockProps {
  viewMode: ViewMode;
  hintLevel: 0 | 1 | 2;
  canHint: boolean;
  onHint: () => void;
  onResetPuzzle: () => void;
  onToggleViewMode: () => void;
  onOpenLibrary: () => void;
  onResetCamera: () => void;
}

export const PuzzleBottomDock: React.FC<PuzzleBottomDockProps> = ({
  viewMode,
  hintLevel,
  canHint,
  onHint,
  onResetPuzzle,
  onToggleViewMode,
  onOpenLibrary,
  onResetCamera,
}) => (
  <Dock label="Puzzle Controls">
    <DockButton
      icon={Lightbulb}
      text={hintLevel === 1 ? 'Arrow' : 'Hint'}
      label={hintLevel === 0 ? 'Show which piece to move' : 'Show the move'}
      testId="puzzle-dock-hint"
      disabled={!canHint}
      onClick={onHint}
    />
    <DockButton icon={Restart} text="Reset" label="Reset current puzzle" testId="puzzle-dock-reset" onClick={onResetPuzzle} />
    <ViewButtons viewMode={viewMode} onToggleViewMode={onToggleViewMode} onResetCamera={onResetCamera} testId="puzzle-toggle-view-mode" />
    <DockButton icon={Library} text="Puzzles" label="All puzzles" testId="puzzle-open-library" onClick={onOpenLibrary} />
  </Dock>
);
