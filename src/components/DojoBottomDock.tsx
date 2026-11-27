import React from 'react';
import {
  Box,
  Compass,
  Eye,
  EyeOff,
  GraduationCap,
  Grid2x2,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import type { ViewMode } from '../chess/types';

interface DojoBottomDockProps {
  viewMode: ViewMode;
  coachOverlayEnabled: boolean;
  canUndo: boolean;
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
  onToggleCoachOverlay,
  onUndo,
  onResetDrill,
  onToggleViewMode,
  onOpenDojoLibrary,
  onResetCamera,
}) => (
  <nav
    aria-label="Endgame Dojo Controls"
    className="w-full max-w-md mx-auto px-3 pb-1 flex items-center justify-center gap-2"
  >
    <div className="flex items-center justify-between w-full bg-[#121624]/92 backdrop-blur-md border border-white/10 rounded-2xl px-1.5 py-1.5 shadow-xl">
      {/* Coach Overlay Toggle */}
      <button
        type="button"
        onClick={onToggleCoachOverlay}
        aria-pressed={coachOverlayEnabled}
        className={`ui-press flex-1 flex flex-col items-center justify-center gap-0.5 min-h-[44px] rounded-xl cursor-pointer ${
          coachOverlayEnabled
            ? 'text-[#7CEAE4] bg-[#1BADA6]/15'
            : 'text-[#A9B1C2] hover:text-[#F3EFE6] hover:bg-white/5'
        }`}
      >
        {coachOverlayEnabled ? (
          <Eye className="w-[18px] h-[18px]" />
        ) : (
          <EyeOff className="w-[18px] h-[18px]" />
        )}
        <span className="text-[10px] font-medium">Coach</span>
      </button>

      {/* Undo Turn */}
      <button
        type="button"
        onClick={onUndo}
        disabled={!canUndo}
        className={`ui-press flex-1 flex flex-col items-center justify-center gap-0.5 min-h-[44px] rounded-xl ${
          canUndo
            ? 'text-[#F3EFE6] hover:bg-white/8 cursor-pointer'
            : 'text-[#555D70] opacity-50 cursor-not-allowed'
        }`}
      >
        <Undo2 className="w-[18px] h-[18px]" />
        <span className="text-[10px] font-medium">Undo</span>
      </button>

      {/* Reset Drill */}
      <button
        type="button"
        onClick={onResetDrill}
        className="ui-press flex-1 flex flex-col items-center justify-center gap-0.5 min-h-[44px] rounded-xl text-[#A9B1C2] hover:text-[#F3EFE6] hover:bg-white/8 cursor-pointer"
      >
        <RotateCcw className="w-[18px] h-[18px]" />
        <span className="text-[10px] font-medium">Reset</span>
      </button>

      {/* 3D / 2D Toggle */}
      <button
        type="button"
        onClick={onToggleViewMode}
        className="ui-press flex-1 flex flex-col items-center justify-center gap-0.5 min-h-[44px] rounded-xl text-[#A9B1C2] hover:text-[#F3EFE6] hover:bg-white/8 cursor-pointer"
      >
        {viewMode === '3d' ? (
          <Grid2x2 className="w-[18px] h-[18px]" />
        ) : (
          <Box className="w-[18px] h-[18px]" />
        )}
        <span className="text-[10px] font-medium">{viewMode === '3d' ? '2D' : '3D'}</span>
      </button>

      {/* Reset 3D Camera (3D only) */}
      {viewMode === '3d' && (
        <button
          type="button"
          onClick={onResetCamera}
          aria-label="Reset 3D Camera"
          className="ui-press flex-1 flex flex-col items-center justify-center gap-0.5 min-h-[44px] rounded-xl text-[#A9B1C2] hover:text-[#F3EFE6] hover:bg-white/8 cursor-pointer"
        >
          <Compass className="w-[18px] h-[18px]" />
          <span className="text-[10px] font-medium">Cam</span>
        </button>
      )}

      {/* Browse All 8 Drills */}
      <button
        type="button"
        onClick={onOpenDojoLibrary}
        className="ui-press flex-1 flex flex-col items-center justify-center gap-0.5 min-h-[44px] rounded-xl text-[#E8C967] hover:bg-[#D4AF37]/10 cursor-pointer"
      >
        <GraduationCap className="w-[18px] h-[18px]" />
        <span className="text-[10px] font-medium">Drills</span>
      </button>
    </div>
  </nav>
);
