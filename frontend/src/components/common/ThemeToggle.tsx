import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme.js';
import { cn } from '../../lib/utils.js';

export const ThemeToggle: React.FC<{ className?: string }> = ({ className }) => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      type="button"
      className={cn(
        'w-9 h-9 rounded-full border transition-all flex items-center justify-center select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
        isDark
          ? 'bg-slate-800 border-slate-700 text-indigo-300 hover:bg-slate-700/80 shadow-xs'
          : 'bg-amber-50/70 border-amber-200/70 text-amber-500 hover:bg-amber-100/70 shadow-xs',
        className
      )}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
    >
      {isDark ? (
        <Moon className="w-4 h-4 text-indigo-300" />
      ) : (
        <Sun className="w-4 h-4 text-amber-500" />
      )}
    </button>
  );
};
