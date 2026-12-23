import React, { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Color } from 'chess.js';
import { ArrowLeft, ArrowRight, ChevronRight, Volume2, VolumeX, type Icon } from './icons';
import { PieceArt } from './Art';
import { Dialog } from './Dialog';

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
}> = ({ icon: Icon, mark, tint = '#E9B108', testId, action, children }) => (
  <div className="notice" role="status" data-testid={testId}>
    {(mark || Icon) && (
      <span className="notice-mark" style={{ backgroundColor: tint }} aria-hidden="true">
        {mark ?? (Icon && <Icon className="w-5 h-5" />)}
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
  /** A number at the right end, when there is no button. */
  aside?: React.ReactNode;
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

/**
 * What the coach has to say: a slim strip at the top, narrower than the board and never on it. Its text never sets its
 * height, so the board stays put. Words that do not fit open in full with a tap.
 */
export const Speech: React.FC<SpeechProps> = ({ mark, title, children, tone = 'plain', action, aside, onClick, expanded, label, testId, buttonTestId, live, long }) => {
  const notice = useContext(NoticeContext);
  const textRef = useRef<HTMLSpanElement>(null);
  const [isCut, setIsCut] = useState(false);
  const [open, setOpen] = useState(false);
  // Runs after every render: the words, the language and the width can all change what fits
  useLayoutEffect(() => {
    const el = textRef.current;
    setIsCut(Boolean(el) && el!.scrollHeight > el!.clientHeight + 2);
  });
  const press = onClick ?? (isCut ? () => setOpen(true) : undefined);
  const body = (
    <>
      <span className="speech-square shrink-0 grid place-items-stretch" aria-hidden={press ? undefined : 'true'}>
        {mark}
      </span>
      <span className="min-w-0 flex-1 self-center px-2.5 py-1">
        <span className="speech-title block truncate font-bold text-ivory">{title}</span>
        {children && (
          <span ref={textRef} className="speech-text text-soft">
            {children}
          </span>
        )}
      </span>
      {aside && !action && <span className="pr-3 shrink-0 self-center text-[15px] font-bold tabular-nums text-ivory">{aside}</span>}
      {isCut && !action && !aside && <ChevronRight className="w-5 h-5 mr-2 shrink-0 self-center text-mute" aria-hidden="true" />}
    </>
  );
  return (
    <>
      <div
        data-testid={testId}
        role={live ? 'status' : undefined}
        className={`slab speech relative game-row shrink-0 flex items-stretch overflow-hidden ${long ? 'is-long' : ''} ${TONES[tone]}`}
      >
        {press ? (
          <button
            type="button"
            onClick={press}
            aria-expanded={onClick ? expanded : open}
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
      {!onClick && (
        <Dialog open={open} onClose={() => setOpen(false)} ariaLabel="The whole message" testId="speech-full" title={title}>
          <div className="text-[16px] leading-relaxed text-ivory text-pretty">{children}</div>
        </Dialog>
      )}
    </>
  );
};

/** The button at the end of a speech box. */
export const SPEECH_ACTION =
  'speech-action relative shrink-0 self-center h-9 min-w-[40px] px-2.5 mr-1.5 mb-0.5 flex items-center justify-center gap-1.5 text-[14px] font-semibold leading-none whitespace-nowrap cursor-pointer';

/** Brings back a result that was closed to look at the board. */
export const ResultButton: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button type="button" onClick={onClick} data-testid="reopen-result" className={`${SPEECH_ACTION} metal`}>
    <ArrowRight className="w-5 h-5" />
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
    className={`ui-press w-11 h-11 self-center shrink-0 rounded-2xl grid place-items-center cursor-pointer ${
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
  <div className="lesson-head game-row shrink-0 min-h-[48px] flex items-stretch">
    <button
      type="button"
      onClick={onBack}
      aria-label="Back to home"
      data-testid={backTestId}
      className="ui-press w-12 shrink-0 grid place-items-center text-ivory cursor-pointer -outline-offset-2"
    >
      <ArrowLeft className="w-7 h-7" />
    </button>
    <div className="min-w-0 flex-1 py-0.5 pl-1 flex flex-col justify-center">
      <h1 className="font-display text-[19px] font-bold leading-[1.1] text-ivory truncate">{title}</h1>
      <p className="text-[13px] leading-tight tabular-nums text-mute truncate">{detail}</p>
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
    className={`dock-key flex-1 min-w-0 min-h-[46px] px-0 flex flex-col items-center justify-center gap-0.5 text-[13px] font-semibold leading-[1.05] text-balance ${
      active && !disabled ? 'is-on' : 'text-soft'
    } ${disabled ? 'opacity-45 cursor-default' : 'cursor-pointer'}`}
  >
    <Icon className={`w-[22px] h-[22px] ${busy ? 'animate-pulse' : ''}`} aria-hidden="true" />
    <span>{text}</span>
  </button>
);

export const Dock: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <nav aria-label={label} className="relative z-20 game-row pb-1.5">
    <div className="dock slab flex p-0.5">{children}</div>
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
      className="game-row lg:hidden short:hidden h-9 flex items-center overflow-x-auto no-scrollbar text-[15px] font-semibold tabular-nums whitespace-nowrap text-soft"
    >
      {moves.length === 0 ? (
        <span className="mx-auto text-[14px] font-normal text-mute">The moves you play show here</span>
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
