import React from 'react';

interface WizardAvatarProps {
  botId: string;
  size?: number;
  className?: string;
}

/**
 * Bespoke dark-editorial SVG emblems for the 6 Wizard Bot Academy personas + Title Crest.
 */
export const WizardAvatar: React.FC<WizardAvatarProps> = ({
  botId,
  size = 40,
  className = '',
}) => {
  const palette: Record<string, { bg: string; fg: string; accent: string }> = {
    novice: { bg: '#161F19', fg: '#96AF8B', accent: '#E6D6A8' },
    tactician: { bg: '#211B15', fg: '#C7A27B', accent: '#E2C38E' },
    scholar: { bg: '#141D29', fg: '#6EA3CC', accent: '#C6DEF2' },
    enchanter: { bg: '#211C12', fg: '#D4AF37', accent: '#F4DF93' },
    master: { bg: '#112224', fg: '#1BADA6', accent: '#8DF0E8' },
    archmage: { bg: '#241712', fg: '#E58F2A', accent: '#F8D488' },
  };
  const p = palette[botId] ?? palette.enchanter;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className={`shrink-0 rounded-lg border border-white/10 ${className}`}
      aria-hidden="true"
    >
      <rect width="48" height="48" rx="8" fill={p.bg} />
      <rect x="3" y="3" width="42" height="42" rx="6" fill="none" stroke={p.fg} strokeWidth="1" opacity="0.35" />

      {botId === 'novice' && (
        /* Lantern & Pawn Silhouette */
        <g fill="none" stroke={p.fg} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="24" cy="15" r="4.5" fill={p.accent} stroke="none" />
          <path d="M18 25c0-3.5 2.7-6 6-6s6 2.5 6 6l-2.5 8h-7L18 25z" fill={p.fg} fillOpacity="0.25" />
          <path d="M15 36h18" strokeWidth="2.5" />
          <path d="M24 8v2M14 14l2 1M34 14l-2 1" stroke={p.accent} strokeWidth="1.5" />
        </g>
      )}

      {botId === 'tactician' && (
        /* Carved Battlement Rook Shield */
        <g fill="none" stroke={p.fg} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 12h4v4h3v-4h4v4h3v-4h4v8l-3 3v11H18V23l-3-3v-8z" fill={p.fg} fillOpacity="0.28" />
          <path d="M14 37h20" stroke={p.accent} strokeWidth="2.5" />
        </g>
      )}

      {botId === 'scholar' && (
        /* Arcane Astrolabe & Bishop Miter */
        <g fill="none" stroke={p.fg} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="24" cy="24" r="13" opacity="0.4" />
          <path d="M24 10l7 11-3.5 11h-7L17 21l7-11z" fill={p.fg} fillOpacity="0.28" />
          <path d="M21 19l6 5" stroke={p.accent} strokeWidth="2" />
          <path d="M16 36h16" stroke={p.accent} strokeWidth="2.2" />
        </g>
      )}

      {botId === 'enchanter' && (
        /* Warhorse Knight Crest */
        <g fill="none" stroke={p.fg} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M17 36h15l-1-10c0-6-3-11-9-13l-2 3-4 4 2 3 4-1-3 7-2 7z"
            fill={p.fg}
            fillOpacity="0.3"
          />
          <circle cx="21" cy="18" r="1.2" fill={p.accent} stroke="none" />
          <path d="M14 38h20" stroke={p.accent} strokeWidth="2.2" />
        </g>
      )}

      {botId === 'master' && (
        /* Runic Queen Coronet */
        <g fill="none" stroke={p.fg} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 19l5 13h16l5-13-7 6-6-11-6 11-7-6z" fill={p.fg} fillOpacity="0.3" />
          <circle cx="24" cy="11" r="2" fill={p.accent} stroke="none" />
          <circle cx="11" cy="16" r="1.6" fill={p.accent} stroke="none" />
          <circle cx="37" cy="16" r="1.6" fill={p.accent} stroke="none" />
          <path d="M15 36h18" stroke={p.accent} strokeWidth="2.2" />
        </g>
      )}

      {botId === 'archmage' && (
        /* Sovereign Radiant King Crown */
        <g fill="none" stroke={p.fg} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M24 8v9M20 12h8" stroke={p.accent} strokeWidth="2.2" />
          <path d="M13 21c0-3 4-4 11-4s11 1 11 4l-3 11H16l-3-11z" fill={p.fg} fillOpacity="0.32" />
          <path d="M14 37h20" stroke={p.accent} strokeWidth="2.5" />
          <polygon points="24,20 27,24.5 24,29 21,24.5" fill={p.accent} stroke="none" />
        </g>
      )}
    </svg>
  );
};

export const ArcaneTitleCrest: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="crestGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F4DC8B" />
        <stop offset="50%" stopColor="#D4AF37" />
        <stop offset="100%" stopColor="#8E6C1A" />
      </linearGradient>
    </defs>
    <polygon
      points="40,4 76,40 40,76 4,40"
      fill="#111521"
      stroke="url(#crestGold)"
      strokeWidth="2"
    />
    <polygon
      points="40,11 69,40 40,69 11,40"
      fill="none"
      stroke="url(#crestGold)"
      strokeWidth="0.9"
      opacity="0.45"
    />
    <g fill="url(#crestGold)">
      <rect x="38" y="16" width="4" height="12" rx="1" />
      <rect x="34" y="19.5" width="12" height="3.6" rx="1" />
      <path d="M27 33c0-4 6-6 13-6s13 2 13 6l-4 13H31l-4-13z" />
      <rect x="29" y="48" width="22" height="3.8" rx="1.5" />
      <path d="M30 54h20l4 7H26l4-7z" />
    </g>
  </svg>
);
