import React from 'react';
import { cn } from '../../lib/utils.js';
import { AlertCircle } from 'lucide-react';

export interface EditableFieldProps {
  label: string;
  value: string | number;
  onChange?: (val: string) => void;
  isEditing: boolean;
  type?: 'text' | 'number' | 'date';
  confidence?: number; // 0 to 1
  placeholder?: string;
  className?: string;
  mono?: boolean;
}

export const EditableField: React.FC<EditableFieldProps> = ({
  label,
  value,
  onChange,
  isEditing,
  type = 'text',
  confidence,
  placeholder,
  className,
  mono = false,
}) => {
  // Low confidence threshold is 88%
  const isLowConfidence = confidence !== undefined && confidence < 0.88;

  return (
    <div className={cn('space-y-1', className)}>
      <div className="flex items-center justify-between gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
        <span>{label}</span>
        {confidence !== undefined && (
          <span
            className={cn(
              'font-mono tabular-nums text-[10px] px-1 rounded',
              isLowConfidence
                ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 font-bold'
                : 'text-slate-400'
            )}
            title={`Vision AI Confidence: ${Math.round(confidence * 100)}%`}
          >
            {Math.round(confidence * 100)}%
          </span>
        )}
      </div>

      {isEditing ? (
        <input
          type={type}
          value={value ?? ''}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          className={cn(
            'w-full h-9 px-3 text-xs bg-white dark:bg-slate-900 border rounded-xl text-slate-900 dark:text-white transition-all',
            'focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600',
            isLowConfidence
              ? 'border-amber-400 bg-amber-50/30 dark:bg-amber-950/20'
              : 'border-slate-200 dark:border-slate-700',
            mono && 'font-mono'
          )}
        />
      ) : (
        <div
          className={cn(
            'min-h-[36px] px-3 py-2 text-xs rounded-xl flex items-center justify-between gap-2 border transition-colors',
            isLowConfidence
              ? 'bg-amber-50/60 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800/80 text-amber-900 dark:text-amber-200'
              : 'bg-slate-50/70 dark:bg-slate-800/40 border-transparent text-slate-900 dark:text-slate-100',
            mono && 'font-mono tabular-nums'
          )}
        >
          <span className="truncate">{value !== '' && value !== undefined && value !== null ? value : '—'}</span>
          {isLowConfidence && (
            <span title="Low extraction confidence: please verify with original bill">
              <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            </span>
          )}
        </div>
      )}
    </div>
  );
};
