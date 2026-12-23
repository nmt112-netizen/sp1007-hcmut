import React from 'react';

export interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  showPercent?: boolean;
  color?: 'indigo' | 'violet' | 'emerald' | 'amber' | 'rose';
  size?: 'sm' | 'md';
  className?: string;
}

const COLOR_CLASSES: Record<NonNullable<ProgressBarProps['color']>, string> = {
  indigo: 'bg-gradient-to-r from-indigo-500 to-violet-500',
  violet: 'bg-violet-500',
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  rose: 'bg-rose-500',
};

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  label,
  showPercent = false,
  color = 'indigo',
  size = 'md',
  className = '',
}) => {
  const safeMax = max <= 0 ? 100 : max;
  const percent = Math.min(100, Math.max(0, Math.round((value / safeMax) * 100)));

  return (
    <div className={className}>
      {(label || showPercent) && (
        <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
          <span>{label}</span>
          {showPercent && <span>{percent}%</span>}
        </div>
      )}
      <div
        className={[
          'w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800',
          size === 'sm' ? 'h-1.5' : 'h-2.5',
        ].join(' ')}
      >
        <div
          className={[
            'h-full rounded-full transition-all duration-300 ease-out',
            COLOR_CLASSES[color],
          ].join(' ')}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
};
