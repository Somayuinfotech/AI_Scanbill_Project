import React from 'react';
import { ScanLine, Sparkles, ShieldCheck, FileSpreadsheet } from 'lucide-react';
import { ThemeToggle } from '../../../components/common/ThemeToggle.js';
import { APP_NAME } from '../../../utils/constants.js';

export interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

const highlights = [
  { icon: Sparkles, title: 'AI extraction', text: 'Vendor, line items and totals pulled from any bill in seconds.' },
  { icon: FileSpreadsheet, title: 'Structured data', text: 'Review, correct and export clean tabular records.' },
  { icon: ShieldCheck, title: 'Secure by default', text: 'Encrypted credentials and token-based sessions.' },
];

export const AuthLayout: React.FC<AuthLayoutProps> = ({ title, subtitle, footer, children }) => (
  <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950">
    {/* Brand panel */}
    <aside className="hidden lg:flex w-[44%] max-w-xl flex-col justify-between bg-[#0B132B] text-white p-10 relative overflow-hidden">
      <div className="absolute -left-24 -bottom-24 w-96 h-96 rounded-full bg-gradient-to-tr from-blue-700/40 via-indigo-600/25 to-cyan-500/10 blur-3xl pointer-events-none" />

      <div className="relative flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#14234b] border border-blue-500/50 flex items-center justify-center shadow-lg shadow-blue-600/25">
          <ScanLine className="w-5 h-5 text-cyan-400" />
        </div>
        <div>
          <span className="text-lg font-bold tracking-tight block leading-tight">{APP_NAME}</span>
          <span className="text-[11px] text-slate-400 block leading-tight mt-0.5">AI Document Engine</span>
        </div>
      </div>

      <div className="relative space-y-8">
        <h2 className="text-3xl font-bold leading-tight tracking-tight">
          Turn bills and quotations into structured data.
        </h2>
        <ul className="space-y-5">
          {highlights.map(({ icon: Icon, title: itemTitle, text }) => (
            <li key={itemTitle} className="flex gap-3.5">
              <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4 text-cyan-400" />
              </div>
              <div>
                <p className="text-sm font-semibold">{itemTitle}</p>
                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <p className="relative text-xs text-slate-500">© {new Date().getFullYear()} {APP_NAME}</p>
    </aside>

    {/* Form panel */}
    <main className="flex-1 flex flex-col">
      <div className="flex items-center justify-between p-4 sm:p-6">
        <div className="flex items-center gap-2 lg:invisible">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-600 to-cyan-600 text-white flex items-center justify-center">
            <ScanLine className="w-4 h-4" />
          </div>
          <span className="font-bold text-slate-900 dark:text-white">{APP_NAME}</span>
        </div>
        <ThemeToggle />
      </div>

      <div className="flex-1 flex items-center justify-center px-4 pb-10">
        <div className="w-full max-w-sm">
          <div className="mb-7">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{title}</h1>
            {subtitle && <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">{subtitle}</p>}
          </div>
          {children}
          {footer && <div className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">{footer}</div>}
        </div>
      </div>
    </main>
  </div>
);
