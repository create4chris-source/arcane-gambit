import React from 'react';
import {
  BookOpen,
  Box,
  Compass,
  Flame,
  Grid2x2,
  RotateCcw,
  ScrollText,
} from 'lucide-react';
import type { GrimoireStage, ViewMode } from '../chess/types';

interface GrimoireBottomDockProps {
  viewMode: ViewMode;
  stage: GrimoireStage;
  onSwitchStage: (nextStage: GrimoireStage) => void;
  onResetTrap: () => void;
  onToggleViewMode: () => void;
  onOpenGrimoireLibrary: () => void;
  onResetCamera: () => void;
}

export const GrimoireBottomDock: React.FC<GrimoireBottomDockProps> = ({
  viewMode,
  stage,
  onSwitchStage,
  onResetTrap,
  onToggleViewMode,
  onOpenGrimoireLibrary,
  onResetCamera,
}) => {
  const isLearn = stage === 'learn';

  return (
    <nav
      aria-label="Lesson controls"
      className="relative z-20 w-full max-w-xl mx-auto px-3 pb-[max(0.25rem,env(safe-area-inset-bottom))] flex items-center justify-center gap-2"
    >
      <div className="flex-1 flex items-center justify-between gap-1 bg-[#141824] border border-white/[0.08] rounded-2xl p-1 shadow-[0_12px_32px_rgba(0,0,0,0.55)]">
        {/* Switch Stage (Learn <-> From memory) */}
        <button
          type="button"
          onClick={() => onSwitchStage(isLearn ? 'cast' : 'learn')}
          className={`ui-press flex-1 flex flex-col items-center justify-center gap-1 min-h-[52px] min-w-[44px] rounded-xl cursor-pointer ${
            !isLearn
              ? 'text-[#E8C967] bg-[#D4AF37]/15 ring-1 ring-[#D4AF37]/40'
              : 'text-[#F4EFE6] hover:bg-[#1B2133]'
          }`}
        >
          {isLearn ? (
            <Flame className="w-[18px] h-[18px] text-[#D4AF37]" />
          ) : (
            <BookOpen className="w-[18px] h-[18px] text-[#E8C967]" />
          )}
          <span className="text-[12px] max-[350px]:text-[11px] max-[350px]:tracking-tight font-medium leading-none">
            {isLearn ? 'From memory' : 'Learn'}
          </span>
        </button>

        {/* Restart Current Stage */}
        <button
          type="button"
          onClick={onResetTrap}
          className="ui-press flex-1 flex flex-col items-center justify-center gap-1 min-h-[52px] min-w-[44px] rounded-xl text-[#9AA3B5] hover:text-[#F4EFE6] hover:bg-[#1B2133] cursor-pointer"
        >
          <RotateCcw className="w-[18px] h-[18px]" />
          <span className="text-[12px] max-[350px]:text-[11px] max-[350px]:tracking-tight font-medium leading-none">Restart</span>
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
          <span className="text-[12px] max-[350px]:text-[11px] max-[350px]:tracking-tight font-semibold leading-none">
            {viewMode === '3d' ? '2D' : '3D'}
          </span>
        </button>

        {/* Browse All Lessons */}
        <button
          type="button"
          onClick={onOpenGrimoireLibrary}
          data-testid="grimoire-open-library-btn"
          className="ui-press flex-1 flex flex-col items-center justify-center gap-1 min-h-[52px] min-w-[44px] rounded-xl text-[#F4EFE6] hover:bg-[#1B2133] cursor-pointer"
        >
          <ScrollText className="w-[18px] h-[18px] text-[#D4AF37]" />
          <span className="text-[12px] max-[350px]:text-[11px] max-[350px]:tracking-tight font-medium leading-none">Lessons</span>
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
};
