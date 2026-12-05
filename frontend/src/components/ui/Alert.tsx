import React from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { cn } from '../../lib/utils.js';

export interface AlertProps {
  variant?: 'error' | 'success' | 'info';
  title?: string;
  children?: React.ReactNode;
  className?: string;
}

const styles = {
  error: {
    box: 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/40 dark:border-rose-900/60 dark:text-rose-200',
    icon: AlertCircle,
  },
  success: {
    box: 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-900/60 dark:text-emerald-200',
    icon: CheckCircle2,
  },
  info: {
    box: 'bg-indigo-50 border-indigo-200 text-indigo-800 dark:bg-indigo-950/40 dark:border-indigo-900/60 dark:text-indigo-200',
    icon: Info,
  },
};

export const Alert: React.FC<AlertProps> = ({ variant = 'info', title, children, className }) => {
  const { box, icon: Icon } = styles[variant];
  return (
    <div role={variant === 'error' ? 'alert' : 'status'} className={cn('flex gap-2.5 p-3 rounded-xl border text-xs', box, className)}>
      <Icon className="w-4 h-4 shrink-0 mt-px" />
      <div className="min-w-0">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={cn(title && 'mt-0.5 opacity-90')}>{children}</div>}
      </div>
    </div>
  );
};
