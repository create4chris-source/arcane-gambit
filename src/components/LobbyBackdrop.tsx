import React from 'react';

/** Still board behind the title screen for players who turned 3D off. */
export const LobbyBackdrop: React.FC = () => (
  <div aria-hidden="true" data-testid="lobby-backdrop" className="absolute inset-0 overflow-hidden bg-[#12151F]">
    <div className="lobby-flat-board absolute left-1/2 top-0 h-[62%] w-[190%] max-w-[1500px]" />
  </div>
);
