import React, { useState } from 'react';
import { Search, Bell, Menu, X, CheckCircle, FileText, ChevronDown } from 'lucide-react';
import { ThemeToggle } from '../common/ThemeToggle.js';
import { Avatar } from '../ui/Avatar.js';
import { useAuth } from '../../context/AuthContext.js';

export interface TopbarProps {
  onNavigate: (path: string) => void;
  onOpenMobileMenu: () => void;
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  onNavigate,
  onOpenMobileMenu,
  searchQuery = '',
  onSearchChange,
}) => {
  const { user } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <header className="h-16 px-4 md:px-6 bg-white dark:bg-slate-900 border-b border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-4 sticky top-0 z-20">
      {/* Mobile Drawer Trigger & Global Search */}
      <div className="flex items-center gap-3 flex-1 max-w-lg">
        <button
          onClick={onOpenMobileMenu}
          className="md:hidden p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="relative w-full max-w-sm sm:max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Search bills, vendors, vehicle no..."
            className="w-full h-10 pl-10 pr-4 text-xs bg-[#f8fafc] dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700/70 rounded-xl text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all duration-150"
          />
        </div>
      </div>

      {/* Right Actions: Theme Toggle, Notifications Bell, User Pill */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        {/* Theme Toggle in round button */}
        <ThemeToggle />

        {/* Notifications Popover */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="w-9 h-9 rounded-full bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700/80 border border-slate-200/70 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors relative"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-900" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-4 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Notifications
                </h4>
                <button
                  onClick={() => setShowNotifications(false)}
                  className="text-slate-400 hover:text-slate-600 p-0.5"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="mt-3 space-y-3">
                <div className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                  <div className="text-xs">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                      Extraction Completed
                    </p>
                    <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">
                      ABC Logistics Pvt Ltd (INV-2026-0930) parsed with 98% confidence.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <FileText className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
                  <div className="text-xs">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                      OCR Pipeline Ready
                    </p>
                    <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">
                      Vision models loaded and standing by.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Pill */}
        <div
          onClick={() => onNavigate('/settings')}
          className="flex items-center gap-2 pl-1 cursor-pointer select-none group"
          title="Account Settings"
        >
          <Avatar name={user?.name ?? ''} />
          <span className="hidden sm:inline-block text-xs font-semibold text-slate-800 dark:text-slate-200">
            {user?.name.split(' ')[0]}
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors" />
        </div>
      </div>
    </header>
  );
};
