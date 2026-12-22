import React from 'react';
import { Timer } from 'lucide-react';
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
    <div className="flex items-center gap-1.5 text-[13px] text-[#9AA3B5] mb-1.5">
      <Timer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span className="truncate">Clock · {describe(value)}</span>
    </div>
    <div
      role="group"
      aria-label="Clock"
      className="grid grid-cols-5 gap-1 p-1 rounded-xl bg-[#0B0D14] ring-1 ring-white/[0.08]"
    >
      {TIME_CONTROLS.map(({ id }) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          aria-pressed={value === id}
          aria-label={describe(id)}
          data-testid={`${testId}-${id}`}
          className={`ui-press min-h-[44px] rounded-lg text-[13px] font-semibold tabular-nums whitespace-nowrap cursor-pointer ${
            value === id
              ? 'bg-[#1E2436] text-[#F4EFE6] ring-1 ring-[#D4AF37]/45'
              : 'text-[#9AA3B5] hover:text-[#F4EFE6]'
          }`}
        >
          {SHORT_LABELS[id]}
        </button>
      ))}
    </div>
  </div>
);
