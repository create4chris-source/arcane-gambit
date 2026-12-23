import React from 'react';
import { Eye, EyeOff, Library, Lightbulb, Restart, RotateCcw } from './icons';
import type { ViewMode } from '../chess/types';
import { ViewButtons } from './BottomDock';
import { Dock, DockButton } from './GameParts';

interface DojoBottomDockProps {
  viewMode: ViewMode;
  coachOverlayEnabled: boolean;
  canUndo: boolean;
  canHint: boolean;
  isHintLoading: boolean;
  onHint: () => void;
  onToggleCoachOverlay: () => void;
  onUndo: () => void;
  onResetDrill: () => void;
  onToggleViewMode: () => void;
  onOpenDojoLibrary: () => void;
  onResetCamera: () => void;
}

export const DojoBottomDock: React.FC<DojoBottomDockProps> = ({
  viewMode,
  coachOverlayEnabled,
  canUndo,
  canHint,
  isHintLoading,
  onHint,
  onToggleCoachOverlay,
  onUndo,
  onResetDrill,
  onToggleViewMode,
  onOpenDojoLibrary,
  onResetCamera,
}) => (
  <Dock label="Endgame controls">
    <DockButton
      icon={coachOverlayEnabled ? Eye : EyeOff}
      text="Coach"
      testId="dojo-coach-toggle"
      toggle
      active={coachOverlayEnabled}
      onClick={onToggleCoachOverlay}
    />
    <DockButton icon={Lightbulb} text="Hint" label="Show the best move" testId="dojo-hint" disabled={!canHint} busy={isHintLoading} onClick={onHint} />
    <DockButton icon={RotateCcw} text="Undo" disabled={!canUndo} onClick={onUndo} />
    <DockButton icon={Restart} text="Reset" onClick={onResetDrill} />
    <ViewButtons viewMode={viewMode} onToggleViewMode={onToggleViewMode} onResetCamera={onResetCamera} />
    <DockButton icon={Library} text="Drills" onClick={onOpenDojoLibrary} />
  </Dock>
);
