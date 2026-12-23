import React from 'react';
import { ChevronRight, Loader2 } from '../icons';
import { Gold, PieceArt, type GoldName } from '../Art';

/** The one thing to do on a screen: a bar of polished gold. */
export const GOLD_BUTTON =
  'metal min-h-[56px] px-5 text-[18px] font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-default';
export const QUIET_BUTTON =
  'stone min-h-[52px] px-4 text-ivory text-[16px] font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-default';
export const DANGER_BUTTON =
  'ruby min-h-[52px] px-4 text-ivory text-[16px] font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-default';
export const FIELD_CLASS =
  'well w-full min-h-[52px] px-4 outline-none focus:outline-2 focus:outline-gold text-[17px] text-ivory placeholder:text-mute';

/** A section's scrolling content, with its main button always in reach below it. */
export const Page: React.FC<{ children: React.ReactNode; action?: React.ReactNode; scene?: React.ReactNode }> = ({ children, action, scene }) => (
  <>
    <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
      {scene && <div className="mx-auto w-full max-w-4xl sm:px-6 sm:pt-6">{scene}</div>}
      <div className={`gutter mx-auto w-full max-w-4xl space-y-8 ${scene ? 'pt-4' : 'pt-5'} pb-8`}>{children}</div>
    </div>
    {action && (
      <div className="relative z-10 shrink-0 before:absolute before:inset-x-0 before:bottom-full before:h-6 before:bg-linear-to-t before:from-void before:to-transparent before:pointer-events-none bg-void">
        <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 pt-1 pb-3.5 sm:pb-6 short:pb-2">{action}</div>
      </div>
    )}
  </>
);

/** A painted scene with the title of the page standing in it. */
export const Scene: React.FC<{
  art: string;
  title: React.ReactNode;
  note?: React.ReactNode;
  aside?: React.ReactNode;
  /** Which part of the picture must stay in view. */
  focus?: string;
  className?: string;
  children?: React.ReactNode;
}> = ({ art, title, note, aside, focus = '50% 50%', className = 'min-h-[296px] sm:min-h-[380px]', children }) => (
  <div className={`scene flex flex-col justify-end ${className}`}>
    <img src={art} alt="" className="scene-art !h-[84%]" style={{ objectPosition: focus }} />
    {children}
    <div className="px-4 sm:px-6 pb-1 sm:pb-5">
      <div className="flex items-end justify-between gap-3">
        <h1 className="font-display text-[30px] sm:text-[38px] font-bold leading-[1.05] text-ivory text-balance [text-shadow:0_2px_12px_#070d20,0_1px_3px_#070d20]">
          {title}
        </h1>
        {aside && <div className="shrink-0 pb-1 text-[17px] font-bold tabular-nums text-gold-hi [text-shadow:0_1px_6px_#070d20]">{aside}</div>}
      </div>
      {note && <p className="mt-1.5 max-w-[60ch] text-[16px] leading-snug text-soft text-pretty">{note}</p>}
    </div>
  </div>
);

export const PlayButton: React.FC<{
  onClick: () => void;
  children: React.ReactNode;
  busy?: boolean;
  disabled?: boolean;
  testId?: string;
}> = ({ onClick, children, busy, disabled, testId }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={busy || disabled}
    data-testid={testId}
    className={`${GOLD_BUTTON} w-full min-h-[60px] short:min-h-[48px] text-[20px]`}
  >
    {busy && <Loader2 className="w-5 h-5 animate-spin shrink-0" aria-hidden="true" />}
    <span className="line-clamp-2 leading-tight text-balance">{children}</span>
  </button>
);

export const Section: React.FC<{ title: string; note?: React.ReactNode; aside?: React.ReactNode; children: React.ReactNode }> = ({
  title,
  note,
  aside,
  children,
}) => (
  <section>
    <div className="flex items-baseline justify-between gap-3">
      <h2 className="font-display text-[23px] sm:text-[26px] font-bold leading-[1.15] text-ivory text-balance">{title}</h2>
      {aside && <div className="shrink-0 text-[16px] font-semibold tabular-nums text-soft">{aside}</div>}
    </div>
    {note && <p className="mt-1 max-w-[60ch] text-[15px] leading-snug text-mute text-pretty">{note}</p>}
    <div className="mt-3.5">{children}</div>
  </section>
);

/** A stack of blocks, one for each line. */
export const List: React.FC<{ children: React.ReactNode; columns?: boolean }> = ({ children, columns }) => (
  <ul className={`flex flex-col gap-2.5 ${columns ? 'md:grid md:grid-cols-2' : ''}`}>{children}</ul>
);

interface RowProps {
  title: React.ReactNode;
  detail?: React.ReactNode;
  /** A gold figure, a face, a number or a small board. */
  lead?: React.ReactNode;
  trail?: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  selected?: boolean;
  testId?: string;
}

/** One line of a list. Tappable when it has an onClick. */
export const Row: React.FC<RowProps> = ({ title, detail, lead, trail, onClick, disabled, selected, testId }) => {
  const body = (
    <>
      {lead && <span className="sq">{lead}</span>}
      <span className={`min-w-0 flex-1 py-3 ${lead ? 'pl-1.5' : 'pl-4'}`}>
        <span className="block text-[18px] font-semibold leading-tight text-ivory">{title}</span>
        {detail && <span className="mt-0.5 block text-[15px] leading-snug text-mute">{detail}</span>}
      </span>
      {trail !== undefined ? (
        <span className="shrink-0 pr-4 text-[15px] font-semibold tabular-nums text-soft">{trail}</span>
      ) : onClick && !disabled ? (
        <ChevronRight className="w-6 h-6 mr-3 shrink-0 text-mute" aria-hidden="true" />
      ) : null}
    </>
  );
  const shape = `slab w-full h-full ${lead ? 'min-h-[76px]' : 'min-h-[62px]'} flex items-center gap-2 text-left ${selected ? 'lit' : ''}`;
  return (
    <li>
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          disabled={disabled}
          aria-pressed={selected}
          data-testid={testId}
          className={`${shape} slab-press ${disabled ? 'opacity-60' : 'cursor-pointer'}`}
        >
          {body}
        </button>
      ) : (
        <div className={shape} data-testid={testId}>
          {body}
        </div>
      )}
    </li>
  );
};

/** On/off setting: a gold knob in a groove. `locked` explains why it cannot be changed right now. */
export const Switch: React.FC<{
  title: string;
  detail?: string;
  on: boolean;
  onChange: (on: boolean) => void;
  locked?: string;
  testId?: string;
}> = ({ title, detail, on, onChange, locked, testId }) => {
  const lit = on && !locked;
  return (
    <li>
      <button
        type="button"
        role="switch"
        aria-checked={lit}
        disabled={Boolean(locked)}
        onClick={() => onChange(!on)}
        data-testid={testId}
        className={`slab slab-press w-full min-h-[66px] px-4 py-2.5 flex items-center gap-4 text-left ${locked ? '' : 'cursor-pointer'}`}
      >
        <span className="min-w-0 flex-1">
          <span className={`block text-[17px] font-semibold leading-tight ${locked ? 'text-mute' : 'text-ivory'}`}>{title}</span>
          {(locked || detail) && <span className="mt-1 block text-[14px] leading-snug text-mute">{locked || detail}</span>}
        </span>
        <span aria-hidden="true" className={`toggle ${lit ? 'is-on' : ''} ${locked ? 'opacity-40' : ''}`} />
      </button>
    </li>
  );
};

interface ChoiceProps<T extends string> {
  label: string;
  value: T;
  options: readonly { id: T; label: React.ReactNode; name?: string }[];
  onChange: (id: T) => void;
  testId?: string;
}

/** Pick one of a few: they lie in a groove, and the chosen one stands up. */
export function Choice<T extends string>({ label, value, options, onChange, testId }: ChoiceProps<T>) {
  return (
    <div role="group" aria-label={label} data-testid={testId} className="well p-1 grid grid-flow-col auto-cols-fr gap-1">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={value === option.id}
          aria-label={option.name}
          onClick={() => onChange(option.id)}
          className={`ui-press flex-1 min-w-0 min-h-[48px] px-2 rounded-[13px] text-[16px] font-semibold leading-tight flex items-center justify-center gap-2 cursor-pointer ${
            value === option.id ? 'lit' : 'text-soft hover:text-ivory'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export const NameField: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  testId?: string;
}> = ({ label, value, onChange, placeholder, testId }) => (
  <label className="block min-w-0">
    <span className="block mb-1.5 text-[15px] font-semibold text-soft">{label}</span>
    <input
      type="text"
      maxLength={28}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      data-testid={testId}
      className={FIELD_CLASS}
    />
  </label>
);

/** Progress: a groove that fills with gold. */
export const Bar: React.FC<{ value: number; of: number; label: string }> = ({ value, of, label }) => (
  <span role="img" aria-label={label} className="gauge">
    <span style={{ transform: `scaleX(${of > 0 ? Math.max(0, Math.min(1, value / of)) : 0})` }} />
  </span>
);

/** A rank of the board walked by a pawn: it stands on the step to take next, and is crowned at the end. */
export const PawnPath: React.FC<{ value: number; of: number; label: string }> = ({ value, of, label }) => (
  <div role="img" aria-label={label} className="pawn-path" style={{ '--steps': of } as React.CSSProperties}>
    {Array.from({ length: of }, (_, i) => {
      const here = i === Math.min(value, of - 1);
      return (
        <span key={i} className={i < value ? 'is-done' : ''}>
          {here && (
            <span className={`on-board ${i > 0 ? 'pawn-step' : ''}`}>
              <PieceArt type={value >= of ? 'q' : 'p'} color="w" />
            </span>
          )}
          {!here && i < value && <Gold of="check" className="w-7 h-7" />}
        </span>
      );
    })}
  </div>
);

export const Empty: React.FC<{ icon: GoldName; title: string; children: React.ReactNode; action?: React.ReactNode }> = ({
  icon,
  title,
  children,
  action,
}) => (
  <div className="pt-6 pb-4 flex flex-col items-center text-center">
    <Gold of={icon} className="w-28 h-28" />
    <h2 className="mt-5 font-display text-[25px] font-bold leading-[1.15] text-ivory text-balance">{title}</h2>
    <p className="mt-2 max-w-[40ch] text-[16px] leading-relaxed text-soft text-pretty">{children}</p>
    {action && <div className="mt-6 flex">{action}</div>}
  </div>
);
