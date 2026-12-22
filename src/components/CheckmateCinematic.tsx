import React, { useEffect, useState } from 'react';
import { CHECKMATE_CINEMATIC_MS } from '../chess/specialMoves';

interface CheckmateCinematicProps {
  /** Changes for every new checkmate; null when the position is not mate. */
  mateKey: string | null;
  headline: string;
}

/** Letterbox, vignette and title card laid over the board while the mating move plays out. */
export const CheckmateCinematic: React.FC<CheckmateCinematicProps> = ({ mateKey, headline }) => {
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setPlaying(Boolean(mateKey));
    if (!mateKey) return;
    const timer = window.setTimeout(() => setPlaying(false), CHECKMATE_CINEMATIC_MS + 600);
    return () => window.clearTimeout(timer);
  }, [mateKey]);

  if (!playing) return null;
  return (
    <div
      data-testid="checkmate-cinematic"
      role="status"
      className="mate-cinematic pointer-events-none absolute inset-0 z-40 overflow-hidden"
    >
      <span className="mate-vignette absolute inset-0" />
      <span className="mate-bar absolute inset-x-0 top-0 h-[11%] bg-black" />
      <span className="mate-bar mate-bar-bottom absolute inset-x-0 bottom-0 h-[11%] bg-black" />
      <span className="mate-flash absolute inset-0 bg-[#FFF3C4]" />
      <div className="mate-title absolute inset-x-0 bottom-[15%] flex flex-col items-center text-center">
        <span className="font-display font-bold text-[34px] sm:text-[56px] leading-none text-[#F6D365]">
          CHECKMATE
        </span>
        <span className="mt-2 text-[14px] sm:text-[16px] font-semibold text-[#F4EFE6]">{headline}</span>
      </div>
    </div>
  );
};
