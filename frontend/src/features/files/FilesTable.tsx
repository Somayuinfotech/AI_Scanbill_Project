import React from 'react';
import { BillFile } from '../../types/bill.types.js';
import { StatusBadge } from '../../components/common/StatusBadge.js';
import { formatCurrency } from '../../utils/formatCurrency.js';
import { formatDate } from '../../utils/formatDate.js';
import { FileText, ChevronRight, Trash2 } from 'lucide-react';

export interface FilesTableProps {
  files: BillFile[];
  onSelectFile: (id: string) => void;
  onDeleteFile?: (id: string, e: React.MouseEvent) => void;
}

export const FilesTable: React.FC<FilesTableProps> = ({
  files,
  onSelectFile,
  onDeleteFile,
}) => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-200/80 dark:border-slate-800 text-slate-500 uppercase tracking-wider font-semibold">
              <th className="py-3.5 px-4">Document / Vendor</th>
              <th className="py-3.5 px-4">Bill No</th>
              <th className="py-3.5 px-4">Customer & Vehicle</th>
              <th className="py-3.5 px-4">Date</th>
              <th className="py-3.5 px-4 text-right">Extracted Total</th>
              <th className="py-3.5 px-4 text-center">Status</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {files.map((file) => {
              const bill = file.extractedBill;
              const isPdf = file.fileType.includes('pdf');

              return (
                <tr
                  key={file.id}
                  onClick={() => onSelectFile(file.id)}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 cursor-pointer transition-colors group"
                >
                  {/* File / Vendor */}
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-slate-800 border border-teal-100 dark:border-slate-700/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0 relative overflow-hidden">
                          <FileText className="w-4 h-4" />
                          {isPdf && (
                            <span className="absolute bottom-0 right-0 bg-rose-600 text-white text-[8px] font-bold px-0.5 rounded-tl-xs">
                              PDF
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 dark:text-white truncate max-w-[200px] sm:max-w-xs group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
                            {bill?.vendorName || file.originalName}
                          </p>
                          <p className="text-[11px] text-slate-400 truncate max-w-[200px]">
                            {file.originalName}
                          </p>
                        </div>
                    </div>
                  </td>

                  {/* Bill No */}
                  <td className="py-3 px-4 font-mono font-medium text-slate-700 dark:text-slate-300">
                    {bill?.billNumber || '—'}
                  </td>

                  {/* Customer & Vehicle */}
                  <td className="py-3 px-4">
                    <div className="min-w-0">
                      <p className="text-slate-800 dark:text-slate-200 font-medium truncate max-w-[160px]">
                        {bill?.customerName || '—'}
                      </p>
                      {(bill?.vehicleNumber || bill?.vehicleModel) && (
                        <p className="text-[11px] text-slate-400 font-mono truncate max-w-[160px]">
                          {bill.vehicleNumber} {bill.vehicleModel ? `· ${bill.vehicleModel}` : ''}
                        </p>
                      )}
                    </div>
                  </td>

                  {/* Date */}
                  <td className="py-3 px-4 text-slate-500 dark:text-slate-400 font-mono tabular-nums whitespace-nowrap">
                    {formatDate(bill?.billDate || file.uploadedAt)}
                  </td>

                  {/* Extracted Total */}
                  <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                    {bill?.grandTotal ? formatCurrency(bill.grandTotal) : '—'}
                  </td>

                  {/* Status */}
                  <td className="py-3 px-4 text-center">
                    <StatusBadge status={file.status} />
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      {onDeleteFile && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteFile(file.id, e);
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="Delete file"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <span className="p-1.5 rounded-lg text-slate-400 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                        <ChevronRight className="w-4 h-4" />
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
