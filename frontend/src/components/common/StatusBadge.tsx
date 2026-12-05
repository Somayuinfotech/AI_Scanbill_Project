import React from 'react';
import { STATUS_CONFIG } from '../../utils/constants.js';
import { FileStatus } from '../../types/bill.types.js';
import { cn } from '../../lib/utils.js';

export interface StatusBadgeProps {
  status: FileStatus;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.pending;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg select-none whitespace-nowrap',
        config.color,
        className
      )}
    >
      <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', config.dotColor)} />
      {config.label}
    </span>
  );
};
