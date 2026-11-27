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
      className="relative z-20 w-full max-w-xl mx-auto flex items-center justify-center gap-2 px-2"
    >
      <div className="flex-1 grid grid-cols-4 gap-1.5 rounded-2xl bg-[#141824]/88 backdrop-blur-md shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_12px_32px_rgba(0,0,0,0.55)] p-1.5">
        {/* 1. Progressive Hint */}
        <button
          type="button"
          onClick={onHint}
          disabled={!canHint}
          data-testid="puzzle-dock-hint"
          aria-label={hintLevel === 0 ? 'Show piece hint' : 'Show solution move arrow'}
          className={`ui-press flex flex-col items-center justify-center min-h-[50px] min-w-[48px] rounded-xl text-[11px] font-medium cursor-pointer ${
            !canHint
              ? 'text-[#5A6378] cursor-not-allowed'
              : hintLevel === 1
                ? 'bg-[#96BC4B]/20 text-[#C7E78B] shadow-[inset_0_0_0_1px_rgba(150,188,75,0.42)]'
                : 'text-[#F3EFE6] hover:bg-white/6 active:bg-white/10'
          }`}
        >
          <Lightbulb className="w-[19px] h-[19px] mb-0.5" />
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
          className="ui-press flex flex-col items-center justify-center min-h-[50px] min-w-[48px] rounded-xl text-[11px] font-medium text-[#F3EFE6] hover:bg-white/6 active:bg-white/10 cursor-pointer"
        >
          <RotateCcw className="w-[19px] h-[19px] mb-0.5" />
          <span className="whitespace-nowrap leading-none">Reset</span>
        </button>

        {/* 3. Instant 3D <-> 2D View Toggle */}
        <button
          type="button"
          onClick={onToggleViewMode}
          aria-label={viewMode === '3d' ? 'Switch to 2D Tournament View' : 'Switch to 3D Wizard Chess View'}
          data-testid="puzzle-toggle-view-mode"
          className="ui-press flex flex-col items-center justify-center min-h-[50px] min-w-[48px] rounded-xl text-[11px] font-medium bg-[#D4AF37]/16 text-[#E8C967] shadow-[inset_0_0_0_1px_rgba(212,175,55,0.38)] hover:bg-[#D4AF37]/25 cursor-pointer"
        >
          {viewMode === '3d' ? (
            <Grid2X2 className="w-[19px] h-[19px] mb-0.5" />
          ) : (
            <Box className="w-[19px] h-[19px] mb-0.5" />
          )}
          <span className="whitespace-nowrap leading-none">
            {viewMode === '3d' ? '2D View' : '3D View'}
          </span>
        </button>

        {/* 4. Practice Pack Library */}
        <button
          type="button"
          onClick={onOpenLibrary}
          data-testid="puzzle-open-library"
          aria-label="Browse all 24 offline practice puzzles"
          className="ui-press flex flex-col items-center justify-center min-h-[50px] min-w-[48px] rounded-xl text-[11px] font-medium text-[#F3EFE6] hover:bg-white/6 active:bg-white/10 cursor-pointer"
        >
          <Library className="w-[19px] h-[19px] mb-0.5" />
          <span className="whitespace-nowrap leading-none">Pack</span>
        </button>
      </div>

      {/* Reset Camera compact button when in 3D mode */}
      {viewMode === '3d' && (
        <button
          type="button"
          onClick={onResetCamera}
          aria-label="Reset 3D Camera"
          title="Reset 3D Camera"
          className="ui-press flex flex-col items-center justify-center min-w-[54px] min-h-[62px] rounded-2xl bg-[#141824]/88 backdrop-blur-md shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_12px_32px_rgba(0,0,0,0.55)] text-[#A9B1C2] hover:text-[#D4AF37] shrink-0 cursor-pointer"
        >
          <Compass className="w-[19px] h-[19px] mb-0.5" />
          <span className="text-[10px] leading-none whitespace-nowrap">Reset</span>
        </button>
      )}
    </nav>
  );
};
