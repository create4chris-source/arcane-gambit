import React from 'react';
import { CloudFog, EyeOff, Flame, Lock, Timer } from './icons';
import { formatClockMs, type TowerFloorSpec } from '../chess/tower';

interface TowerHudBannerProps {
  floorSpec: TowerFloorSpec;
  trialEnabled: boolean;
  clockMs: number | null;
  isPlayerTurn: boolean;
}

/**
 * One row above the board in a Tower game: the floor, the harder rule if it is on, and its clock.
 */
export const TowerHudBanner: React.FC<TowerHudBannerProps> = ({
  floorSpec,
  trialEnabled,
  clockMs,
  isPlayerTurn,
}) => {
  const trial = trialEnabled ? floorSpec.trial : null;
  const maxSeconds = trial?.perMoveSeconds ?? trial?.rapidTotalSeconds ?? null;
  const maxMs = maxSeconds ? maxSeconds * 1000 : null;
  const ratio = maxMs && clockMs !== null ? Math.max(0, Math.min(1, clockMs / maxMs)) : null;

  const isUrgent =
    clockMs !== null &&
    ((trial?.perMoveSeconds && clockMs <= 10_000) ||
      (trial?.rapidTotalSeconds && clockMs <= 30_000));

  const TrialIcon = !trial
    ? null
    : trial.id === 'blitz_torch'
      ? Flame
      : trial.id === 'no_second_chances'
        ? Lock
        : trial.id === 'blind_radar'
          ? EyeOff
          : trial.id === 'fog_of_war'
            ? CloudFog
            : Timer;

  return (
    <div
      data-testid="tower-hud-banner"
      className="w-full max-w-[var(--column)] mx-auto shrink-0 bg-void overflow-hidden"
    >
      <div className="pl-4 min-h-[36px] flex items-stretch justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="tabular-nums text-[15px] font-semibold text-soft shrink-0">
            Floor {floorSpec.floor}/6
          </span>
          <span className="text-[15px] text-mute truncate">
            {floorSpec.realmTitle}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {trial && (
            <span
              data-testid="active-tower-trial"
              className="inline-flex items-center gap-1 pr-4 text-[15px] font-semibold whitespace-nowrap"
              style={{ color: trial.accentColor }}
            >
              {TrialIcon && <TrialIcon className="w-5 h-5 shrink-0" />}
              <span>{trial.name}</span>
            </span>
          )}

          {clockMs !== null && maxMs !== null && (
            <span
              data-testid="tower-clock-readout"
              className={`self-stretch px-3 grid place-items-center tabular-nums text-[20px] font-bold leading-none ${
                isUrgent
                  ? 'bg-danger text-ivory'
                  : isPlayerTurn
                    ? 'bg-sand text-void'
                    : 'bg-tile-2 text-mute'
              }`}
              aria-label={`${formatClockMs(clockMs)} left`}
            >
              {formatClockMs(clockMs)}
            </span>
          )}
        </div>
      </div>

      {/* Time left */}
      {ratio !== null && (
        <div className="h-1 w-full bg-slate overflow-hidden" aria-hidden="true">
          <div
            className="h-full w-full origin-left transition-transform duration-150 ease-linear"
            style={{
              transform: `scaleX(${ratio})`,
              backgroundColor: isUrgent ? '#CA3431' : trial?.accentColor ?? '#D4AF37',
            }}
          />
        </div>
      )}
    </div>
  );
};
