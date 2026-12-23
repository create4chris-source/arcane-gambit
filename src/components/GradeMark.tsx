import React from 'react';
import { CLASSIFICATION_META, type MoveClassification } from '../chess/types';

const BANG = (
  <>
    <path d="M9.9 4.6h4.2l-.75 9.3h-2.7z" />
    <circle cx="12" cy="17.8" r="2.05" />
  </>
);
const QUERY = (
  <>
    <path
      d="M8 9.2c.1-2.4 1.7-3.9 4.1-3.9s4 1.4 4 3.5c0 2.9-3.7 2.9-3.7 5.4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
    <circle cx="12.3" cy="18" r="1.95" />
  </>
);
const pair = (left: React.ReactNode, right: React.ReactNode, gap: number) => (
  <>
    <g transform={`translate(${12 - gap} 12) scale(0.86) translate(-12 -12)`}>{left}</g>
    <g transform={`translate(${12 + gap} 12) scale(0.86) translate(-12 -12)`}>{right}</g>
  </>
);

/** Drawn, not typed, so every phone shows the same sign. */
const SIGNS: Record<MoveClassification, React.ReactNode> = {
  brilliant: pair(BANG, BANG, 3),
  great: BANG,
  best: <path d="m12 4.1 2.42 5.17 5.68.72-4.18 3.9 1.07 5.61L12 16.72 7.01 19.5l1.07-5.61-4.18-3.9 5.68-.72z" />,
  excellent: (
    <path
      transform="translate(4.6 4.1) scale(0.62)"
      d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"
    />
  ),
  good: <path d="m6.6 12.5 3.6 3.6 7.2-7.8" fill="none" stroke="currentColor" strokeWidth="2.9" />,
  book: (
    <>
      <path d="M11.2 8.1C9.6 7 7.6 6.6 5.2 6.6v9.5c2.4 0 4.4.4 6 1.5z" />
      <path d="M12.8 8.1c1.6-1.1 3.6-1.5 6-1.5v9.5c-2.4 0-4.4.4-6 1.5z" />
    </>
  ),
  inaccuracy: pair(QUERY, BANG, 3.7),
  mistake: QUERY,
  blunder: pair(QUERY, QUERY, 4),
};

/** The round sign of a move grade: on the piece, in the coach's strip and in the review. */
export const GradeMark: React.FC<{ of: MoveClassification; className?: string; style?: React.CSSProperties }> = ({ of, className = '', style }) => {
  const meta = CLASSIFICATION_META[of];
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" className={`grade-mark ${className}`} style={{ color: meta.textColor, ...style }}>
      <circle cx="12" cy="12" r="12" fill={meta.bgColor} />
      {SIGNS[of]}
    </svg>
  );
};
