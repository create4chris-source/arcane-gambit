import React from 'react';

interface SlabProps {
  shown: boolean;
  label?: string;
  labelledBy?: string;
  describedBy?: string;
  testId?: string;
  role?: 'dialog' | 'alertdialog';
  /** Without this the screen behind stays in use, and a board above stays in view. */
  modal?: boolean;
  /** A tap outside. */
  onOutside?: () => void;
  zClass?: string;
  children: React.ReactNode;
  /** Buttons, flush along the bottom edge. */
  actions?: React.ReactNode;
}

/** Results and questions: a solid slab on the bottom edge of a phone, in the middle of a larger screen. */
export const Slab: React.FC<SlabProps> = ({
  shown,
  label,
  labelledBy,
  describedBy,
  testId,
  role = 'dialog',
  modal = false,
  onOutside,
  zClass = 'z-40',
  children,
  actions,
}) => (
  <div
    role={role}
    aria-modal={modal || undefined}
    aria-label={label}
    aria-labelledby={labelledBy}
    aria-describedby={describedBy}
    data-testid={testId}
    data-state={shown ? 'open' : 'closed'}
    onClick={(e) => e.target === e.currentTarget && onOutside?.()}
    className={`fixed inset-x-0 bottom-0 ${zClass} flex items-end justify-center ${
      modal ? 'ui-backdrop inset-y-0 sm:items-center bg-black/65' : 'pointer-events-none sm:pb-4'
    }`}
  >
    <div
      data-state={shown ? 'open' : 'closed'}
      className={`ui-sheet w-full sm:max-w-lg max-h-[92dvh] flex flex-col bg-edge ${shown ? 'pointer-events-auto' : ''}`}
    >
      <div className="min-h-0 overflow-y-auto overscroll-contain">{children}</div>
      {actions && <div className="shrink-0 pb-[env(safe-area-inset-bottom)] bg-edge flex flex-col gap-px">{actions}</div>}
    </div>
  </div>
);

/** The first line of a slab: a square of the board, what happened, and a number at the end. */
export const SlabHead: React.FC<{
  mark?: React.ReactNode;
  title: React.ReactNode;
  titleId?: string;
  detail?: React.ReactNode;
  aside?: React.ReactNode;
}> = ({ mark, title, titleId, detail, aside }) => (
  <div className="flex items-stretch min-h-[80px] bg-tile-2">
    {mark && (
      <span className="w-20 shrink-0 grid place-items-stretch" aria-hidden="true">
        {mark}
      </span>
    )}
    <div className="min-w-0 flex-1 px-4 py-3 flex flex-col justify-center">
      <h2 id={titleId} className="font-display text-[23px] font-bold leading-[1.12] text-ivory text-balance">
        {title}
      </h2>
      {detail && <p className="mt-1 text-[16px] leading-snug text-soft text-pretty">{detail}</p>}
    </div>
    {aside && <div className="shrink-0 pr-4 py-3 flex flex-col justify-center items-end tabular-nums">{aside}</div>}
  </div>
);

export const SlabBody: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="px-4 py-4 space-y-4 text-[17px] leading-relaxed text-soft">{children}</div>
);

/** A figure with its name under it. */
export const Fact: React.FC<{ name: string; value: React.ReactNode }> = ({ name, value }) => (
  <div className="flex flex-col-reverse justify-end">
    <dt className="mt-1 text-[15px] leading-tight text-mute">{name}</dt>
    <dd className="text-[26px] font-bold leading-none tabular-nums text-ivory">{value}</dd>
  </div>
);
