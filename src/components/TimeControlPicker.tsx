import React from 'react';
import { TIME_CONTROLS, type TimeControlId } from '../chess/clock';

interface TimeControlPickerProps {
  value: TimeControlId;
  onChange: (id: TimeControlId) => void;
  testId: string;
}

const SHORT_LABELS: Record<TimeControlId, string> = {
  none: 'Off',
  '1+0': '1',
  '2+1': '2+1',
  '3+0': '3',
  '3+2': '3+2',
  '5+0': '5',
  '5+3': '5+3',
  '10+0': '10',
  '15+10': '15+10',
  '30+0': '30',
};

const describe = (id: TimeControlId): string => {
  if (id === 'none') return 'No clock';
  const [minutes, bonus] = id.split('+');
  return `${minutes} ${minutes === '1' ? 'minute' : 'minutes'} each${bonus === '0' ? '' : `, plus ${bonus} ${bonus === '1' ? 'second' : 'seconds'} per move`}`;
};

export const TimeControlPicker: React.FC<TimeControlPickerProps> = ({ value, onChange, testId }) => (
  <div data-testid={testId}>
    <p className="mb-2 text-[15px] font-semibold text-soft">Clock · {describe(value)}</p>
    <div role="group" aria-label="Clock" className="bleed grid grid-cols-5 gap-px">
      {TIME_CONTROLS.map(({ id }) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          aria-pressed={value === id}
          title={describe(id)}
          data-testid={`${testId}-${id}`}
          className={`min-h-[48px] text-[17px] font-semibold tabular-nums whitespace-nowrap cursor-pointer -outline-offset-2 transition-colors duration-150 ${
            value === id ? 'lit' : 'bg-tile-2 text-soft hover:bg-raised hover:text-ivory'
          }`}
        >
          {SHORT_LABELS[id]}
        </button>
      ))}
    </div>
  </div>
);
