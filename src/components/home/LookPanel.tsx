import React from 'react';
import { Check, Lock } from 'lucide-react';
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
      <div className={compact ? '' : 'grid sm:grid-cols-[220px_1fr] gap-5 items-start'}>
        {!compact && (
          <div className="mx-auto w-[220px] max-w-full">
            <MiniBoard fen={SAMPLE} theme={theme} boardColor={boardColor} />
          </div>
        )}
        <Section title="Board colour" note={compact ? undefined : 'Works in 2D and 3D.'}>
          <div role="group" aria-label="Board colour" className="grid grid-cols-4 gap-2" data-testid="board-colors">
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
                  className="ui-press min-w-0 cursor-pointer"
                >
                  <span
                    className={`relative block aspect-[8/5] rounded-lg overflow-hidden ${active ? 'ring-2 ring-[#D4AF37] ring-offset-2 ring-offset-[#0B0D14]' : ''}`}
                    style={{
                      background: `repeating-conic-gradient(${own?.board2dDark ?? color.dark} 0 25%, ${own?.board2dLight ?? color.light} 0 50%) 0 0 / 50% 80%`,
                    }}
                  >
                    {active && (
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="w-6 h-6 rounded-full bg-[#D4AF37] flex items-center justify-center">
                          <Check className="w-4 h-4 text-[#0B0D14]" aria-hidden="true" />
                        </span>
                      </span>
                    )}
                  </span>
                  <span className={`mt-1.5 block text-[12px] leading-tight ${active ? 'font-semibold text-[#F4EFE6]' : 'text-[#9AA3B5]'}`}>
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
        {!compact && <p className="mt-2 text-[13px] text-[#9AA3B5]">2D is quicker on older phones and saves battery.</p>}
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
                <span className="flex -space-x-1.5" aria-hidden="true">
                  {t.swatchColors.map((hex) => (
                    <span key={hex} className="w-6 h-6 rounded-full ring-2 ring-[#141824]" style={{ background: hex }} />
                  ))}
                </span>
              }
              title={t.name}
              detail={compact ? undefined : t.subtitle}
              trail={t.id === theme ? <Check className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" /> : ''}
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
                  lead={<span className="block w-9 h-9 rounded-full" style={{ background: finish.swatchGradient }} aria-hidden="true" />}
                  title={finish.name}
                  detail={open ? finish.subtitle : `Beat Tower floor ${finish.unlockFloor} to unlock`}
                  trail={
                    !open ? (
                      <Lock className="w-4 h-4 text-[#8B94A7]" aria-label={say('Locked')} />
                    ) : finish.id === pieceFinish ? (
                      <Check className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />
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
