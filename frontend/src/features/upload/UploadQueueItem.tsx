import React from 'react';
import { Card } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { StatusBadge } from '../../components/common/StatusBadge.js';
import { FileStatus } from '../../types/bill.types.js';
import { formatFileSize } from '../../utils/formatDate.js';
import { FileText, X, ArrowRight, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { cn } from '../../lib/utils.js';

export interface UploadQueueItemData {
  id: string; // temporary upload id or server file id
  file: File;
  previewUrl?: string;
  status: FileStatus;
  progress: number;
  serverFileId?: string;
  errorMessage?: string;
  vendorName?: string;
  grandTotal?: number;
}

export interface UploadQueueItemProps {
  item: UploadQueueItemData;
  onRemove: (id: string) => void;
  onViewResult?: (fileId: string) => void;
  onRetry?: (id: string) => void;
}

export const UploadQueueItem: React.FC<UploadQueueItemProps> = ({
  item,
  onRemove,
  onViewResult,
  onRetry,
}) => {
  const isImage = item.file.type.startsWith('image/');
  const isPdf = item.file.type.includes('pdf');

  return (
    <Card className="p-4 transition-all duration-200">
      <div className="flex items-start gap-4">
        {/* Thumbnail / Icon preview */}
        <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 flex items-center justify-center shrink-0 overflow-hidden relative">
          {isImage && item.previewUrl ? (
            <img
              src={item.previewUrl}
              alt={item.file.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <FileText className="w-6 h-6 text-slate-500" />
          )}
          {isPdf && (
            <span className="absolute bottom-0 right-0 bg-rose-600 text-white text-[9px] font-bold px-1 rounded-tl-sm">
              PDF
            </span>
          )}
        </div>

        {/* File info and status */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white truncate max-w-[240px] sm:max-w-md">
                {item.file.name}
              </p>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                <span className="font-mono tabular-nums">{formatFileSize(item.file.size)}</span>
                <span aria-hidden="true">·</span>
                <StatusBadge status={item.status} />
              </div>
            </div>

            {/* Remove or Cancel button */}
            {item.status !== 'uploading' && item.status !== 'processing' && (
              <button
                onClick={() => onRemove(item.id)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-md"
                title="Remove from queue"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Progress Bar during Upload or Processing */}
          {(item.status === 'uploading' || item.status === 'processing') && (
            <div className="mt-3 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>
                  {item.status === 'uploading' ? 'Uploading to secure storage...' : 'Vision AI extracting structured fields...'}
                </span>
                <span className="font-mono tabular-nums">{Math.round(item.progress)}%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={cn(
                    'h-full rounded-full transition-all duration-300',
                    item.status === 'processing' ? 'bg-amber-500 animate-pulse' : 'bg-teal-600'
                  )}
                  style={{ width: `${item.progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Completed State */}
          {item.status === 'completed' && item.serverFileId && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
              <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Extraction complete</span>
                {item.vendorName && <span className="text-slate-500 dark:text-slate-400 font-normal">({item.vendorName})</span>}
              </div>

              {onViewResult && (
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => onViewResult(item.serverFileId!)}
                  rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                >
                  View Result
                </Button>
              )}
            </div>
          )}

          {/* Failed State */}
          {item.status === 'failed' && (
            <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
              <div className="flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{item.errorMessage || 'Failed to extract bill data.'}</span>
              </div>

              {onRetry && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onRetry(item.id)}
                  leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
                >
                  Retry
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};
