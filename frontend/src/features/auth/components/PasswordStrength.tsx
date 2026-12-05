import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '../../../lib/utils.js';

const rules = [
  { label: '8+ characters', test: (v: string) => v.length >= 8 },
  { label: 'Uppercase', test: (v: string) => /[A-Z]/.test(v) },
  { label: 'Lowercase', test: (v: string) => /[a-z]/.test(v) },
  { label: 'Number', test: (v: string) => /\d/.test(v) },
];

const barColors = ['bg-rose-500', 'bg-rose-500', 'bg-amber-500', 'bg-amber-400', 'bg-emerald-500'];

export const PasswordStrength: React.FC<{ value: string }> = ({ value }) => {
  const passed = rules.filter((r) => r.test(value)).length;

  return (
    <div className="space-y-2" aria-live="polite">
      <div className="flex gap-1">
        {rules.map((_, i) => (
          <div
            key={i}
            className={cn(
              'h-1 flex-1 rounded-full transition-colors',
              i < passed ? barColors[passed] : 'bg-slate-200 dark:bg-slate-800'
            )}
          />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-3 gap-y-1">
        {rules.map((rule) => {
          const ok = rule.test(value);
          return (
            <li
              key={rule.label}
              className={cn(
                'flex items-center gap-1 text-[11px] transition-colors',
                ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
              )}
            >
              <Check className={cn('w-3 h-3', !ok && 'opacity-40')} />
              {rule.label}
            </li>
          );
        })}
      </ul>
    </div>
  );
};
