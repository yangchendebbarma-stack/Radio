import React from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

interface NormalAbnormalToggleProps {
  value: 'normal' | 'abnormal';
  onChange: (next: 'normal' | 'abnormal') => void;
  abnormalCount: number;
  normalLabel?: string;
  abnormalLabel?: string;
}

export const NormalAbnormalToggle: React.FC<NormalAbnormalToggleProps> = ({
  value,
  onChange,
  abnormalCount,
  normalLabel = 'Normal',
  abnormalLabel = 'Abnormal',
}) => {
  return (
    <div
      role="tablist"
      aria-label="Scan condition mode"
      className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-200/80 dark:bg-[#121822] border border-slate-200/70 dark:border-[#1E2735] shrink-0"
    >
      <button
        type="button"
        role="tab"
        aria-selected={value === 'normal'}
        onClick={() => onChange('normal')}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          value === 'normal'
            ? 'bg-white dark:bg-[#1D2636] text-emerald-700 dark:text-emerald-300 shadow-sm'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
        }`}
      >
        <CheckCircle2 className="w-3.5 h-3.5" />
        <span>{normalLabel}</span>
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={value === 'abnormal'}
        onClick={() => onChange('abnormal')}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          value === 'abnormal'
            ? 'bg-rose-600 text-white shadow-sm'
            : 'text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-300'
        }`}
      >
        <AlertTriangle className="w-3.5 h-3.5" />
        <span>
          {abnormalLabel} ({abnormalCount})
        </span>
      </button>
    </div>
  );
};
