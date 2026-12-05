import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader.js';
import { Dropzone } from './Dropzone.js';
import { UploadQueueItem, UploadQueueItemData } from './UploadQueueItem.js';
import { uploadSingleFile, pollFileStatus } from './api.js';
import { Button } from '../../components/ui/Button.js';
import { useToast } from '../../components/ui/Toast.js';
import { Layers, CheckCircle2, Trash2 } from 'lucide-react';

export interface UploadViewProps {
  onNavigate: (path: string) => void;
}

export const UploadView: React.FC<UploadViewProps> = ({ onNavigate }) => {
  const [queue, setQueue] = useState<UploadQueueItemData[]>([]);
  const { showToast } = useToast();

  const handleFilesSelected = (files: File[]) => {
    const newItems: UploadQueueItemData[] = files.map((file) => ({
      id: `queue_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      file,
      previewUrl: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
      status: 'uploading',
      progress: 20,
    }));

    setQueue((prev) => [...newItems, ...prev]);

    // Start upload for each newly added file
    newItems.forEach((item) => {
      startUploadForItem(item);
    });
  };

  const startUploadForItem = async (item: UploadQueueItemData) => {
    try {
      // Simulate progress progression for upload
      setQueue((prev) =>
        prev.map((q) => (q.id === item.id ? { ...q, progress: 60 } : q))
      );

      const serverFile = await uploadSingleFile(item.file);

      setQueue((prev) =>
        prev.map((q) =>
          q.id === item.id
            ? {
                ...q,
                serverFileId: serverFile.id,
                status: 'processing',
                progress: 85,
              }
            : q
        )
      );

      // Start polling for extraction status
      pollStatus(item.id, serverFile.id);
    } catch (err: any) {
      setQueue((prev) =>
        prev.map((q) =>
          q.id === item.id
            ? {
                ...q,
                status: 'failed',
                errorMessage: err.message || 'Upload failed',
              }
            : q
        )
      );
      showToast('Upload error', err.message || 'Could not upload file', 'error');
    }
  };

  const pollStatus = (queueId: string, serverFileId: string, attempts = 0) => {
    // OCR + AI structuring usually finishes in ~10s; allow ~90s before giving up.
    if (attempts > 60) {
      setQueue((prev) =>
        prev.map((q) =>
          q.id === queueId ? { ...q, status: 'failed', errorMessage: 'Processing timeout' } : q
        )
      );
      return;
    }

    setTimeout(async () => {
      try {
        const file = await pollFileStatus(serverFileId);
        if (file.status === 'completed') {
          setQueue((prev) =>
            prev.map((q) =>
              q.id === queueId
                ? {
                    ...q,
                    status: 'completed',
                    progress: 100,
                    vendorName: file.extractedBill?.vendorName,
                    grandTotal: file.extractedBill?.grandTotal,
                  }
                : q
            )
          );
          showToast('Extraction Ready', `Extracted ${file.extractedBill?.vendorName || file.originalName}`, 'success');
        } else if (file.status === 'failed') {
          setQueue((prev) =>
            prev.map((q) =>
              q.id === queueId
                ? {
                    ...q,
                    status: 'failed',
                    errorMessage: file.errorMessage || 'Extraction failed',
                  }
                : q
            )
          );
        } else {
          // Still processing, continue polling
          setQueue((prev) =>
            prev.map((q) =>
              q.id === queueId ? { ...q, progress: Math.min(95, q.progress + 5) } : q
            )
          );
          pollStatus(queueId, serverFileId, attempts + 1);
        }
      } catch {
        pollStatus(queueId, serverFileId, attempts + 1);
      }
    }, 1500);
  };

  const handleRemove = (id: string) => {
    setQueue((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearCompleted = () => {
    setQueue((prev) => prev.filter((item) => item.status !== 'completed'));
  };

  const completedCount = queue.filter((i) => i.status === 'completed').length;
  const processingCount = queue.filter((i) => i.status === 'processing' || i.status === 'uploading').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Upload Bills & Estimates"
        description="Upload images or scanned PDF documents. Our Vision AI extracts vendor names, vehicle info, customer details, and individual line items automatically."
        breadcrumbs={[
          { label: 'Dashboard', onClick: () => onNavigate('/dashboard') },
          { label: 'Upload' },
        ]}
      />

      {/* Main Drag & Drop Zone */}
      <Dropzone onFilesSelected={handleFilesSelected} />

      {/* Upload Queue Section */}
      {queue.length > 0 && (
        <div className="space-y-4 pt-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Upload Queue
              </h3>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                ({queue.length} {queue.length === 1 ? 'file' : 'files'})
              </span>
            </div>

            {completedCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearCompleted}
                leftIcon={<Trash2 className="w-3.5 h-3.5" />}
              >
                Clear completed
              </Button>
            )}
          </div>

          <div className="space-y-3">
            {queue.map((item) => (
              <UploadQueueItem
                key={item.id}
                item={item}
                onRemove={handleRemove}
                onViewResult={(fileId) => onNavigate(`/files/${fileId}`)}
                onRetry={() => startUploadForItem(item)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
