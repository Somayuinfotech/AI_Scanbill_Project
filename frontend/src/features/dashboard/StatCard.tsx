import React from 'react';
import { Card } from '../../components/ui/Card.js';
import { cn } from '../../lib/utils.js';

export interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  trendText?: string;
  trendType?: 'positive' | 'neutral' | 'negative';
  cardColor: 'blue' | 'emerald' | 'amber' | 'rose' | 'purple';
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  trendText,
  trendType = 'neutral',
  cardColor,
}) => {
  const styles = {
    blue: {
      cardBg: 'bg-[#f0f7ff] dark:bg-blue-950/20 border-blue-100/90 dark:border-blue-900/30',
      iconBg: 'bg-blue-100/90 dark:bg-blue-900/50 text-[#2563eb] dark:text-blue-400',
      barColor: 'bg-blue-500/80',
      trendColor: 'text-emerald-600 dark:text-emerald-400',
    },
    emerald: {
      cardBg: 'bg-[#ecfdf5] dark:bg-emerald-950/20 border-emerald-100/90 dark:border-emerald-900/30',
      iconBg: 'bg-emerald-100/90 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400',
      barColor: 'bg-emerald-500/80',
      trendColor: 'text-emerald-600 dark:text-emerald-400',
    },
    amber: {
      cardBg: 'bg-[#fff7ed] dark:bg-amber-950/20 border-amber-100/90 dark:border-amber-900/30',
      iconBg: 'bg-amber-100/90 dark:bg-amber-900/50 text-amber-600 dark:text-amber-400',
      barColor: 'bg-amber-500/80',
      trendColor: 'text-slate-500 dark:text-slate-400',
    },
    rose: {
      cardBg: 'bg-[#fef2f2] dark:bg-rose-950/20 border-rose-100/90 dark:border-rose-900/30',
      iconBg: 'bg-rose-100/90 dark:bg-rose-900/50 text-rose-600 dark:text-rose-400',
      barColor: 'bg-rose-500/80',
      trendColor: 'text-slate-500 dark:text-slate-400',
    },
    purple: {
      cardBg: 'bg-[#faf5ff] dark:bg-purple-950/20 border-purple-100/90 dark:border-purple-900/30',
      iconBg: 'bg-purple-100/90 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400',
      barColor: 'bg-purple-500/80',
      trendColor: 'text-emerald-600 dark:text-emerald-400',
    },
  }[cardColor];

  return (
    <Card
      className={cn(
        'p-4 sm:p-5 rounded-2xl border transition-all duration-200 hover:shadow-sm flex flex-col justify-between min-h-[145px]',
        styles.cardBg
      )}
    >
      {/* Top row: Icon on left, Title */}
      <div className="flex items-center gap-3">
        <div
          className={cn(
            'w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-xs',
            styles.iconBg
          )}
        >
          {icon}
        </div>
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 truncate">
          {title}
        </span>
      </div>

      {/* Middle row: Big Number and Mini decorative bar indicator */}
      <div className="mt-3 flex items-baseline justify-between">
        <div className="text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 dark:text-white font-sans">
          {value}
        </div>

        {/* Decorative mini 4-bar indicator */}
        <div className="flex items-end gap-1 h-5 pb-0.5 opacity-80" aria-hidden="true">
          <div className={cn('w-1 rounded-full h-2', styles.barColor)} />
          <div className={cn('w-1 rounded-full h-3.5', styles.barColor)} />
          <div className={cn('w-1 rounded-full h-5', styles.barColor)} />
          <div className={cn('w-1 rounded-full h-4', styles.barColor)} />
        </div>
      </div>

      {/* Bottom row: Subtitle & Trend */}
      <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
        <span className="truncate">{subtitle}</span>
        {trendText && (
          <span className={cn('font-medium shrink-0 ml-1.5', styles.trendColor)}>
            {trendText}
          </span>
        )}
      </div>
    </Card>
  );
};
