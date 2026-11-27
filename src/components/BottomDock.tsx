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
      className="relative z-20 w-full max-w-xl mx-auto flex items-center justify-center gap-2 px-2.5"
    >
      <div className="flex-1 grid grid-cols-4 gap-1.5 rounded-2xl bg-[#141824]/88 backdrop-blur-md shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_12px_32px_rgba(0,0,0,0.55)] p-1.5">
        {/* 1. Undo / Rewind */}
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo || rewindSealed}
          aria-label={rewindSealed ? 'Time-Turner Rewind sealed by Tower Trial' : 'Undo last move'}
          className={`ui-press flex flex-col items-center justify-center min-h-[50px] min-w-[48px] rounded-xl text-[11px] font-medium ${
            canUndo && !rewindSealed
              ? 'text-[#F3EFE6] hover:bg-white/6 active:bg-white/10 cursor-pointer'
              : 'text-[#5A6378] cursor-not-allowed'
          }`}
        >
          {rewindSealed ? (
            <Lock className="w-5 h-5 mb-1 text-[#CA3431]/75" />
          ) : (
            <RotateCcw className="w-5 h-5 mb-1" />
          )}
          <span className="whitespace-nowrap leading-none">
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
          className={`ui-press flex flex-col items-center justify-center min-h-[50px] min-w-[48px] rounded-xl text-[11px] font-medium ${
            radarSealed
              ? 'text-[#5A6378] cursor-not-allowed'
              : threatRadar
                ? 'bg-[#CA3431]/22 text-[#FCA5A5] shadow-[0_0_0_1px_rgba(202,52,49,0.45)] cursor-pointer'
                : 'text-[#A9B1C2] hover:bg-white/6 hover:text-[#F3EFE6] cursor-pointer'
          }`}
        >
          {radarSealed ? (
            <Lock className="w-5 h-5 mb-1 text-[#5C8BB0]/75" />
          ) : (
            <Radar className="w-5 h-5 mb-1" />
          )}
          <span className="whitespace-nowrap leading-none">
            {radarSealed ? 'Sealed' : 'Radar'}
          </span>
        </button>

        {/* 3. Instant 3D <-> 2D View Toggle */}
        <button
          type="button"
          onClick={onToggleViewMode}
          aria-label={viewMode === '3d' ? 'Switch to 2D Tournament View' : 'Switch to 3D Wizard Chess View'}
          data-testid="toggle-view-mode"
          className="ui-press flex flex-col items-center justify-center min-h-[50px] min-w-[48px] rounded-xl text-[11px] font-medium bg-[#D4AF37]/16 text-[#E8C967] shadow-[0_0_0_1px_rgba(212,175,55,0.38)] hover:bg-[#D4AF37]/24 cursor-pointer"
        >
          {viewMode === '3d' ? (
            <Grid2X2 className="w-5 h-5 mb-1" />
          ) : (
            <Box className="w-5 h-5 mb-1" />
          )}
          <span className="whitespace-nowrap leading-none">
            {viewMode === '3d' ? '2D View' : '3D View'}
          </span>
        </button>

        {/* 4. Menu / Settings / Modes / Themes Sheet */}
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open Settings, Modes, Themes and Match History"
          data-testid="open-menu"
          className="ui-press flex flex-col items-center justify-center min-h-[50px] min-w-[48px] rounded-xl text-[11px] font-medium text-[#F3EFE6] hover:bg-white/6 active:bg-white/10 cursor-pointer"
        >
          <Menu className="w-5 h-5 mb-1" />
          <span className="whitespace-nowrap leading-none">Menu</span>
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
          className="ui-press flex flex-col items-center justify-center min-w-[54px] min-h-[62px] rounded-2xl bg-[#141824]/88 backdrop-blur-md shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_12px_32px_rgba(0,0,0,0.55)] text-[#A9B1C2] hover:text-[#D4AF37] shrink-0 cursor-pointer"
        >
          <Compass className="w-5 h-5 mb-1" />
          <span className="text-[10px] leading-none whitespace-nowrap">Reset</span>
        </button>
      )}
    </nav>
  );
};
