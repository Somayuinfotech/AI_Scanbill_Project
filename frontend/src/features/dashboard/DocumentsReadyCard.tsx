import React from 'react';
import { Card } from '../../components/ui/Card.js';
import { ArrowRight } from 'lucide-react';

export interface DocumentsReadyCardProps {
  onViewAllFiles: () => void;
}

export const DocumentsReadyCard: React.FC<DocumentsReadyCardProps> = ({ onViewAllFiles }) => {
  return (
    <Card className="p-6 rounded-2xl border border-emerald-200/60 dark:border-emerald-900/40 bg-gradient-to-br from-[#ecfdf5] via-[#f0fdf4] to-[#e6fcf1] dark:from-emerald-950/40 dark:via-emerald-950/20 dark:to-teal-950/30 relative overflow-hidden flex flex-col justify-between shadow-xs">
      {/* Decorative foliage / leaf shapes in bottom right */}
      <div className="absolute -right-4 -bottom-6 pointer-events-none opacity-85" aria-hidden="true">
        <svg width="150" height="150" viewBox="0 0 160 160" fill="none">
          <path
            d="M80 160 C80 100 120 70 160 70 C160 130 130 160 80 160 Z"
            fill="#10b981"
            fillOpacity="0.45"
          />
          <path
            d="M110 160 C110 110 140 90 165 90 C165 140 145 160 110 160 Z"
            fill="#059669"
            fillOpacity="0.55"
          />
          <path
            d="M30 160 C30 120 70 95 110 105 C100 150 70 160 30 160 Z"
            fill="#34d399"
            fillOpacity="0.35"
          />
        </svg>
      </div>

      <div className="relative z-10">
        {/* Document with checkmark icon badge */}
        <div className="w-11 h-11 rounded-xl bg-white/90 dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-xs border border-emerald-100 dark:border-emerald-800/60">
          <svg
            className="w-6 h-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <path d="M9 15l2 2 4-4" stroke="#059669" strokeWidth="2.5" />
          </svg>
        </div>

        <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white leading-snug">
          Your documents are processed and ready!
        </h3>
        <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          View all parsed data, download or export as needed.
        </p>
      </div>

      <div className="relative z-10 mt-6">
        <button
          onClick={onViewAllFiles}
          className="w-fit px-4 py-2.5 bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-md shadow-emerald-600/25 transition-all cursor-pointer"
        >
          <span>View All Files</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </Card>
  );
};
