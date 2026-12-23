import React from 'react';
import { Box, Compass, Grid2X2, Lightbulb, Lock, Menu, Radar, RotateCcw, type LucideIcon } from 'lucide-react';
import type { ViewMode } from '../chess/types';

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

interface DockButtonProps {
  icon: LucideIcon;
  text: string;
  label: string;
  testId?: string;
  active?: boolean;
  disabled?: boolean;
  /** Set for on/off buttons */
  toggle?: boolean;
  onClick: () => void;
}

const DockButton: React.FC<DockButtonProps> = ({ icon: Icon, text, label, testId, active, disabled, toggle, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-label={label}
    aria-pressed={toggle ? Boolean(active) : undefined}
    data-testid={testId}
    className={`ui-press flex-1 flex flex-col items-center justify-center gap-1 min-h-[52px] min-w-[44px] rounded-xl text-[12px] max-[350px]:text-[11px] max-[350px]:tracking-tight font-medium leading-none whitespace-nowrap ${
      disabled
        ? 'text-[#9AA3B5]/45 cursor-not-allowed'
        : active
          ? 'bg-[#D4AF37]/18 text-[#F3D98B] cursor-pointer'
          : 'text-[#D3D9E4] hover:bg-[#1B2133] cursor-pointer'
    }`}
  >
    <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
    <span>{text}</span>
  </button>
);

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
  <nav aria-label="Game controls" className="relative z-20 w-full max-w-xl mx-auto flex items-center gap-2 px-3">
    <div className="flex-1 flex gap-1 rounded-2xl bg-[#141824] ring-1 ring-white/[0.08] p-1">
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
        <DockButton
          icon={viewMode === '3d' ? Grid2X2 : Box}
          text={viewMode === '3d' ? '2D' : '3D'}
          label={viewMode === '3d' ? 'Switch to the flat board' : 'Switch to the 3D board'}
          testId="toggle-view-mode"
          onClick={onToggleViewMode}
        />
      )}
      <DockButton icon={Menu} text="Menu" label="Open the game menu" testId="open-menu" onClick={onOpenMenu} />
    </div>
    {viewMode === '3d' && (
      <button
        type="button"
        onClick={onResetCamera}
        aria-label="Reset the camera"
        title="Reset the camera"
        data-testid="reset-camera"
        className="ui-press grid place-items-center w-11 h-11 shrink-0 rounded-xl bg-[#141824] hover:bg-[#1B2133] ring-1 ring-white/[0.08] text-[#D3D9E4] cursor-pointer"
      >
        <Compass className="w-[18px] h-[18px]" aria-hidden="true" />
      </button>
    )}
  </nav>
);
