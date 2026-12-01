import React from 'react';
import { CloudFog, EyeOff, Flame, Lock, ShieldAlert, Timer } from 'lucide-react';
import { formatClockMs, type TowerFloorSpec } from '../chess/tower';

interface TowerHudBannerProps {
  floorSpec: TowerFloorSpec;
  trialEnabled: boolean;
  clockMs: number | null;
  isPlayerTurn: boolean;
}

/**
 * Slim single-row Wizard's Tower campaign strip rendered above the board during Tower runs.
 * Displays active floor, optional Tower Trial modifier, and burning fuse / rapid clock countdown.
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
      className="w-full max-w-2xl mx-auto rounded-xl bg-[#141824] ring-1 ring-[#D4AF37]/30 overflow-hidden"
    >
      <div className="px-3 py-2 flex items-center justify-between gap-2 text-[13px]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="tabular-nums text-[12px] font-semibold px-2 py-0.5 rounded-md bg-[#D4AF37]/16 text-[#D4AF37] shrink-0">
            Floor {floorSpec.floor}/6
          </span>
          <span className="text-[13px] font-semibold text-[#F4EFE6] truncate">
            {floorSpec.realmTitle}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {trial ? (
            <span
              data-testid="active-tower-trial"
              className="inline-flex items-center gap-1 text-[12px] font-medium whitespace-nowrap"
              style={{ color: trial.accentColor }}
            >
              {TrialIcon && <TrialIcon className="w-3.5 h-3.5 shrink-0" />}
              <span>{trial.name}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[12px] text-[#9AA3B5] whitespace-nowrap">
              <ShieldAlert className="w-3.5 h-3.5 text-[#D4AF37]/80 shrink-0" />
              <span>Standard Ascent</span>
            </span>
          )}

          {clockMs !== null && maxMs !== null && (
            <span
              data-testid="tower-clock-readout"
              className={`tabular-nums text-[13px] font-bold px-2 py-0.5 rounded-md ${
                isUrgent
                  ? 'bg-[#CA3431]/28 text-[#FCA5A5]'
                  : isPlayerTurn
                    ? 'bg-[#D4AF37]/20 text-[#D4AF37]'
                    : 'bg-white/6 text-[#9AA3B5]'
              }`}
              aria-label={`Remaining trial time ${formatClockMs(clockMs)}`}
            >
              {formatClockMs(clockMs)}
            </span>
          )}
        </div>
      </div>

      {/* GPU scaleX burning fuse / rapid clock progress bar */}
      {ratio !== null && (
        <div className="h-[3px] w-full bg-white/[0.08] overflow-hidden" aria-hidden="true">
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
