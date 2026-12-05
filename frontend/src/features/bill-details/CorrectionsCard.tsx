import React from 'react';
import { ArrowRight, Wand2 } from 'lucide-react';
import { Card } from '../../components/ui/Card.js';
import { BillCorrection } from '../../types/bill.types.js';

export interface CorrectionsCardProps {
  corrections: BillCorrection[];
}

// "items[2].particular" -> "Item 3 · particular", "vehicleModel" -> "Vehicle Model"
function formatField(field: string): string {
  const item = field.match(/^items\[(\d+)\]\.?(.*)$/);
  if (item) return `Item ${Number(item[1]) + 1}${item[2] ? ` · ${item[2]}` : ''}`;
  return field.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());
}

export const CorrectionsCard: React.FC<CorrectionsCardProps> = ({ corrections }) => {
  if (!corrections.length) return null;

  return (
    <Card className="p-5 border-t-4 border-t-amber-500 shadow-xs">
      <div className="flex items-center gap-2 pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="w-7 h-7 rounded-lg bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 flex items-center justify-center">
          <Wand2 className="w-4 h-4" />
        </div>
        <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
          AI Corrections ({corrections.length})
        </h3>
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
        These values were fixed while structuring the scanned text. Check them against the original document.
      </p>

      <ul className="divide-y divide-slate-100 dark:divide-slate-800">
        {corrections.map((c, idx) => (
          <li key={idx} className="py-2.5 first:pt-0 last:pb-0 grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-1 sm:gap-3 text-xs">
            <span className="font-semibold text-slate-500 dark:text-slate-400 truncate" title={c.field}>
              {formatField(c.field)}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono line-through decoration-rose-400 text-slate-400 break-all">{c.original}</span>
                <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
                <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400 break-all">{c.corrected}</span>
              </div>
              {c.reason && <p className="text-[11px] text-slate-400 mt-0.5">{c.reason}</p>}
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
};
