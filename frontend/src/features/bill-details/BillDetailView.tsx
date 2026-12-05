import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchFileDetail, updateBillData, reprocessFile, deleteBill, downloadBillPdf } from './api.js';
import { FileViewer } from './FileViewer.js';
import { BillHeaderCard } from './BillHeaderCard.js';
import { CustomerCard } from './CustomerCard.js';
import { ItemsTable } from './ItemsTable.js';
import { TotalsCard } from './TotalsCard.js';
import { CorrectionsCard } from './CorrectionsCard.js';
import { PageHeader } from '../../components/common/PageHeader.js';
import { StatusBadge } from '../../components/common/StatusBadge.js';
import { ConfirmDialog } from '../../components/common/ConfirmDialog.js';
import { Button } from '../../components/ui/Button.js';
import { Skeleton } from '../../components/ui/Skeleton.js';
import { useToast } from '../../components/ui/Toast.js';
import { ExtractedBill, BillItem } from '../../types/bill.types.js';
import { recalcTotals } from '../../utils/billTotals.js';
import {
  Edit3,
  Check,
  RotateCw,
  Trash2,
  Printer,
} from 'lucide-react';

export interface BillDetailViewProps {
  fileId: string;
  onNavigate: (path: string) => void;
}

export const BillDetailView: React.FC<BillDetailViewProps> = ({ fileId, onNavigate }) => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [isEditing, setIsEditing] = useState(false);
  const [editedBill, setEditedBill] = useState<ExtractedBill | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const { data: file, isLoading, isError } = useQuery({
    queryKey: ['fileDetail', fileId],
    queryFn: () => fetchFileDetail(fileId),
    refetchInterval: (query) => {
      // Auto-poll if still processing
      const data = query.state.data;
      return data?.status === 'processing' || data?.status === 'uploading' || data?.status === 'pending'
        ? 2000
        : false;
    },
  });

  // Keep local editedBill in sync when file data loads
  useEffect(() => {
    if (file?.extractedBill) {
      setEditedBill(JSON.parse(JSON.stringify(file.extractedBill)));
    }
  }, [file]);

  // Mutation: Save corrections
  const saveMutation = useMutation({
    mutationFn: (billData: ExtractedBill) => updateBillData(billData.id, billData),
    onSuccess: (updated) => {
      showToast('Changes saved', 'Bill extracted data updated successfully', 'success');
      setIsEditing(false);
      queryClient.setQueryData(['fileDetail', fileId], (old: any) => ({
        ...old,
        extractedBill: updated,
      }));
      queryClient.invalidateQueries({ queryKey: ['filesList'] });
    },
    onError: (err: any) => {
      showToast('Save failed', err.message || 'Could not save changes', 'error');
    },
  });

  // Mutation: Reprocess with Vision AI
  const reprocessMutation = useMutation({
    mutationFn: () => reprocessFile(fileId),
    onSuccess: () => {
      showToast('Reprocessing Started', 'Document queued for fresh Vision AI OCR extraction', 'info');
      queryClient.invalidateQueries({ queryKey: ['fileDetail', fileId] });
      queryClient.invalidateQueries({ queryKey: ['filesList'] });
    },
    onError: (err: any) => {
      showToast('Reprocess failed', err.message || 'Could not restart extraction', 'error');
    },
  });

  // Mutation: Delete document
  const deleteMutation = useMutation({
    mutationFn: () => deleteBill(fileId),
    onSuccess: () => {
      showToast('Deleted', 'Document removed successfully', 'success');
      onNavigate('/files');
    },
    onError: (err: any) => {
      showToast('Delete failed', err.message || 'Could not delete file', 'error');
    },
  });

  // Mutation: Download the printable PDF
  const printMutation = useMutation({
    mutationFn: () => downloadBillPdf(file!.extractedBill!.id, `bill-${fileId}.pdf`),
    onError: (err: any) => {
      showToast('Print failed', err.message || 'Could not generate the bill PDF', 'error');
    },
  });

  const handleUpdateBillField = (updates: Partial<ExtractedBill>) => {
    if (!editedBill) return;
    setEditedBill({ ...editedBill, ...updates });
  };

  const handleUpdateItems = (items: BillItem[]) => {
    if (!editedBill) return;
    const subTotal = items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    setEditedBill(recalcTotals(editedBill, { items, subTotal: Number(subTotal.toFixed(2)) }));
  };

  const handleSave = () => {
    if (editedBill) {
      saveMutation.mutate(editedBill);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-14 rounded-xl" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-[600px] rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-48 rounded-2xl" />
            <Skeleton className="h-48 rounded-2xl" />
            <Skeleton className="h-56 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !file) {
    return (
      <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Document Not Found</h3>
        <p className="text-xs text-slate-500 mt-1">The requested bill document does not exist or was deleted.</p>
        <Button className="mt-4" onClick={() => onNavigate('/files')}>Return to files</Button>
      </div>
    );
  }

  const currentBill = isEditing ? editedBill : file.extractedBill;

  return (
    <div className="space-y-6">
      {/* Top Header & Breadcrumbs & Action Toolbar */}
      <PageHeader
        title={file.extractedBill?.vendorName || file.originalName}
        description={`Bill #${file.extractedBill?.billNumber || '—'} · Extracted via Vision AI OCR`}
        breadcrumbs={[
          { label: 'Dashboard', onClick: () => onNavigate('/dashboard') },
          { label: 'Files', onClick: () => onNavigate('/files') },
          { label: file.extractedBill?.billNumber ? `Bill #${file.extractedBill.billNumber}` : file.originalName },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={file.status} />

            {/* Edit / Save Toggle */}
            {isEditing ? (
              <Button
                variant="primary"
                size="sm"
                onClick={handleSave}
                isLoading={saveMutation.isPending}
                leftIcon={<Check className="w-4 h-4" />}
              >
                Save Changes
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(true)}
                leftIcon={<Edit3 className="w-4 h-4" />}
              >
                Edit
              </Button>
            )}

            {/* Re-process Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => reprocessMutation.mutate()}
              isLoading={reprocessMutation.isPending}
              leftIcon={<RotateCw className="w-4 h-4" />}
              title="Rerun Vision AI extraction"
            >
              Re-process
            </Button>

            {/* Print Bill: downloads the PDF generated by the backend from the saved data */}
            {file.extractedBill && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => printMutation.mutate()}
                isLoading={printMutation.isPending}
                disabled={isEditing}
                leftIcon={<Printer className="w-4 h-4" />}
                title={isEditing ? 'Save your changes before printing' : 'Download this bill as a PDF'}
              >
                Print Bill
              </Button>
            )}

            {/* Delete button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowDeleteConfirm(true)}
              className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        }
      />

      {/* Main Split Layout: LEFT = File Viewer, RIGHT = Extracted Data Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Original Document Viewer */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <FileViewer
            fileId={file.id}
            fileName={file.originalName}
            fileType={file.fileType}
            contentUrl={file.contentUrl}
          />
        </div>

        {/* RIGHT COLUMN: Extracted Data Cards */}
        <div className="lg:col-span-7 space-y-6">
          {currentBill ? (
            <>
              {/* Card 1: Vendor & Bill Header */}
              <BillHeaderCard
                bill={currentBill}
                isEditing={isEditing}
                onChange={handleUpdateBillField}
              />

              {/* Card 2: Customer & Vehicle Information */}
              <CustomerCard
                bill={currentBill}
                isEditing={isEditing}
                onChange={handleUpdateBillField}
              />

              {/* Card 3: Line Items Table with tabular figures */}
              <ItemsTable
                items={currentBill.items || []}
                isEditing={isEditing}
                onItemsChange={handleUpdateItems}
              />

              {/* Card 4: Totals & Leftover Notes */}
              <TotalsCard
                bill={currentBill}
                isEditing={isEditing}
                onChange={handleUpdateBillField}
              />

              {/* Card 5: What the AI fixed in the OCR text */}
              {!isEditing && <CorrectionsCard corrections={file.extractedBill?.corrections || []} />}
            </>
          ) : (
            <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
              <p className="text-xs text-slate-400">
                {file.status === 'failed'
                  ? file.errorMessage || 'Extraction failed. Try re-processing this document.'
                  : file.status === 'completed'
                    ? 'No extracted data available for this document.'
                    : 'Fields are being extracted from this document. Please wait...'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={() => deleteMutation.mutate()}
        title="Delete Bill Document"
        description="Are you sure you want to delete this document? The original file and all extracted records will be permanently removed."
        confirmLabel="Delete Permanently"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};
