import React from 'react';
import type { Color } from 'chess.js';
import { ArrowLeft, Volume2, VolumeX, type Icon } from './icons';
import { ChessPieceSvg } from './ChessPieceSvg';

/** The parts every screen with a board is built from, so a game, a puzzle and a lesson work the same way. */

/** A figure of the side that is asked to move, on a square it stands out from. */
export const SideMark: React.FC<{ color: Color; piece?: 'p' | 'k' }> = ({ color, piece = 'p' }) => (
  <span className={`grid place-items-center ${color === 'w' ? 'bg-slate' : 'bg-sand'}`}>
    <ChessPieceSvg type={piece} color={color} fill={color === 'w' ? '#F4EFE4' : '#1B1F2D'} stroke="#0B0D14" viewBox="5.5 5 34 36.5" className="speech-mark" />
  </span>
);

const TONES = {
  plain: 'bg-tile',
  good: 'bg-[#123A30]',
  bad: 'bg-[#451A1E]',
  warn: 'bg-[#3A2811]',
} as const;

interface SpeechProps {
  /** Fills the square on the left. */
  mark: React.ReactNode;
  title: React.ReactNode;
  children?: React.ReactNode;
  tone?: keyof typeof TONES;
  /** A button at the right end. */
  action?: React.ReactNode;
  /** Makes the text itself a button. */
  onClick?: () => void;
  expanded?: boolean;
  label?: string;
  testId?: string;
  buttonTestId?: string;
  live?: boolean;
}

/** What the coach has to say. On a phone it takes all the room the board leaves. Its text never sets its height, so the board stays put. */
export const Speech: React.FC<SpeechProps> = ({ mark, title, children, tone = 'plain', action, onClick, expanded, label, testId, buttonTestId, live }) => {
  const body = (
    <>
      <span className="speech-square shrink-0 self-stretch grid place-items-stretch overflow-hidden" aria-hidden={onClick ? undefined : 'true'}>
        {mark}
      </span>
      <span className="relative min-w-0 flex-1 self-stretch">
        <span className="absolute inset-0 overflow-y-auto overscroll-contain no-scrollbar flex flex-col px-3.5 py-2">
          <span className="my-auto block">
          <span className="speech-title block font-bold leading-tight text-ivory text-pretty">{title}</span>
          {children && <span className="speech-text block leading-snug text-soft text-pretty">{children}</span>}
          </span>
        </span>
      </span>
    </>
  );
  return (
    <div
      data-testid={testId}
      role={live ? 'status' : undefined}
      className={`speech w-full max-w-[var(--column)] mx-auto min-h-[84px] sm:h-[92px] fold:flex-1 fold:h-auto flex items-stretch transition-colors duration-200 ${TONES[tone]}`}
    >
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          aria-expanded={expanded}
          aria-label={label}
          data-testid={buttonTestId}
          className="min-w-0 flex-1 flex items-stretch text-left cursor-pointer -outline-offset-2 hover:bg-tile-2 active:bg-tile-2"
        >
          {body}
        </button>
      ) : (
        <div className="min-w-0 flex-1 flex items-stretch">{body}</div>
      )}
      {action}
    </div>
  );
};

/** The button at the end of a speech box. */
export const SPEECH_ACTION =
  'shrink-0 min-w-[76px] px-3 flex flex-col items-center justify-center gap-1 text-[15px] font-semibold leading-none whitespace-nowrap cursor-pointer -outline-offset-2 transition-colors duration-150';

export const IconButton: React.FC<{
  icon: Icon;
  label: string;
  onClick: () => void;
  pressed?: boolean;
  testId?: string;
}> = ({ icon: Icon, label, onClick, pressed, testId }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    title={label}
    aria-pressed={pressed}
    data-testid={testId}
    className={`w-13 self-stretch min-h-[48px] shrink-0 grid place-items-center cursor-pointer -outline-offset-2 transition-colors duration-150 ${
      pressed ? 'lit' : 'text-soft hover:bg-raised hover:text-ivory active:bg-raised'
    }`}
  >
    <Icon className="w-6 h-6" />
  </button>
);

/** Name of the puzzle or lesson, the way back, and the sound. */
export const LessonHead: React.FC<{
  title: React.ReactNode;
  detail: React.ReactNode;
  onBack: () => void;
  backTestId?: string;
  muted: boolean;
  onToggleMute: () => void;
  children?: React.ReactNode;
}> = ({ title, detail, onBack, backTestId, muted, onToggleMute, children }) => (
  <div className="lesson-head w-full max-w-[var(--column)] mx-auto shrink-0 min-h-[56px] flex items-stretch bg-edge">
    <button
      type="button"
      onClick={onBack}
      aria-label="Back to home"
      data-testid={backTestId}
      className="w-14 shrink-0 grid place-items-center text-ivory hover:bg-raised active:bg-raised cursor-pointer -outline-offset-2 transition-colors duration-150"
    >
      <ArrowLeft className="w-7 h-7" />
    </button>
    <div className="min-w-0 flex-1 py-2 pl-1 flex flex-col justify-center">
      <h1 className="font-display text-[19px] font-bold leading-[1.1] text-ivory truncate">{title}</h1>
      <p className="mt-0.5 text-[14px] leading-tight tabular-nums text-mute truncate">{detail}</p>
    </div>
    {children}
    <IconButton icon={muted ? VolumeX : Volume2} label={muted ? 'Turn sound on' : 'Turn sound off'} onClick={onToggleMute} />
  </div>
);

interface DockButtonProps {
  icon: Icon;
  text: string;
  label?: string;
  testId?: string;
  active?: boolean;
  disabled?: boolean;
  /** Set for on/off buttons */
  toggle?: boolean;
  busy?: boolean;
  onClick: () => void;
}

/** One square of the row under the board. A switch that is on is the light square. */
export const DockButton: React.FC<DockButtonProps> = ({ icon: Icon, text, label, testId, active, disabled, toggle, busy, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-label={label}
    aria-pressed={toggle ? Boolean(active) : undefined}
    data-testid={testId}
    className={`flex-1 min-w-[52px] min-h-[60px] px-0.5 flex flex-col items-center justify-center gap-1 text-[13px] font-semibold leading-none whitespace-nowrap short:whitespace-normal -outline-offset-2 transition-colors duration-150 ${
      active && !disabled ? 'lit' : 'odd:bg-tile even:bg-tile-2 text-ivory'
    } ${disabled ? 'text-mute/50 cursor-default' : `cursor-pointer ${active ? '' : 'hover:bg-raised active:bg-slate'}`}`}
  >
    <Icon className={`w-6 h-6 ${busy ? 'animate-pulse' : ''}`} aria-hidden="true" />
    <span>{text}</span>
  </button>
);

export const Dock: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <nav aria-label={label} className="relative z-20 w-full max-w-[var(--column)] mx-auto flex">
    {children}
  </nav>
);

/** A short line of text laid over the edge of the board. */
export const BoardNote: React.FC<{ icon?: Icon; tint?: string; children: React.ReactNode }> = ({ icon: Icon, tint = '#C9BEA7', children }) => (
  <span className="inline-flex items-stretch max-w-full bg-void text-ivory">
    {Icon && (
      <span className="w-10 shrink-0 grid place-items-center text-void" style={{ backgroundColor: tint }} aria-hidden="true">
        <Icon className="w-6 h-6" />
      </span>
    )}
    <span className="min-h-10 px-3 py-2 flex items-center text-[16px] font-semibold leading-tight">{children}</span>
  </span>
);
