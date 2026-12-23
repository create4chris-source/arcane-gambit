import React, { createContext, useContext, useEffect, useRef } from 'react';
import type { Color } from 'chess.js';
import { ArrowLeft, ArrowRight, Volume2, VolumeX, type Icon } from './icons';
import { PieceArt } from './Art';

/** The parts every screen with a board is built from, so a game, a puzzle and a lesson work the same way. */

/** A piece of the side that is asked to move. */
export const SideMark: React.FC<{ color: Color; piece?: 'p' | 'k' }> = ({ color, piece = 'p' }) => (
  <span className={`grid place-items-center ${color === 'w' ? 'mark-blue' : 'mark-pale'}`}>
    <PieceArt type={piece} color={color} className="speech-piece" />
  </span>
);

/** News that takes the place of the coach's words for a moment. */
export const NoticeContext = createContext<React.ReactNode>(null);

export const Notice: React.FC<{
  icon?: Icon;
  mark?: React.ReactNode;
  tint?: string;
  testId?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}> = ({ icon: Icon, mark, tint = '#E3B341', testId, action, children }) => (
  <div className="notice" role="status" data-testid={testId}>
    {(mark || Icon) && (
      <span className="notice-mark" style={{ backgroundColor: tint }} aria-hidden="true">
        {mark ?? (Icon && <Icon className="w-7 h-7" />)}
      </span>
    )}
    <span className="min-w-0 flex-1 text-pretty">{children}</span>
    {action}
  </div>
);

const TONES = {
  plain: '',
  good: 'is-good',
  bad: 'is-bad',
  warn: 'is-warn',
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
  /** Lessons explain more, so their strip is taller. */
  long?: boolean;
}

/** What the coach has to say: a strip above the board. Its text never sets its height, so the board stays put. */
export const Speech: React.FC<SpeechProps> = ({ mark, title, children, tone = 'plain', action, onClick, expanded, label, testId, buttonTestId, live, long }) => {
  const notice = useContext(NoticeContext);
  const body = (
    <>
      <span className="speech-square shrink-0 self-stretch grid place-items-stretch" aria-hidden={onClick ? undefined : 'true'}>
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
      className={`slab speech relative game-row min-h-[76px] sm:h-[92px] fold:flex-1 fold:h-auto flex items-stretch overflow-hidden ${long ? 'is-long' : ''} ${TONES[tone]}`}
    >
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          aria-expanded={expanded}
          aria-label={label}
          data-testid={buttonTestId}
          className="min-w-0 flex-1 flex items-stretch text-left cursor-pointer -outline-offset-2"
        >
          {body}
        </button>
      ) : (
        <div className="min-w-0 flex-1 flex items-stretch">{body}</div>
      )}
      {action}
      {notice}
    </div>
  );
};

/** The button at the end of a speech box. */
export const SPEECH_ACTION =
  'shrink-0 self-center min-w-[68px] min-h-[52px] px-2.5 flex flex-col items-center justify-center gap-1 mr-2.5 text-[14px] font-semibold leading-none whitespace-nowrap cursor-pointer';

/** Brings back a result that was closed to look at the board. */
export const ResultButton: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button type="button" onClick={onClick} data-testid="reopen-result" className={`${SPEECH_ACTION} metal`}>
    <ArrowRight className="w-6 h-6" />
    <span>Next</span>
  </button>
);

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
    className={`ui-press w-12 h-12 self-center shrink-0 rounded-2xl grid place-items-center cursor-pointer ${
      pressed ? 'lit' : 'text-soft hover:text-ivory'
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
  <div className="lesson-head game-row shrink-0 min-h-[60px] flex items-stretch">
    <button
      type="button"
      onClick={onBack}
      aria-label="Back to home"
      data-testid={backTestId}
      className="ui-press w-12 shrink-0 grid place-items-center text-ivory cursor-pointer -outline-offset-2"
    >
      <ArrowLeft className="w-7 h-7" />
    </button>
    <div className="min-w-0 flex-1 py-2 pl-1 flex flex-col justify-center">
      <h1 className="font-display text-[21px] font-bold leading-[1.1] text-ivory truncate">{title}</h1>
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
  /** Set for a key that opens a panel */
  expanded?: boolean;
  onClick: () => void;
}

/** One key of the row under the board. A switch that is on stands out in gold. */
export const DockButton: React.FC<DockButtonProps> = ({ icon: Icon, text, label, testId, active, disabled, toggle, busy, expanded, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-label={label}
    aria-pressed={toggle ? Boolean(active) : undefined}
    aria-expanded={expanded}
    data-testid={testId}
    className={`dock-key flex-1 min-w-0 min-h-[54px] px-0 flex flex-col items-center justify-center gap-1 text-[13px] font-semibold leading-[1.05] text-balance ${
      active && !disabled ? 'is-on' : 'text-soft'
    } ${disabled ? 'opacity-45 cursor-default' : 'cursor-pointer'}`}
  >
    <Icon className={`w-6 h-6 ${busy ? 'animate-pulse' : ''}`} aria-hidden="true" />
    <span>{text}</span>
  </button>
);

export const Dock: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <nav aria-label={label} className="relative z-20 game-row pb-1.5">
    <div className="dock slab flex p-1">{children}</div>
  </nav>
);

/** The moves of a puzzle or lesson so far, on one line under the board. */
export const LessonMoves: React.FC<{ moves: string[] }> = ({ moves }) => {
  const rail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // scrollTo gives a promise in new browsers, which must not become the clean-up
    rail.current?.scrollTo({ left: rail.current.scrollWidth });
  }, [moves.length]);
  return (
    <div
      ref={rail}
      data-testid="lesson-moves"
      className="game-row lg:hidden short:hidden h-10 flex items-center overflow-x-auto no-scrollbar text-[16px] font-semibold tabular-nums whitespace-nowrap text-soft"
    >
      {moves.length === 0 ? (
        <span className="mx-auto text-[15px] font-normal text-mute">The moves you play show here</span>
      ) : (
        <span className="mx-auto flex gap-1.5" translate="no">
          {moves.map((san, i) => (
            <span key={i} className={`px-2.5 py-1.5 leading-none rounded-[10px] ${i === moves.length - 1 ? 'lit' : ''}`}>
              {san}
            </span>
          ))}
        </span>
      )}
    </div>
  );
};
