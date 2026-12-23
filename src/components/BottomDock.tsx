import React, { useEffect, useRef, useState } from 'react';
import { Box, Compass, Grid2X2, Lightbulb, Lock, Menu, Radar, RotateCcw } from './icons';
import type { ViewMode } from '../chess/types';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';
import { boardBackground, flatBoard } from '../services/boardArt';
import { flatPieceUrl, pieceUrl } from './Art';
import { Dock, DockButton } from './GameParts';

const VIEWS: { id: ViewMode; name: string }[] = [
  { id: '3d', name: '3D' },
  { id: '2d', name: 'Carved' },
  { id: 'classic', name: 'Classic' },
];

/** Four squares and a knight, the way each board draws them. */
const ViewPicture: React.FC<{ view: ViewMode }> = ({ view }) => {
  const classic = view === 'classic';
  return (
    <span className="relative block h-[72px] rounded-[13px] overflow-hidden bg-[#0b1430] [perspective:150px]" aria-hidden="true">
      <span
        className={`absolute ${view === '3d' ? 'inset-x-0 mx-auto w-[88px] h-[88px] -bottom-5 origin-bottom [transform:rotateX(52deg)]' : 'left-0 top-1/2 w-full aspect-square -translate-y-1/2'}`}
        style={classic ? { ...flatBoard('gothic', 'green'), backgroundSize: '100% 100%' } : { ...boardBackground('gothic', 'theme'), backgroundSize: '400% 400%' }}
      />
      <img
        src={classic ? flatPieceUrl('n', 'w') : pieceUrl('n', 'w')}
        alt=""
        draggable={false}
        className={`absolute inset-x-0 mx-auto ${view === '3d' ? 'bottom-2 w-14 h-14' : 'top-2 w-14 h-14'}`}
      />
    </span>
  );
};

/** Which board to play on, and the way back to the usual camera. The same keys on every screen. */
export const ViewButtons: React.FC<{
  viewMode: ViewMode;
  /** The board has to stay flat, so 3D is not offered. */
  flatOnly?: boolean;
  onChooseView: (view: ViewMode) => void;
  onResetCamera: () => void;
  testId?: string;
}> = ({ viewMode, flatOnly = false, onChooseView, onResetCamera, testId }) => {
  const [open, setOpen] = useState(false);
  const { mounted, shown } = useAnimatedPresence(open, 140);
  const panel = useRef<HTMLDivElement>(null);
  const close = () => {
    setOpen(false);
    document.querySelector<HTMLElement>('[data-view-key]')?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!mounted || !open) return;
    panel.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus({ preventScroll: true });
    const onDown = (e: PointerEvent) => {
      const target = e.target as Element;
      if (!panel.current?.contains(target) && !target.closest('[data-view-key]')) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      close();
    };
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('keydown', onKey, true);
    };
  }, [mounted, open]);

  return (
    <>
      <span data-view-key tabIndex={-1} className="flex flex-1 min-w-[52px]">
        <DockButton
          icon={viewMode === '3d' ? Box : Grid2X2}
          text="Board"
          label="Choose the board"
          testId={testId}
          expanded={open}
          onClick={() => setOpen(!open)}
        />
      </span>
      {mounted && (
        <div
          ref={panel}
          role="group"
          aria-label="Choose the board"
          data-state={shown ? 'open' : 'closed'}
          style={{ '--popover-offset-y': '8px' } as React.CSSProperties}
          className="ui-popover sheet !rounded-[24px] absolute bottom-full inset-x-2 mb-2 mx-auto max-w-[420px] p-2 origin-bottom short:inset-x-auto short:right-full short:bottom-1 short:mr-2 short:mb-0 short:w-[330px] short:origin-right grid grid-flow-col auto-cols-fr gap-2"
        >
          {VIEWS.filter((view) => !(flatOnly && view.id === '3d')).map((view) => (
            <button
              key={view.id}
              type="button"
              aria-pressed={view.id === viewMode}
              data-testid={`view-${view.id}`}
              onClick={() => {
                onChooseView(view.id);
                close();
              }}
              className={`slab slab-press min-w-0 p-1.5 cursor-pointer ${view.id === viewMode ? 'lit' : 'text-ivory'}`}
            >
              <ViewPicture view={view.id} />
              <span className="block pt-2 pb-1.5 text-[15px] font-semibold leading-tight">{view.name}</span>
            </button>
          ))}
        </div>
      )}
      {viewMode === '3d' && <DockButton icon={Compass} text="Camera" label="Reset the camera" testId="reset-camera" onClick={onResetCamera} />}
    </>
  );
};

interface BottomDockProps {
  viewMode: ViewMode;
  /** The board has to stay flat, so 3D is not offered. */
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
  onChooseView: (view: ViewMode) => void;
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
  onChooseView,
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
    <ViewButtons viewMode={viewMode} flatOnly={flatOnly} onChooseView={onChooseView} onResetCamera={onResetCamera} testId="toggle-view-mode" />
    <DockButton icon={Menu} text="Menu" label="Open the game menu" testId="open-menu" onClick={onOpenMenu} />
  </Dock>
);
