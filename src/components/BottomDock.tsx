import React from 'react';
import { Box, Compass, Grid2X2, Lightbulb, Lock, Menu, Radar, RotateCcw } from './icons';
import type { ViewMode } from '../chess/types';
import { Dock, DockButton } from './GameParts';

/** Flat board or 3D, and the way back to the usual camera. The same two squares on every screen. */
export const ViewButtons: React.FC<{
  viewMode: ViewMode;
  onToggleViewMode: () => void;
  onResetCamera: () => void;
  testId?: string;
}> = ({ viewMode, onToggleViewMode, onResetCamera, testId }) => (
  <>
    <DockButton
      icon={viewMode === '3d' ? Grid2X2 : Box}
      text={viewMode === '3d' ? '2D' : '3D'}
      label={viewMode === '3d' ? 'Switch to the flat board' : 'Switch to the 3D board'}
      testId={testId}
      onClick={onToggleViewMode}
    />
    {viewMode === '3d' && <DockButton icon={Compass} text="Camera" label="Reset the camera" testId="reset-camera" onClick={onResetCamera} />}
  </>
);

interface BottomDockProps {
  viewMode: ViewMode;
  /** The board has to stay flat, so there is no switch to 3D. */
  flatOnly?: boolean;
  /** Two people are playing: no engine tools at all. */
  friendGame: boolean;
  threatRadar: boolean;
  canUndo: boolean;
  rewindSealed?: boolean;
  radarSealed?: boolean;
  /** null when this kind of game never has suggestions. */
  suggestions: boolean | null;
  onUndo: () => void;
  onToggleRadar: () => void;
  onToggleSuggestions: () => void;
  onToggleViewMode: () => void;
  onResetCamera: () => void;
  onOpenMenu: () => void;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  viewMode,
  flatOnly = false,
  friendGame,
  threatRadar,
  canUndo,
  rewindSealed = false,
  radarSealed = false,
  suggestions,
  onUndo,
  onToggleRadar,
  onToggleSuggestions,
  onToggleViewMode,
  onResetCamera,
  onOpenMenu,
}) => (
  <Dock label="Game controls">
    <DockButton
      icon={rewindSealed ? Lock : RotateCcw}
      text="Rewind"
      label={rewindSealed ? 'Rewind is not allowed in this game' : 'Undo last move'}
      disabled={!canUndo || rewindSealed}
      onClick={onUndo}
    />
    {!friendGame && (
      <DockButton
        icon={radarSealed ? Lock : Radar}
        text="Threats"
        label={radarSealed ? 'Threats are hidden in this game' : threatRadar ? 'Hide threatened pieces' : 'Show threatened pieces'}
        testId="toggle-radar"
        toggle
        active={!radarSealed && threatRadar}
        disabled={radarSealed}
        onClick={onToggleRadar}
      />
    )}
    {suggestions !== null && (
      <DockButton
        icon={Lightbulb}
        text="Suggest"
        label={suggestions ? 'Stop suggesting moves' : 'Suggest moves'}
        testId="toggle-suggestions"
        toggle
        active={suggestions}
        onClick={onToggleSuggestions}
      />
    )}
    {!flatOnly && (
      <ViewButtons viewMode={viewMode} onToggleViewMode={onToggleViewMode} onResetCamera={onResetCamera} testId="toggle-view-mode" />
    )}
    <DockButton icon={Menu} text="Menu" label="Open the game menu" testId="open-menu" onClick={onOpenMenu} />
  </Dock>
);
