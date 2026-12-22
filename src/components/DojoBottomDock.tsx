import React from 'react';
import {
  Box,
  Compass,
  Eye,
  EyeOff,
  GraduationCap,
  Grid2x2,
  Lightbulb,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import type { ViewMode } from '../chess/types';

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
  <nav
    aria-label="Endgame controls"
    className="relative z-20 w-full max-w-xl mx-auto px-3 pb-[max(0.25rem,env(safe-area-inset-bottom))] flex items-center justify-center gap-2"
  >
    <div className="flex-1 flex items-center justify-between gap-1 bg-[#141824] border border-white/[0.08] rounded-2xl p-1 shadow-[0_12px_32px_rgba(0,0,0,0.55)]">
      {/* Coach Overlay Toggle */}
      <button
        type="button"
        onClick={onToggleCoachOverlay}
        aria-pressed={coachOverlayEnabled}
        className={`ui-press flex-1 flex flex-col items-center justify-center gap-1 min-h-[52px] min-w-[44px] rounded-xl cursor-pointer ${
          coachOverlayEnabled
            ? 'text-[#34D399] bg-[#34D399]/15 ring-1 ring-[#34D399]/35'
            : 'text-[#9AA3B5] hover:text-[#F4EFE6] hover:bg-[#1B2133]'
        }`}
      >
        {coachOverlayEnabled ? (
          <Eye className="w-[18px] h-[18px]" />
        ) : (
          <EyeOff className="w-[18px] h-[18px]" />
        )}
        <span className="text-[12px] max-[350px]:text-[11px] max-[350px]:tracking-tight font-medium leading-none">Coach</span>
      </button>

      {/* Best move as an arrow */}
      <button
        type="button"
        onClick={onHint}
        disabled={!canHint}
        data-testid="dojo-hint"
        aria-label="Show the best move"
        className={`ui-press flex-1 flex flex-col items-center justify-center gap-1 min-h-[52px] min-w-[44px] rounded-xl ${
          canHint
            ? 'text-[#F4EFE6] hover:bg-[#1B2133] cursor-pointer'
            : 'text-[#9AA3B5]/40 cursor-not-allowed'
        }`}
      >
        <Lightbulb className={`w-[18px] h-[18px] ${isHintLoading ? 'animate-pulse text-[#D4AF37]' : ''}`} />
        <span className="text-[12px] max-[350px]:text-[11px] max-[350px]:tracking-tight font-medium leading-none">Hint</span>
      </button>

      {/* Undo Turn */}
      <button
        type="button"
        onClick={onUndo}
        disabled={!canUndo}
        className={`ui-press flex-1 flex flex-col items-center justify-center gap-1 min-h-[52px] min-w-[44px] rounded-xl ${
          canUndo
            ? 'text-[#F4EFE6] hover:bg-[#1B2133] cursor-pointer'
            : 'text-[#9AA3B5]/40 cursor-not-allowed'
        }`}
      >
        <Undo2 className="w-[18px] h-[18px]" />
        <span className="text-[12px] max-[350px]:text-[11px] max-[350px]:tracking-tight font-medium leading-none">Undo</span>
      </button>

      {/* Reset Drill */}
      <button
        type="button"
        onClick={onResetDrill}
        className="ui-press flex-1 flex flex-col items-center justify-center gap-1 min-h-[52px] min-w-[44px] rounded-xl text-[#9AA3B5] hover:text-[#F4EFE6] hover:bg-[#1B2133] cursor-pointer"
      >
        <RotateCcw className="w-[18px] h-[18px]" />
        <span className="text-[12px] max-[350px]:text-[11px] max-[350px]:tracking-tight font-medium leading-none">Reset</span>
      </button>

      {/* 3D / 2D Toggle */}
      <button
        type="button"
        onClick={onToggleViewMode}
        className="ui-press flex-1 flex flex-col items-center justify-center gap-1 min-h-[52px] min-w-[44px] rounded-xl bg-[#D4AF37]/15 text-[#D4AF37] ring-1 ring-[#D4AF37]/40 hover:bg-[#D4AF37]/25 cursor-pointer"
      >
        {viewMode === '3d' ? (
          <Grid2x2 className="w-[18px] h-[18px]" />
        ) : (
          <Box className="w-[18px] h-[18px]" />
        )}
        <span className="text-[12px] max-[350px]:text-[11px] max-[350px]:tracking-tight font-semibold leading-none">{viewMode === '3d' ? '2D' : '3D'}</span>
      </button>

      {/* Browse All Drills */}
      <button
        type="button"
        onClick={onOpenDojoLibrary}
        className="ui-press flex-1 flex flex-col items-center justify-center gap-1 min-h-[52px] min-w-[44px] rounded-xl text-[#F4EFE6] hover:bg-[#1B2133] cursor-pointer"
      >
        <GraduationCap className="w-[18px] h-[18px] text-[#D4AF37]" />
        <span className="text-[12px] max-[350px]:text-[11px] max-[350px]:tracking-tight font-medium leading-none">Drills</span>
      </button>
    </div>

    {/* Reset 3D Camera (3D only) */}
    {viewMode === '3d' && (
      <button
        type="button"
        onClick={onResetCamera}
        aria-label="Reset the camera"
        className="ui-press flex flex-col items-center justify-center gap-1 min-w-[54px] min-h-[60px] rounded-2xl bg-[#141824] border border-white/[0.08] shadow-[0_12px_32px_rgba(0,0,0,0.55)] text-[#9AA3B5] hover:text-[#D4AF37] hover:bg-[#1B2133] shrink-0 cursor-pointer"
      >
        <Compass className="w-[18px] h-[18px]" />
        <span className="text-[12px] max-[350px]:text-[11px] max-[350px]:tracking-tight font-medium leading-none">Camera</span>
      </button>
    )}
  </nav>
);
