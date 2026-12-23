import React from 'react';
import { X } from './icons';

interface SlabProps {
  shown: boolean;
  label?: string;
  labelledBy?: string;
  describedBy?: string;
  testId?: string;
  role?: 'dialog' | 'alertdialog';
  /** Without this the screen behind stays in use. */
  modal?: boolean;
  /** Results stand in the middle. A question about a move stands at the top, so the whole board stays in view. */
  place?: 'middle' | 'top';
  /** A tap outside. */
  onOutside?: () => void;
  /** Puts a cross in the corner. */
  onClose?: () => void;
  closeLabel?: string;
  zClass?: string;
  children: React.ReactNode;
  /** Buttons along the bottom edge. */
  actions?: React.ReactNode;
}

/** Results and questions: a small card, never a sheet over the lower half of the board. */
export const Slab: React.FC<SlabProps> = ({
  shown,
  label,
  labelledBy,
  describedBy,
  testId,
  role = 'dialog',
  modal = false,
  place = 'middle',
  onOutside,
  onClose,
  closeLabel = 'Close',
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
    onClick={(e) => e.target === e.currentTarget && (onOutside ?? onClose)?.()}
    className={`card-stage ${place === 'top' ? 'is-top' : ''} ${zClass} ${modal ? 'ui-backdrop bg-[#020612]/60' : 'pointer-events-none'}`}
  >
    <div data-state={shown ? 'open' : 'closed'} className={`ui-card card max-w-[21rem] ${onClose ? 'has-close' : ''} ${shown ? 'pointer-events-auto' : ''}`}>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          data-testid="card-close"
          className="ui-press absolute top-1.5 right-1.5 z-10 w-11 h-11 grid place-items-center text-soft hover:text-ivory cursor-pointer"
        >
          <X className="w-6 h-6" />
        </button>
      )}
      <div className="min-h-0 overflow-y-auto overscroll-contain">{children}</div>
      {actions && <div className="shrink-0 px-4 pt-1 pb-4 flex flex-col gap-2.5">{actions}</div>}
    </div>
  </div>
);

/** The first line of a card: a sign, what happened, and a number at the end. */
export const SlabHead: React.FC<{
  mark?: React.ReactNode;
  title: React.ReactNode;
  titleId?: string;
  detail?: React.ReactNode;
  aside?: React.ReactNode;
}> = ({ mark, title, titleId, detail, aside }) => (
  <div className="slab-head flex items-center gap-3 px-4 pt-4">
    {mark && (
      <span className="slab-mark" aria-hidden="true">
        {mark}
      </span>
    )}
    <div className="min-w-0 flex-1">
      <h2 id={titleId} className="font-display text-[20px] font-bold leading-[1.15] text-ivory text-balance">
        {title}
      </h2>
      {detail && <div className="mt-0.5 text-[15px] leading-snug text-soft text-pretty">{detail}</div>}
    </div>
    {aside && <div className="shrink-0 flex flex-col justify-center items-end tabular-nums">{aside}</div>}
  </div>
);

export const SlabBody: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="px-4 pt-3 pb-3.5 space-y-3 text-[16px] leading-snug text-soft">{children}</div>
);

/** A figure with its name under it. */
export const Fact: React.FC<{ name: string; value: React.ReactNode }> = ({ name, value }) => (
  <div className="flex flex-col-reverse justify-end">
    <dt className="mt-1 text-[14px] leading-tight text-mute">{name}</dt>
    <dd className="text-[22px] font-bold leading-none tabular-nums text-ivory">{value}</dd>
  </div>
);
