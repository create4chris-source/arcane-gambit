import React from 'react';
import { Lock } from '../icons';
import { PIECE_FINISHES } from '../../chess/tower';
import type { PlayerProfile, UserPreferences } from '../../chess/types';
import { say } from '../../i18n/language';
import { BOARD_COLORS, THEME_LIST } from '../../services/themes';
import { MiniBoard } from '../MiniBoard';
import { Choice, List, Row, Section } from './ui';

interface LookPanelProps {
  profile: PlayerProfile;
  onUpdatePrefs: (patch: Partial<UserPreferences>) => void;
  /** During a game: only what changes the board in front of you, without the preview. */
  compact?: boolean;
}

const SAMPLE = 'r1bqk2r/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQK2R';

export const LookPanel: React.FC<LookPanelProps> = ({ profile, onUpdatePrefs, compact }) => {
  const { theme, boardColor, viewMode, pieceFinish } = profile.preferences;
  return (
    <div className="space-y-6">
      <div className={compact ? '' : 'grid sm:grid-cols-[320px_1fr] gap-6 items-start'}>
        {!compact && (
          <div className="bleed">
            <MiniBoard fen={SAMPLE} theme={theme} boardColor={boardColor} />
          </div>
        )}
        <Section title="Board colour" note={compact ? undefined : 'Works in 2D and 3D.'}>
          <div role="group" aria-label="Board colour" className="bleed grid grid-cols-4 gap-px" data-testid="board-colors">
            {BOARD_COLORS.map((color) => {
              const own = color.id === 'theme' ? THEME_LIST.find((t) => t.id === theme) : null;
              const active = boardColor === color.id;
              return (
                <button
                  key={color.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onUpdatePrefs({ boardColor: color.id })}
                  data-testid={`board-color-${color.id}`}
                  className={`min-w-0 flex flex-col text-center cursor-pointer -outline-offset-2 ${active ? 'lit' : 'bg-tile hover:bg-tile-2'}`}
                >
                  <span
                    className="block w-full aspect-[8/5]"
                    style={{
                      background: `repeating-conic-gradient(${own?.board2dDark ?? color.dark} 0 25%, ${own?.board2dLight ?? color.light} 0 50%) 0 0 / 50% 80%`,
                    }}
                  />
                  <span className="block w-full px-1 py-2.5 text-[14px] font-semibold leading-tight text-soft">
                    {color.id === 'theme' ? 'From setting' : color.name}
                  </span>
                </button>
              );
            })}
          </div>
        </Section>
      </div>

      <Section title="View">
        <Choice
          label="View"
          value={viewMode}
          options={[
            { id: '3d', label: '3D board' },
            { id: '2d', label: '2D, lighter' },
          ]}
          onChange={(next) => onUpdatePrefs({ viewMode: next })}
          testId="view-mode"
        />
        {!compact && <p className="mt-2 text-[15px] text-mute">2D is quicker on older phones and saves battery.</p>}
      </Section>

      <Section title="Setting" note={compact ? undefined : 'The room, light and pieces around the board.'}>
        <List>
          {THEME_LIST.map((t) => (
            <Row
              key={t.id}
              onClick={() => onUpdatePrefs({ theme: t.id })}
              selected={t.id === theme}
              testId={`theme-option-${t.id}`}
              lead={
                <span className="flex self-stretch w-full" aria-hidden="true">
                  {t.swatchColors.map((hex) => (
                    <span key={hex} className="flex-1" style={{ background: hex }} />
                  ))}
                </span>
              }
              title={t.name}
              detail={compact ? undefined : t.subtitle}
              trail=""
            />
          ))}
        </List>
      </Section>

      {!compact && (
        <Section title="3D pieces" note="Win each one by beating a Tower floor.">
          <List>
            {PIECE_FINISHES.map((finish) => {
              const open = finish.unlockFloor === null || profile.towerProgress.unlockedFinishes.includes(finish.id);
              return (
                <Row
                  key={finish.id}
                  onClick={() => onUpdatePrefs({ pieceFinish: finish.id })}
                  disabled={!open}
                  selected={finish.id === pieceFinish}
                  testId={`piece-finish-${finish.id}`}
                  lead={<span className="block w-11 h-11 rounded-full" style={{ background: finish.swatchGradient }} aria-hidden="true" />}
                  title={finish.name}
                  detail={open ? finish.subtitle : `Beat Tower floor ${finish.unlockFloor} to unlock`}
                  trail={
                    !open ? (
                      <Lock className="w-5 h-5 text-mute" aria-label={say('Locked')} />
                    ) : (
                      ''
                    )
                  }
                />
              );
            })}
          </List>
        </Section>
      )}
    </div>
  );
};
