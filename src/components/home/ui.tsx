import React from 'react';
import { ChevronRight, Loader2, type LucideIcon } from 'lucide-react';

export const GOLD_BUTTON =
  'ui-press min-h-[52px] px-5 rounded-2xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#0B0D14] text-[16px] font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55 disabled:cursor-default';
export const QUIET_BUTTON =
  'ui-press min-h-[46px] px-4 rounded-xl bg-[#1B2133] hover:bg-[#232B42] text-[#F4EFE6] text-[14px] font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55 disabled:cursor-default';
const FIELD =
  'w-full min-h-[48px] px-3.5 rounded-xl bg-[#0B0D14] ring-1 ring-white/[0.12] focus:ring-2 focus:ring-[#D4AF37] outline-none text-[16px] text-[#F4EFE6] placeholder:text-[#8B94A7]';

/** A section's scrolling content, with its main button always in reach below it. */
export const Page: React.FC<{ children: React.ReactNode; action?: React.ReactNode }> = ({ children, action }) => (
  <>
    <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 lg:px-8 pt-3 pb-6">
      <div className="mx-auto w-full max-w-3xl space-y-6">{children}</div>
    </div>
    {action && (
      <div className="shrink-0 px-4 lg:px-8 py-2.5 short:py-1.5 border-t border-white/[0.07] bg-[#0B0D14]">
        <div className="mx-auto w-full max-w-3xl">{action}</div>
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
  <button type="button" onClick={onClick} disabled={busy || disabled} data-testid={testId} className={`${GOLD_BUTTON} w-full`}>
    {busy && <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />}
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
      <h2 className="text-[16px] font-semibold text-[#F4EFE6]">{title}</h2>
      {aside && <div className="shrink-0 text-[13px] tabular-nums text-[#9AA3B5]">{aside}</div>}
    </div>
    {note && <p className="mt-0.5 max-w-[60ch] text-[13px] leading-snug text-[#9AA3B5]">{note}</p>}
    <div className="mt-3">{children}</div>
  </section>
);

export const List: React.FC<{ children: React.ReactNode; columns?: boolean }> = ({ children, columns }) => (
  <ul className={`rounded-2xl bg-[#141824] overflow-hidden divide-y divide-white/[0.06] ${columns ? 'md:grid md:grid-cols-2' : ''}`}>
    {children}
  </ul>
);

interface RowProps {
  title: React.ReactNode;
  detail?: React.ReactNode;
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
      {lead && <span className="shrink-0">{lead}</span>}
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold leading-snug text-[#F4EFE6]">{title}</span>
        {detail && <span className="mt-0.5 block text-[13px] leading-snug text-[#9AA3B5]">{detail}</span>}
      </span>
      {trail !== undefined ? (
        <span className="shrink-0 text-[13px] tabular-nums text-[#C8CFDC]">{trail}</span>
      ) : onClick && !disabled ? (
        <ChevronRight className="w-4 h-4 shrink-0 text-[#8B94A7]" aria-hidden="true" />
      ) : null}
    </>
  );
  const shape = 'w-full min-h-[60px] px-3.5 py-2.5 flex items-center gap-3 text-left';
  return (
    <li className="[content-visibility:auto] [contain-intrinsic-size:auto_72px]">
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          disabled={disabled}
          aria-pressed={selected}
          data-testid={testId}
          className={`${shape} transition-colors duration-150 ${disabled ? 'opacity-45' : 'cursor-pointer hover:bg-[#1B2133] active:bg-[#1B2133]'} ${
            selected ? 'bg-[#D4AF37]/14' : ''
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

/** On/off setting. `locked` explains why it cannot be changed right now. */
export const Switch: React.FC<{
  title: string;
  detail?: string;
  on: boolean;
  onChange: (on: boolean) => void;
  locked?: string;
  testId?: string;
}> = ({ title, detail, on, onChange, locked, testId }) => (
  <li>
    <button
      type="button"
      role="switch"
      aria-checked={on && !locked}
      disabled={Boolean(locked)}
      onClick={() => onChange(!on)}
      data-testid={testId}
      className={`w-full min-h-[60px] px-3.5 py-2.5 flex items-center gap-3 text-left transition-colors duration-150 ${
        locked ? '' : 'cursor-pointer hover:bg-[#1B2133]'
      }`}
    >
      <span className="min-w-0 flex-1">
        <span className={`block text-[15px] font-semibold leading-snug ${locked ? 'text-[#9AA3B5]' : 'text-[#F4EFE6]'}`}>{title}</span>
        {(locked || detail) && <span className="mt-0.5 block text-[13px] leading-snug text-[#9AA3B5]">{locked || detail}</span>}
      </span>
      <span
        aria-hidden="true"
        className={`relative shrink-0 w-[46px] h-[28px] rounded-full transition-colors duration-200 ${
          locked ? 'bg-[#1B2133] opacity-50' : on ? 'bg-[#D4AF37]' : 'bg-[#343C52]'
        }`}
      >
        <span
          className={`absolute top-[3px] left-[3px] w-[22px] h-[22px] rounded-full transition-transform duration-200 ${
            on && !locked ? 'translate-x-[18px] bg-[#0B0D14]' : 'bg-[#F4EFE6]'
          }`}
        />
      </span>
    </button>
  </li>
);

interface ChoiceProps<T extends string> {
  label: string;
  value: T;
  options: readonly { id: T; label: React.ReactNode; name?: string }[];
  onChange: (id: T) => void;
  testId?: string;
}

/** Pick one of a few. */
export function Choice<T extends string>({ label, value, options, onChange, testId }: ChoiceProps<T>) {
  return (
    <div role="group" aria-label={label} data-testid={testId} className="flex gap-1 p-1 rounded-xl bg-[#141824]">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={value === option.id}
          aria-label={option.name}
          onClick={() => onChange(option.id)}
          className={`flex-1 min-w-0 min-h-[44px] px-2 rounded-lg text-[14px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors duration-150 ${
            value === option.id ? 'bg-[#2A3249] text-[#F4EFE6]' : 'text-[#9AA3B5] hover:text-[#F4EFE6]'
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
    <span className="block mb-1.5 text-[13px] font-medium text-[#C8CFDC]">{label}</span>
    <input
      type="text"
      maxLength={28}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      data-testid={testId}
      className={FIELD}
    />
  </label>
);
export const FIELD_CLASS = FIELD;

export const Bar: React.FC<{ value: number; of: number; label: string }> = ({ value, of, label }) => (
  <span role="img" aria-label={label} className="block h-1.5 rounded-full bg-white/[0.09] overflow-hidden">
    <span
      className="block h-full w-full rounded-full bg-[#D4AF37] origin-left"
      style={{ transform: `scaleX(${of > 0 ? Math.min(1, value / of) : 0})` }}
    />
  </span>
);

export const Empty: React.FC<{ icon: LucideIcon; title: string; children: React.ReactNode; action?: React.ReactNode }> = ({
  icon: Icon,
  title,
  children,
  action,
}) => (
  <div className="py-10 px-4 text-center">
    <Icon className="mx-auto w-8 h-8 text-[#D4AF37]" strokeWidth={1.5} aria-hidden="true" />
    <h2 className="mt-3 text-[17px] font-semibold text-[#F4EFE6]">{title}</h2>
    <p className="mt-1 mx-auto max-w-[40ch] text-[14px] leading-relaxed text-[#9AA3B5]">{children}</p>
    {action && <div className="mt-5 flex justify-center">{action}</div>}
  </div>
);
