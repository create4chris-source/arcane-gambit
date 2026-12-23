import React from 'react';
import { ChevronRight, Loader2, Pawn, type Icon } from '../icons';

/** The one thing to do on a screen. Nothing else is gold. */
export const GOLD_BUTTON =
  'ui-press min-h-[56px] px-5 bg-gold hover:bg-gold-hi text-void text-[18px] font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-default';
export const QUIET_BUTTON =
  'ui-press min-h-[52px] px-4 bg-raised hover:bg-slate text-ivory text-[16px] font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-default';
export const DANGER_BUTTON =
  'ui-press min-h-[52px] px-4 bg-danger hover:bg-[#B52B28] text-ivory text-[16px] font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-default';
export const FIELD_CLASS =
  'w-full min-h-[52px] px-3.5 bg-tile border-b-2 border-mute focus:border-sand focus:bg-tile-2 outline-none text-[17px] text-ivory placeholder:text-mute';

/** A section's scrolling content, with its main button always in reach below it. */
export const Page: React.FC<{ children: React.ReactNode; action?: React.ReactNode }> = ({ children, action }) => (
  <>
    <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pb-8 sm:pt-6">
      <div className="gutter mx-auto w-full max-w-4xl space-y-8 [&>*:first-child:not(.bleed)]:pt-5 sm:[&>*:first-child:not(.bleed)]:pt-0">
        {children}
      </div>
    </div>
    {action && (
      <div className="shrink-0 bg-void">
        <div className="mx-auto w-full max-w-4xl sm:px-6 sm:pb-6 short:pb-0">{action}</div>
      </div>
    )}
  </>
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

/** Flush tiles from edge to edge. Each row starts with a square, light and dark in turn. */
export const List: React.FC<{ children: React.ReactNode; columns?: boolean }> = ({ children, columns }) => (
  <ul className={`bleed flex flex-col gap-[2px] ${columns ? 'two-up md:grid md:grid-cols-2' : ''}`}>{children}</ul>
);

interface RowProps {
  title: React.ReactNode;
  detail?: React.ReactNode;
  /** An icon, a face or a small board. It fills the square at the start of the row. */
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
      <span className={`min-w-0 flex-1 py-3 ${lead ? 'pl-2' : 'pl-4'}`}>
        <span className="block text-[17px] font-semibold leading-tight text-ivory">{title}</span>
        {detail && <span className="mt-1 block text-[14px] leading-snug text-mute">{detail}</span>}
      </span>
      {trail !== undefined ? (
        <span className="shrink-0 pr-4 text-[15px] font-semibold tabular-nums text-soft">{trail}</span>
      ) : onClick && !disabled ? (
        <ChevronRight className="w-6 h-6 mr-3 shrink-0 text-mute" aria-hidden="true" />
      ) : null}
    </>
  );
  const shape = `w-full h-full ${lead ? 'min-h-[72px]' : 'min-h-[60px]'} flex items-center gap-2 text-left ${selected ? 'lit' : 'bg-tile'}`;
  return (
    <li className="[content-visibility:auto] [contain-intrinsic-size:auto_72px]">
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          disabled={disabled}
          aria-pressed={selected}
          data-testid={testId}
          className={`${shape} -outline-offset-2 transition-colors duration-150 ${
            disabled ? 'opacity-45' : `cursor-pointer ${selected ? '' : 'hover:bg-tile-2 active:bg-raised'}`
          }`}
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

/** On/off setting: a disc that stands on the dark square or on the light one. `locked` explains why it cannot be changed right now. */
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
        className={`w-full min-h-[64px] px-4 py-2.5 flex items-center gap-4 text-left bg-tile -outline-offset-2 transition-colors duration-150 ${
          locked ? '' : 'cursor-pointer hover:bg-tile-2 active:bg-tile-2'
        }`}
      >
        <span className="min-w-0 flex-1">
          <span className={`block text-[17px] font-semibold leading-tight ${locked ? 'text-mute' : 'text-ivory'}`}>{title}</span>
          {(locked || detail) && <span className="mt-1 block text-[14px] leading-snug text-mute">{locked || detail}</span>}
        </span>
        <span aria-hidden="true" className={`relative shrink-0 flex ${locked ? 'opacity-40' : ''}`}>
          <span className="w-8 h-8 bg-slate" />
          <span className={`w-8 h-8 transition-colors duration-200 ${lit ? 'bg-sand' : 'bg-raised'}`} />
          <span
            className={`absolute top-1.5 left-1.5 w-5 h-5 rounded-full transition-[transform,background-color] duration-200 ease-[var(--ease-out-quint)] ${
              lit ? 'translate-x-8 bg-void' : 'bg-mute'
            }`}
          />
        </span>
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

/** Pick one of a few: a rank of squares, the chosen one light. */
export function Choice<T extends string>({ label, value, options, onChange, testId }: ChoiceProps<T>) {
  return (
    <div role="group" aria-label={label} data-testid={testId} className="bleed grid grid-flow-col auto-cols-fr gap-px">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={value === option.id}
          aria-label={option.name}
          onClick={() => onChange(option.id)}
          className={`flex-1 min-w-0 min-h-[52px] px-2 text-[16px] font-semibold leading-tight flex items-center justify-center gap-2 cursor-pointer -outline-offset-2 transition-colors duration-150 ${
            value === option.id ? 'lit' : 'bg-tile-2 text-soft hover:bg-raised hover:text-ivory'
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

/** Progress as squares of the board: one for each step, or a rank of eight when there are many. */
export const Bar: React.FC<{ value: number; of: number; label: string }> = ({ value, of, label }) => {
  const squares = of > 0 && of <= 10 ? of : 8;
  const filled = of > 0 ? Math.min(1, value / of) * squares : 0;
  return (
    <span role="img" aria-label={label} className="flex gap-px">
      {Array.from({ length: squares }, (_, i) => (
        <span key={i} className="relative flex-1 h-2.5 bg-slate overflow-hidden">
          <span className="absolute inset-0 bg-sand origin-left" style={{ transform: `scaleX(${Math.max(0, Math.min(1, filled - i))})` }} />
        </span>
      ))}
    </span>
  );
};

/** A short path walked by a pawn: it stands on the step to take next, and is crowned at the end. */
export const PawnPath: React.FC<{ value: number; of: number; label: string }> = ({ value, of, label }) => (
  <span role="img" aria-label={label} className="bleed mb-4 flex">
    {Array.from({ length: of }, (_, i) => {
      const light = i % 2 === 0;
      const here = i === Math.min(value, of - 1);
      return (
        <span key={i} className={`relative flex-1 h-14 grid place-items-center ${here ? 'z-10 ' : ''}${light ? 'bg-sand text-void' : 'bg-slate text-ivory'}`}>
          {here ? (
            value >= of ? (
              <Crowned />
            ) : (
              <span className={i > 0 ? 'pawn-step' : ''} style={{ '--step': `calc(-1 * min(100vw, 56rem) / ${of})` } as React.CSSProperties}>
                <Pawn className="w-11 h-11 text-gold" />
              </span>
            )
          ) : (
            i < value && <span className="w-2.5 h-2.5 rounded-full bg-current" />
          )}
        </span>
      );
    })}
  </span>
);
const Crowned = () => (
  <svg viewBox="0 0 45 45" className="w-11 h-11 text-gold" fill="currentColor" stroke="#0B0D14" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" />
    <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" />
  </svg>
);

export const Empty: React.FC<{ icon: Icon; title: string; children: React.ReactNode; action?: React.ReactNode }> = ({
  icon: Icon,
  title,
  children,
  action,
}) => (
  <div className="pb-4">
    <span className="bleed grid grid-cols-4 max-w-[520px]" aria-hidden="true">
      <span className="aspect-square bg-slate" />
      <span className="aspect-square bg-sand grid place-items-center text-void">
        <Icon className="w-14 h-14" />
      </span>
      <span className="aspect-square bg-slate" />
      <span className="aspect-square bg-sand" />
    </span>
    <h2 className="mt-5 font-display text-[23px] font-bold leading-[1.15] text-ivory text-balance">{title}</h2>
    <p className="mt-1.5 max-w-[44ch] text-[16px] leading-relaxed text-mute text-pretty">{children}</p>
    {action && <div className="mt-5 flex">{action}</div>}
  </div>
);
