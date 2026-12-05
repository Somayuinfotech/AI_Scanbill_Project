import React from 'react';
import { cn, getInitials } from '../../lib/utils.js';

export interface AvatarProps {
  name: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizes = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-base',
};

export const Avatar: React.FC<AvatarProps> = ({ name, size = 'sm', className }) => (
  <div
    className={cn(
      'rounded-full bg-[#0B132B] text-white flex items-center justify-center font-bold shrink-0 shadow-xs border border-slate-700/60',
      sizes[size],
      className
    )}
    aria-hidden="true"
  >
    {getInitials(name)}
  </div>
);
