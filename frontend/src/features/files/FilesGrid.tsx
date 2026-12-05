import React from 'react';
import { BillFile } from '../../types/bill.types.js';
import { Card } from '../../components/ui/Card.js';
import { StatusBadge } from '../../components/common/StatusBadge.js';
import { formatCurrency } from '../../utils/formatCurrency.js';
import { formatDate, formatFileSize } from '../../utils/formatDate.js';
import { FileText, Trash2, ArrowUpRight } from 'lucide-react';

export interface FilesGridProps {
  files: BillFile[];
  onSelectFile: (id: string) => void;
  onDeleteFile?: (id: string, e: React.MouseEvent) => void;
}

export const FilesGrid: React.FC<FilesGridProps> = ({
  files,
  onSelectFile,
  onDeleteFile,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {files.map((file) => {
        const bill = file.extractedBill;
        const isPdf = file.fileType.includes('pdf');

        return (
          <Card
            key={file.id}
            hoverable
            onClick={() => onSelectFile(file.id)}
            className="flex flex-col justify-between p-5 group"
          >
            <div>
              {/* Header: Icon, Status, Delete */}
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-slate-800 border border-teal-100 dark:border-slate-700/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0 relative">
                    <FileText className="w-5 h-5" />
                    {isPdf && (
                      <span className="absolute bottom-0 right-0 bg-rose-600 text-white text-[8px] font-bold px-1 rounded-tl-xs">
                        PDF
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate max-w-[150px] group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
                      {bill?.vendorName || file.originalName}
                    </h4>
                    <p className="text-[11px] text-slate-400 truncate max-w-[150px]">
                      Bill #{bill?.billNumber || '—'}
                    </p>
                  </div>
                </div>

                <StatusBadge status={file.status} />
              </div>

              {/* Bill Details */}
              <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 py-3 border-y border-slate-100 dark:border-slate-800/80">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Customer:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[140px]">
                    {bill?.customerName || '—'}
                  </span>
                </div>
                {bill?.vehicleNumber && (
                  <div className="flex items-center justify-between font-mono">
                    <span className="text-slate-400 font-sans">Vehicle:</span>
                    <span className="text-slate-800 dark:text-slate-200 font-semibold">
                      {bill.vehicleNumber}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Uploaded:</span>
                  <span className="font-mono tabular-nums">{formatDate(file.uploadedAt)}</span>
                </div>
              </div>
            </div>

            {/* Bottom Total & Actions */}
            <div className="flex items-center justify-between pt-4 mt-2">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                  Grand Total
                </span>
                <span className="text-lg font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                  {bill?.grandTotal ? formatCurrency(bill.grandTotal) : '—'}
                </span>
              </div>

              <div className="flex items-center gap-1">
                {onDeleteFile && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteFile(file.id, e);
                    }}
                    className="p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    title="Delete file"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <div className="p-2 rounded-xl bg-teal-50 text-teal-700 dark:bg-slate-800 dark:text-slate-300 group-hover:bg-teal-600 group-hover:text-white transition-colors shadow-2xs">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
};
