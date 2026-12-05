import React, { useState } from 'react';
import {
  LayoutDashboard,
  UploadCloud,
  FileSpreadsheet,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Sparkles,
  Package,
} from 'lucide-react';
import { cn } from '../../lib/utils.js';
import { useAuth } from '../../context/AuthContext.js';
import { ConfirmDialog } from '../common/ConfirmDialog.js';

export interface SidebarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onLogout?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPath,
  onNavigate,
  isCollapsed,
  onToggleCollapse,
  onLogout,
}) => {
  const { user } = useAuth();
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleConfirmLogout = () => {
    setIsLoggingOut(true); // logging out unmounts the app shell, so this is never reset
    onLogout?.();
  };

  const navItems = [
    {
      label: 'Dashboard',
      path: '/dashboard',
      icon: LayoutDashboard,
    },
    {
      label: 'Upload Bill',
      path: '/upload',
      icon: UploadCloud,
    },
    {
      label: 'All Files',
      path: '/files',
      icon: FileSpreadsheet,
    },
    {
      label: 'Inventory',
      path: '/inventory',
      icon: Package,
    },
    {
      label: 'Settings',
      path: '/settings',
      icon: Settings,
    },
  ];

  return (
    <>
    <aside
      className={cn(
        'hidden md:flex flex-col shrink-0 bg-[#0B132B] text-white transition-all duration-300 z-30 select-none sticky top-0 h-screen self-start overflow-hidden border-r border-[#152042]',
        isCollapsed ? 'w-[78px]' : 'w-[250px]'
      )}
    >
      {/* Brand Header */}
      <div className="h-18 flex items-center justify-between px-4 pt-2">
        <div
          onClick={() => onNavigate('/dashboard')}
          className="flex items-center gap-3 cursor-pointer overflow-hidden group"
        >
          {/* Glowing scanner logo squircle */}
          <div className="w-10 h-10 rounded-xl bg-[#14234b] border border-blue-500/50 flex items-center justify-center shrink-0 shadow-lg shadow-blue-600/25 group-hover:border-cyan-400 transition-colors">
            <svg
              className="w-5 h-5 text-cyan-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 7V5a2 2 0 0 1 2-2h2" />
              <path d="M17 3h2a2 2 0 0 1 2 2v2" />
              <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
              <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
              <line x1="7" y1="12" x2="17" y2="12" strokeWidth="2.5" />
            </svg>
          </div>

          {!isCollapsed && (
            <div className="min-w-0">
              <span className="text-[17px] font-bold tracking-tight text-white block leading-tight">
                BillScan
              </span>
              <span className="text-[11px] text-slate-400 font-normal block leading-tight mt-0.5">
                AI Document Engine
              </span>
            </div>
          )}
        </div>

        <button
          onClick={onToggleCollapse}
          className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Nav List */}
      <nav className="flex-1 py-6 px-3 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            currentPath === item.path ||
            (item.path !== '/dashboard' && currentPath.startsWith(item.path));

          return (
            <button
              key={item.path}
              onClick={() => onNavigate(item.path)}
              className={cn(
                'w-full flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-sm font-medium transition-all text-left whitespace-nowrap',
                isActive
                  ? 'bg-[#2563eb] text-white font-semibold shadow-md shadow-blue-600/30'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              )}
              title={isCollapsed ? item.label : undefined}
            >
              <Icon
                className={cn(
                  'w-5 h-5 shrink-0 transition-colors',
                  isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'
                )}
              />
              {!isCollapsed && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Bottom Cosmic Wave & AI prompt text */}
      <div className="relative mt-auto p-4 select-none">
        {/* Decorative cosmic wave graphic */}
        <div className="absolute -left-12 -bottom-10 w-44 h-44 rounded-full bg-gradient-to-tr from-blue-700/40 via-indigo-600/25 to-cyan-500/10 blur-2xl pointer-events-none" />

        <svg
          className="absolute left-0 bottom-0 w-full h-32 text-blue-900/20 pointer-events-none"
          viewBox="0 0 250 120"
          fill="none"
          preserveAspectRatio="none"
        >
          <path
            d="M0,80 C60,40 120,120 250,50 L250,120 L0,120 Z"
            fill="currentColor"
          />
        </svg>

        {!isCollapsed ? (
          <div className="relative z-10 flex items-start gap-2.5 pt-4">
            <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <p className="text-[12px] text-slate-300 leading-snug font-normal">
              Turn your documents into structured data with AI
            </p>
          </div>
        ) : (
          <div className="relative z-10 flex justify-center py-2">
            <Sparkles className="w-5 h-5 text-cyan-400" />
          </div>
        )}

        {onLogout && (
          <div className="relative z-10 pt-3 mt-3 border-t border-white/10">
            {!isCollapsed && (
              <p className="truncate text-[11px] text-slate-400 mb-2" title={user?.email}>
                Signed in as <span className="font-medium text-slate-200">{user?.name}</span>
              </p>
            )}
            <button
              onClick={() => setIsLogoutConfirmOpen(true)}
              aria-label="Log out"
              title={isCollapsed ? 'Log out' : undefined}
              className="w-full flex items-center justify-center gap-2 min-h-[38px] px-3 rounded-xl text-sm font-medium text-rose-300 bg-white/5 border border-white/10 hover:bg-rose-500/15 hover:border-rose-400/40 hover:text-rose-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 transition-colors"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              {!isCollapsed && <span>Log out</span>}
            </button>
          </div>
        )}
      </div>
    </aside>

    {/* Outside the aside so the dialog isn't trapped in the sidebar's stacking context */}
    <ConfirmDialog
      isOpen={isLogoutConfirmOpen}
      onClose={() => setIsLogoutConfirmOpen(false)}
      onConfirm={handleConfirmLogout}
      title="Log out?"
      description="You will need to sign in again to access your bills and inventory."
      confirmLabel="Log out"
      isDestructive={false}
      isLoading={isLoggingOut}
    />
    </>
  );
};
