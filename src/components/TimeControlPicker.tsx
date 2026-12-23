import React from 'react';
import type { TimeControlId } from '../chess/clock';

interface TimeControlPickerProps {
  value: TimeControlId;
  onChange: (id: TimeControlId) => void;
  testId: string;
}

/** The names every chess player knows them by, fastest first. */
const PACES: { name: string; ids: Exclude<TimeControlId, 'none'>[] }[] = [
  { name: 'Bullet', ids: ['1+0', '2+1'] },
  { name: 'Blitz', ids: ['3+0', '3+2', '5+0', '5+3'] },
  { name: 'Rapid', ids: ['10+0', '15+10', '30+0'] },
];
/** 10+0 is written "10" and 3+2 stays "3+2". */
const short = (id: string) => id.replace('+0', '');

const describe = (id: TimeControlId): string => {
  if (id === 'none') return 'No clock';
  const [minutes, bonus] = id.split('+');
  return `${minutes} ${minutes === '1' ? 'minute' : 'minutes'} each${bonus === '0' ? '' : `, plus ${bonus} ${bonus === '1' ? 'second' : 'seconds'} per move`}`;
};

const KEY = 'ui-press min-h-[44px] rounded-[12px] text-[17px] font-semibold tabular-nums whitespace-nowrap cursor-pointer';

export const TimeControlPicker: React.FC<TimeControlPickerProps> = ({ value, onChange, testId }) => {
  const key = (id: TimeControlId, label: string, className = '') => (
    <button
      key={id}
      type="button"
      onClick={() => onChange(id)}
      aria-pressed={value === id}
      aria-label={describe(id)}
      title={describe(id)}
      data-testid={`${testId}-${id}`}
      className={`${KEY} ${className} ${value === id ? 'lit' : 'text-soft hover:text-ivory'}`}
    >
      {label}
    </button>
  );
  return (
    <div data-testid={testId}>
      <p className="mb-2 flex items-baseline justify-between gap-3 text-[16px] font-semibold text-soft">
        Clock <span className="text-right text-[15px] text-ivory">{describe(value)}</span>
      </p>
      <div role="group" aria-label="Clock" className="well p-1 grid gap-0.5">
        {PACES.map(({ name, ids }) => (
          <div key={name} className="flex items-center gap-0.5">
            <span className="w-14 shrink-0 pl-2.5 text-[14px] text-mute">{name}</span>
            <div className="flex-1 min-w-0 grid grid-flow-col auto-cols-fr gap-0.5">{ids.map((id) => key(id, short(id)))}</div>
          </div>
        ))}
        {key('none', 'No clock')}
      </div>
    </div>
  );
};
