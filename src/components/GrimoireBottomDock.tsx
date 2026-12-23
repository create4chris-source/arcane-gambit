import React from 'react';
import { BookOpen, Library, Restart, Swords } from './icons';
import type { GrimoireStage, ViewMode } from '../chess/types';
import { ViewButtons } from './BottomDock';
import { Dock, DockButton } from './GameParts';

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
    <Dock label="Lesson controls">
      <DockButton
        icon={isLearn ? Swords : BookOpen}
        text={isLearn ? 'From memory' : 'Learn'}
        testId="grimoire-stage-toggle"
        onClick={() => onSwitchStage(isLearn ? 'cast' : 'learn')}
      />
      <DockButton icon={Restart} text="Restart" onClick={onResetTrap} />
      <ViewButtons viewMode={viewMode} onToggleViewMode={onToggleViewMode} onResetCamera={onResetCamera} />
      <DockButton icon={Library} text="Lessons" testId="grimoire-open-library-btn" onClick={onOpenGrimoireLibrary} />
    </Dock>
  );
};
