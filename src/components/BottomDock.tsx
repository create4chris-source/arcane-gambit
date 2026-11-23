import React from 'react';
import { Box, Compass, Grid2X2, Menu, Radar, RotateCcw } from 'lucide-react';
import type { ViewMode } from '../chess/types';

interface BottomDockProps {
  viewMode: ViewMode;
  threatRadar: boolean;
  canUndo: boolean;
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
  onUndo,
  onToggleRadar,
  onToggleViewMode,
  onResetCamera,
  onOpenMenu,
}) => {
  return (
    <nav
      aria-label="Game Controls"
      className="relative z-20 w-full max-w-xl mx-auto flex items-center justify-center gap-2 px-2"
    >
      <div className="flex-1 grid grid-cols-4 gap-1 rounded-2xl bg-[#141824] border border-white/10 p-1 shadow-xl">
        {/* 1. Undo / Rewind */}
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          aria-label="Undo last move"
          className={`flex flex-col items-center justify-center min-h-[48px] min-w-[44px] rounded-xl text-[11px] font-medium transition-colors cursor-pointer ${
            canUndo
              ? 'text-[#F3EFE6] hover:bg-white/6 active:bg-white/10'
              : 'text-[#5A6378] cursor-not-allowed'
          }`}
        >
          <RotateCcw className="w-5 h-5 mb-0.5" />
          <span className="whitespace-nowrap leading-none">Rewind</span>
        </button>

        {/* 2. Threat Radar */}
        <button
          type="button"
          onClick={onToggleRadar}
          aria-pressed={threatRadar}
          aria-label={threatRadar ? 'Disable Tactical Threat Radar' : 'Enable Tactical Threat Radar'}
          data-testid="toggle-radar"
          className={`flex flex-col items-center justify-center min-h-[48px] min-w-[44px] rounded-xl text-[11px] font-medium transition-colors cursor-pointer ${
            threatRadar
              ? 'bg-[#CA3431]/20 text-[#FCA5A5] border border-[#CA3431]/40'
              : 'text-[#A9B1C2] hover:bg-white/6 hover:text-[#F3EFE6]'
          }`}
        >
          <Radar className="w-5 h-5 mb-0.5" />
          <span className="whitespace-nowrap leading-none">Radar</span>
        </button>

        {/* 3. Instant 3D <-> 2D View Toggle */}
        <button
          type="button"
          onClick={onToggleViewMode}
          aria-label={viewMode === '3d' ? 'Switch to 2D Tournament View' : 'Switch to 3D Wizard Chess View'}
          data-testid="toggle-view-mode"
          className="flex flex-col items-center justify-center min-h-[48px] min-w-[44px] rounded-xl text-[11px] font-medium bg-[#D4AF37]/15 text-[#E8C967] border border-[#D4AF37]/35 hover:bg-[#D4AF37]/25 transition-colors cursor-pointer"
        >
          {viewMode === '3d' ? (
            <Grid2X2 className="w-5 h-5 mb-0.5" />
          ) : (
            <Box className="w-5 h-5 mb-0.5" />
          )}
          <span className="whitespace-nowrap leading-none">
            {viewMode === '3d' ? '2D View' : '3D View'}
          </span>
        </button>

        {/* 4. Menu / Themes */}
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open Menu, Themes and Match History"
          data-testid="open-menu"
          className="flex flex-col items-center justify-center min-h-[48px] min-w-[44px] rounded-xl text-[11px] font-medium text-[#F3EFE6] hover:bg-white/6 active:bg-white/10 transition-colors cursor-pointer"
        >
          <Menu className="w-5 h-5 mb-0.5" />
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
          className="flex flex-col items-center justify-center w-14 min-h-[56px] rounded-2xl bg-[#141824] border border-white/10 text-[#A9B1C2] hover:text-[#D4AF37] hover:border-[#D4AF37]/40 transition-colors shadow-xl shrink-0 cursor-pointer"
        >
          <Compass className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] leading-none whitespace-nowrap">Reset</span>
        </button>
      )}
    </nav>
  );
};
