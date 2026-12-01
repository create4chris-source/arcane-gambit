import React from 'react';
import { Box, Compass, Grid2X2, Lock, Menu, Radar, RotateCcw } from 'lucide-react';
import type { ViewMode } from '../chess/types';

interface BottomDockProps {
  viewMode: ViewMode;
  threatRadar: boolean;
  canUndo: boolean;
  rewindSealed?: boolean;
  radarSealed?: boolean;
  onUndo: () => void;
  onToggleRadar: () => void;
  onToggleViewMode: () => void;
  onResetCamera: () => void;
  onOpenMenu: () => void;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  viewMode,
  threatRadar,
  canUndo,
  rewindSealed = false,
  radarSealed = false,
  onUndo,
  onToggleRadar,
  onToggleViewMode,
  onResetCamera,
  onOpenMenu,
}) => {
  return (
    <nav
      aria-label="Game Controls"
      className="relative z-20 w-full max-w-xl mx-auto flex items-center justify-center gap-2 px-3"
    >
      <div className="flex-1 grid grid-cols-4 gap-1 rounded-2xl bg-[#141824] ring-1 ring-white/[0.08] shadow-[0_12px_32px_rgba(0,0,0,0.55)] p-1">
        {/* 1. Undo / Rewind */}
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo || rewindSealed}
          aria-label={rewindSealed ? 'Time-Turner Rewind sealed by Tower Trial' : 'Undo last move'}
          className={`ui-press flex flex-col items-center justify-center gap-1 min-h-[52px] min-w-[44px] rounded-xl text-[12px] font-medium leading-none ${
            canUndo && !rewindSealed
              ? 'text-[#F4EFE6] hover:bg-[#1B2133] cursor-pointer'
              : 'text-[#9AA3B5]/40 cursor-not-allowed'
          }`}
        >
          {rewindSealed ? (
            <Lock className="w-[18px] h-[18px] text-[#F87171]/75" />
          ) : (
            <RotateCcw className="w-[18px] h-[18px]" />
          )}
          <span className="whitespace-nowrap">
            {rewindSealed ? 'Sealed' : 'Rewind'}
          </span>
        </button>

        {/* 2. Threat Radar */}
        <button
          type="button"
          onClick={onToggleRadar}
          disabled={radarSealed}
          aria-pressed={!radarSealed && threatRadar}
          aria-label={
            radarSealed
              ? 'Threat Radar sealed by Blind Radar Trial'
              : threatRadar
                ? 'Disable Tactical Threat Radar'
                : 'Enable Tactical Threat Radar'
          }
          data-testid="toggle-radar"
          className={`ui-press flex flex-col items-center justify-center gap-1 min-h-[52px] min-w-[44px] rounded-xl text-[12px] font-medium leading-none ${
            radarSealed
              ? 'text-[#9AA3B5]/40 cursor-not-allowed'
              : threatRadar
                ? 'bg-[#CA3431]/20 text-[#FCA5A5] ring-1 ring-[#CA3431]/45 cursor-pointer'
                : 'text-[#9AA3B5] hover:bg-[#1B2133] hover:text-[#F4EFE6] cursor-pointer'
          }`}
        >
          {radarSealed ? (
            <Lock className="w-[18px] h-[18px] text-[#9AA3B5]/60" />
          ) : (
            <Radar className="w-[18px] h-[18px]" />
          )}
          <span className="whitespace-nowrap">
            {radarSealed ? 'Sealed' : 'Radar'}
          </span>
        </button>

        {/* 3. Instant 3D <-> 2D View Toggle */}
        <button
          type="button"
          onClick={onToggleViewMode}
          aria-label={viewMode === '3d' ? 'Switch to 2D Tournament View' : 'Switch to 3D Wizard Chess View'}
          data-testid="toggle-view-mode"
          className="ui-press flex flex-col items-center justify-center gap-1 min-h-[52px] min-w-[44px] rounded-xl text-[12px] font-medium leading-none bg-[#1E2436] text-[#F4EFE6] ring-1 ring-[#D4AF37]/40 hover:bg-[#242C42] cursor-pointer"
        >
          {viewMode === '3d' ? (
            <Grid2X2 className="w-[18px] h-[18px] text-[#D4AF37]" />
          ) : (
            <Box className="w-[18px] h-[18px] text-[#D4AF37]" />
          )}
          <span className="whitespace-nowrap">
            {viewMode === '3d' ? '2D View' : '3D View'}
          </span>
        </button>

        {/* 4. Menu / Settings / Modes / Themes Sheet */}
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open Settings, Modes, Themes and Match History"
          data-testid="open-menu"
          className="ui-press flex flex-col items-center justify-center gap-1 min-h-[52px] min-w-[44px] rounded-xl text-[12px] font-medium leading-none text-[#F4EFE6] hover:bg-[#1B2133] cursor-pointer"
        >
          <Menu className="w-[18px] h-[18px]" />
          <span className="whitespace-nowrap">Menu</span>
        </button>
      </div>

      {/* Reset Camera compact button when in 3D mode */}
      {viewMode === '3d' && (
        <button
          type="button"
          onClick={onResetCamera}
          aria-label="Reset 3D Camera"
          title="Reset 3D Camera"
          data-testid="reset-camera"
          className="ui-press flex flex-col items-center justify-center gap-1 min-w-[56px] min-h-[60px] rounded-2xl bg-[#141824] hover:bg-[#1B2133] ring-1 ring-white/[0.08] shadow-[0_12px_32px_rgba(0,0,0,0.55)] text-[#9AA3B5] hover:text-[#D4AF37] shrink-0 cursor-pointer"
        >
          <Compass className="w-[18px] h-[18px]" />
          <span className="text-[12px] font-medium leading-none whitespace-nowrap">Reset</span>
        </button>
      )}
    </nav>
  );
};
