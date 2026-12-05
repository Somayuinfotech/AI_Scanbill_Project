import React from 'react';
import { Loader2 } from 'lucide-react';

export const FullPageLoader: React.FC<{ label?: string }> = ({ label = 'Loading…' }) => (
  <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-slate-50 dark:bg-slate-950">
    <Loader2 className="w-6 h-6 animate-spin text-teal-600" />
    <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
  </div>
);
