import React from 'react';
import { Box, Compass, Grid2X2, Library, Lightbulb, RotateCcw } from 'lucide-react';
import type { ViewMode } from '../chess/types';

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
}) => {
  return (
    <nav
      aria-label="Puzzle Controls"
      className="relative z-20 w-full max-w-xl mx-auto flex items-center justify-center gap-2 px-3 pb-[max(0.25rem,env(safe-area-inset-bottom))]"
    >
      <div className="flex-1 grid grid-cols-4 gap-1 rounded-2xl bg-[#141824] border border-white/[0.08] shadow-[0_12px_32px_rgba(0,0,0,0.55)] p-1">
        {/* 1. Progressive Hint */}
        <button
          type="button"
          onClick={onHint}
          disabled={!canHint}
          data-testid="puzzle-dock-hint"
          aria-label={hintLevel === 0 ? 'Show which piece to move' : 'Show the move'}
          className={`ui-press flex flex-col items-center justify-center gap-1 min-h-[52px] min-w-[44px] rounded-xl text-[12px] max-[350px]:text-[11px] max-[350px]:tracking-tight font-medium cursor-pointer ${
            !canHint
              ? 'text-[#9AA3B5]/40 cursor-not-allowed'
              : hintLevel === 1
                ? 'bg-[#34D399]/16 text-[#34D399] ring-1 ring-[#34D399]/40'
                : 'text-[#F4EFE6] hover:bg-[#1B2133]'
          }`}
        >
          <Lightbulb className="w-[18px] h-[18px]" />
          <span className="whitespace-nowrap leading-none">
            {hintLevel === 1 ? 'Arrow' : 'Hint'}
          </span>
        </button>

        {/* 2. Reset Puzzle */}
        <button
          type="button"
          onClick={onResetPuzzle}
          data-testid="puzzle-dock-reset"
          aria-label="Reset current puzzle"
          className="ui-press flex flex-col items-center justify-center gap-1 min-h-[52px] min-w-[44px] rounded-xl text-[12px] max-[350px]:text-[11px] max-[350px]:tracking-tight font-medium text-[#F4EFE6] hover:bg-[#1B2133] cursor-pointer"
        >
          <RotateCcw className="w-[18px] h-[18px]" />
          <span className="whitespace-nowrap leading-none">Reset</span>
        </button>

        {/* 3. Instant 3D <-> 2D View Toggle */}
        <button
          type="button"
          onClick={onToggleViewMode}
          aria-label={viewMode === '3d' ? 'Switch to the flat board' : 'Switch to the 3D board'}
          data-testid="puzzle-toggle-view-mode"
          className="ui-press flex flex-col items-center justify-center gap-1 min-h-[52px] min-w-[44px] rounded-xl text-[12px] max-[350px]:text-[11px] max-[350px]:tracking-tight font-semibold bg-[#D4AF37]/15 text-[#D4AF37] ring-1 ring-[#D4AF37]/40 hover:bg-[#D4AF37]/25 cursor-pointer"
        >
          {viewMode === '3d' ? (
            <Grid2X2 className="w-[18px] h-[18px]" />
          ) : (
            <Box className="w-[18px] h-[18px]" />
          )}
          <span className="whitespace-nowrap leading-none">
            {viewMode === '3d' ? '2D' : '3D'}
          </span>
        </button>

        {/* 4. Practice Pack Library */}
        <button
          type="button"
          onClick={onOpenLibrary}
          data-testid="puzzle-open-library"
          aria-label="All puzzles"
          className="ui-press flex flex-col items-center justify-center gap-1 min-h-[52px] min-w-[44px] rounded-xl text-[12px] max-[350px]:text-[11px] max-[350px]:tracking-tight font-medium text-[#F4EFE6] hover:bg-[#1B2133] cursor-pointer"
        >
          <Library className="w-[18px] h-[18px]" />
          <span className="whitespace-nowrap leading-none">Puzzles</span>
        </button>
      </div>

      {/* Reset Camera compact button when in 3D mode */}
      {viewMode === '3d' && (
        <button
          type="button"
          onClick={onResetCamera}
          aria-label="Reset the camera"
          title="Reset the camera"
          className="ui-press flex flex-col items-center justify-center gap-1 min-w-[56px] min-h-[60px] rounded-2xl bg-[#141824] border border-white/[0.08] shadow-[0_12px_32px_rgba(0,0,0,0.55)] text-[#9AA3B5] hover:text-[#D4AF37] hover:bg-[#1B2133] shrink-0 cursor-pointer"
        >
          <Compass className="w-[18px] h-[18px]" />
          <span className="text-[12px] max-[350px]:text-[11px] max-[350px]:tracking-tight font-medium leading-none whitespace-nowrap">Reset</span>
        </button>
      )}
    </nav>
  );
};
