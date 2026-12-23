import React from 'react';
import archmage from '../art/archmage.webp';
import enchanter from '../art/enchanter.webp';
import master from '../art/master.webp';
import novice from '../art/novice.webp';
import scholar from '../art/scholar.webp';
import tactician from '../art/tactician.webp';
import { BOT_TIERS, getBotById } from '../chess/bots';

/** Every bot is a chess piece, rendered from the game's own 3D set. */
const ART: Record<string, string> = { novice, tactician, scholar, enchanter, master, archmage };

/** A bot with a level of its own borrows the look of the nearest named one. */
const lookOf = (botId: string) => BOT_TIERS[getBotById(botId).tier - 1].id;
export const botArt = (botId: string): string => ART[lookOf(botId)];

interface WizardAvatarProps {
  botId: string;
  size?: number;
  className?: string;
}

export const WizardAvatar: React.FC<WizardAvatarProps> = ({ botId, size = 40, className = '' }) => (
  <span
    aria-hidden="true"
    className={`face block shrink-0 overflow-hidden ${className}`}
    style={{ width: size, height: size }}
  >
    <img src={botArt(botId)} alt="" className="w-full h-full object-contain py-[4%] drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)]" />
  </span>
);

export const ArcaneTitleCrest: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
    <polygon points="40,4 76,40 40,76 4,40" fill="#12245A" stroke="#E3B341" strokeWidth="3.5" strokeLinejoin="round" />
    <g fill="#FFD978">
      <rect x="38" y="16" width="4" height="12" rx="1" />
      <rect x="34" y="19.5" width="12" height="3.6" rx="1" />
      <path d="M27 33c0-4 6-6 13-6s13 2 13 6l-4 13H31l-4-13z" />
      <rect x="29" y="48" width="22" height="3.8" rx="1.5" />
      <path d="M30 54h20l4 7H26l4-7z" />
    </g>
  </svg>
);
