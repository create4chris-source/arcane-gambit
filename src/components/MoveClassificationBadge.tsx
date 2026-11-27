import React from 'react';
import { CLASSIFICATION_META, type MoveClassification } from '../chess/types';

interface MoveClassificationBadgeProps {
  classification: MoveClassification;
  size?: 'sm' | 'md';
}

const SPARKLE_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

/**
 * Crisp Floating Move-Classification Badge (!!, !, ★, ?!, ?, ??) shared across 3D & 2D views.
 * - Spring overshoot entrance: scale(0.6) -> scale(1.12) -> scale(1) in 260ms
 * - Brilliant (!!): Teal-gold shimmer sweep + 12-particle radial sparkle ring
 * - Blunder (??): Tight 3-tick horizontal shake (±4px)
 * 100% GPU-composited (transform + opacity only) and honors prefers-reduced-motion.
 */
export const MoveClassificationBadge: React.FC<MoveClassificationBadgeProps> = ({
  classification,
  size = 'md',
}) => {
  const meta = CLASSIFICATION_META[classification];
  const isBrilliant = classification === 'brilliant';
  const isBlunder = classification === 'blunder';

  const dimClass =
    size === 'sm'
      ? 'w-6 h-6 sm:w-7 sm:h-7 text-[10px] sm:text-[11px]'
      : 'w-7 h-7 sm:w-8 sm:h-8 text-[11px] sm:text-xs';

  return (
    <div
      className="relative pointer-events-none select-none"
      data-testid="board-classification-badge"
      data-classification={classification}
    >
      {/* Brilliant (!!): Subtle 12-particle teal & gold sparkle ring */}
      {isBrilliant && (
        <div
          aria-hidden="true"
          className="ui-particle-burst pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-0 h-0"
        >
          {SPARKLE_ANGLES.map((deg, idx) => (
            <span
              key={deg}
              className="badge-spark-dot"
              style={
                {
                  '--spark-angle': `${deg}deg`,
                  '--spark-delay': `${45 + (idx % 3) * 28}ms`,
                  backgroundColor: idx % 2 === 0 ? '#38E8DA' : '#F6D365',
                  boxShadow:
                    idx % 2 === 0
                      ? '0 0 6px rgba(56, 232, 218, 0.9)'
                      : '0 0 6px rgba(246, 211, 101, 0.9)',
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Outer shake container (fires tight 3-tick ±4px horizontal shake on Blunder ??) */}
      <div className={isBlunder ? 'badge-blunder-shake' : ''}>
        {/* Spring overshoot container: scale(0.6) -> scale(1.12) -> scale(1) in 260ms */}
        <div
          className={`badge-spring-pop relative flex items-center justify-center rounded-full font-mono-chess font-bold leading-none border-2 border-[#0B0D14] overflow-hidden ${dimClass}`}
          style={{
            backgroundColor: meta.bgColor,
            color: meta.textColor,
            boxShadow: isBrilliant
              ? '0 4px 14px rgba(27, 173, 166, 0.55), 0 0 0 1px rgba(246, 211, 101, 0.55)'
              : isBlunder
                ? '0 4px 14px rgba(202, 52, 49, 0.52), 0 2px 6px rgba(0, 0, 0, 0.65)'
                : '0 4px 12px rgba(0, 0, 0, 0.58)',
          }}
          aria-label={`Move classified as ${meta.label}`}
        >
          {/* Brilliant (!!): Brief teal-gold shimmer sweep across the badge face */}
          {isBrilliant && (
            <span
              aria-hidden="true"
              className="badge-shimmer-sweep pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(110deg, transparent 15%, rgba(255, 245, 190, 0.92) 46%, rgba(56, 232, 218, 0.85) 58%, transparent 85%)',
              }}
            />
          )}
          <span className="relative z-10">{meta.symbol}</span>
        </div>
      </div>
    </div>
  );
};
