import React from 'react';
import { Card } from '../../components/ui/Card.js';
import { BillFile } from '../../types/bill.types.js';
import { ArrowRight, FileText, MoreVertical, Check, File } from 'lucide-react';

export interface RecentUploadsProps {
  files: BillFile[];
  onViewFile: (id: string) => void;
  onViewAll: () => void;
}

export const RecentUploads: React.FC<RecentUploadsProps> = ({
  files,
  onViewFile,
  onViewAll,
}) => {
  return (
    <Card className="p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0 border border-purple-100 dark:border-purple-900/40 shadow-xs">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
              Recent Uploads
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-400 mt-0.5">
              Latest 5 bills ingested into the pipeline
            </p>
          </div>
        </div>

        <button
          onClick={onViewAll}
          className="text-xs font-semibold text-[#2563eb] hover:text-blue-700 dark:text-blue-400 hover:underline flex items-center gap-1 transition-colors cursor-pointer"
        >
          <span>View all files</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {files.length === 0 ? (
        <div className="text-center py-8 text-xs text-slate-400">
          No files uploaded yet.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 uppercase tracking-wider font-semibold text-[11px]">
                <th className="pb-3 pr-4 font-medium">File Name</th>
                <th className="pb-3 px-4 font-medium">Type</th>
                <th className="pb-3 px-4 font-medium">Vendor</th>
                <th className="pb-3 px-4 font-medium">Processed At</th>
                <th className="pb-3 px-4 font-medium">Status</th>
                <th className="pb-3 pl-4 text-right font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {files.map((file) => {
                const bill = file.extractedBill;
                const isPdf =
                  file.fileType.includes('pdf') ||
                  file.originalName.toLowerCase().endsWith('.pdf');

                const formatDateTime = (isoDate: string) => {
                  try {
                    const d = new Date(isoDate);
                    const day = d.getDate();
                    const month = d.toLocaleString('en-US', { month: 'short' });
                    const year = d.getFullYear();
                    const time = d.toLocaleString('en-US', {
                      hour: 'numeric',
                      minute: '2-digit',
                      hour12: true,
                    });
                    return `${day} ${month} ${year}, ${time}`;
                  } catch {
                    return isoDate;
                  }
                };

                return (
                  <tr
                    key={file.id}
                    onClick={() => onViewFile(file.id)}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 cursor-pointer transition-colors group"
                  >
                    {/* File Name with Red PDF icon */}
                    <td className="py-3.5 pr-4">
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-500 dark:text-rose-400 flex items-center justify-center shrink-0">
                          {isPdf ? (
                            <FileText className="w-4 h-4" />
                          ) : (
                            <File className="w-4 h-4" />
                          )}
                        </div>
                        <span className="font-medium text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {file.originalName}
                        </span>
                      </div>
                    </td>

                    {/* Type pill */}
                    <td className="py-3.5 px-4">
                      <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 border border-rose-100 dark:border-rose-900/40">
                        {isPdf ? 'PDF' : 'IMG'}
                      </span>
                    </td>

                    {/* Vendor */}
                    <td className="py-3.5 px-4 font-medium text-slate-700 dark:text-slate-300">
                      {bill?.vendorName || '—'}
                    </td>

                    {/* Processed At */}
                    <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400">
                      {formatDateTime(file.processedAt || file.uploadedAt)}
                    </td>

                    {/* Status Badge */}
                    <td className="py-3.5 px-4">
                      {file.status === 'completed' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60">
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span>Processed</span>
                        </span>
                      ) : file.status === 'processing' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200/80">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                          <span>Processing</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200/80">
                          <span>Failed</span>
                        </span>
                      )}
                    </td>

                    {/* Action: 3 vertical dots */}
                    <td className="py-3.5 pl-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onViewFile(file.id);
                        }}
                        className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        title="Actions"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
};
