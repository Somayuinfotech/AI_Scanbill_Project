import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchFilesList, deleteBillFile } from './api.js';
import { FilterBar } from './FilterBar.js';
import { FilesTable } from './FilesTable.js';
import { FilesGrid } from './FilesGrid.js';
import { PageHeader } from '../../components/common/PageHeader.js';
import { EmptyState } from '../../components/common/EmptyState.js';
import { ConfirmDialog } from '../../components/common/ConfirmDialog.js';
import { Button } from '../../components/ui/Button.js';
import { Skeleton } from '../../components/ui/Skeleton.js';
import { useToast } from '../../components/ui/Toast.js';
import { FileFilterParams } from '../../types/bill.types.js';
import { UploadCloud, ChevronLeft, ChevronRight, FileSpreadsheet } from 'lucide-react';

export interface FilesListViewProps {
  onNavigate: (path: string) => void;
}

export const FilesListView: React.FC<FilesListViewProps> = ({ onNavigate }) => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [fileToDelete, setFileToDelete] = useState<string | null>(null);

  const [filters, setFilters] = useState<FileFilterParams>({
    page: 1,
    limit: 10,
    status: 'all',
    sortBy: 'uploadedAt',
    sortOrder: 'desc',
    search: '',
  });

  const { data, isLoading } = useQuery({
    queryKey: ['filesList', filters],
    queryFn: () => fetchFilesList(filters),
    refetchInterval: 5000,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteBillFile,
    onSuccess: () => {
      showToast('File deleted', 'The bill record was deleted successfully', 'success');
      setFileToDelete(null);
      queryClient.invalidateQueries({ queryKey: ['filesList'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
    },
    onError: (err: any) => {
      showToast('Delete failed', err.message || 'Could not delete file', 'error');
    },
  });

  const handleFilterChange = (updates: Partial<FileFilterParams>) => {
    setFilters((prev) => ({ ...prev, ...updates }));
  };

  const handleResetFilters = () => {
    setFilters({
      page: 1,
      limit: 10,
      status: 'all',
      sortBy: 'uploadedAt',
      sortOrder: 'desc',
      search: '',
      startDate: undefined,
      endDate: undefined,
    });
  };

  const files = data?.items || [];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;
  const page = data?.page || 1;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Document Repository"
        description="Search, filter, inspect, and export all uploaded automotive bills, quotations, and repair job cards."
        breadcrumbs={[
          { label: 'Dashboard', onClick: () => onNavigate('/dashboard') },
          { label: 'Files' },
        ]}
        actions={
          <Button
            onClick={() => onNavigate('/upload')}
            size="md"
            variant="primary"
            leftIcon={<UploadCloud className="w-4 h-4" />}
          >
            Upload Bill
          </Button>
        }
      />

      {/* Filter and Control Bar */}
      <FilterBar
        filters={filters}
        onChange={handleFilterChange}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onReset={handleResetFilters}
      />

      {/* Content: Loading Skeleton, Empty State, Table or Grid */}
      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-12 rounded-xl" />
          <Skeleton className="h-16 rounded-xl" />
          <Skeleton className="h-16 rounded-xl" />
          <Skeleton className="h-16 rounded-xl" />
        </div>
      ) : files.length === 0 ? (
        <EmptyState
          icon={<FileSpreadsheet className="w-6 h-6" />}
          title="No bills found"
          description="No documents matched your current search filters or date range. Try resetting filters or upload a new bill."
          actionLabel="Upload new bill"
          onAction={() => onNavigate('/upload')}
        />
      ) : viewMode === 'table' ? (
        <FilesTable
          files={files}
          onSelectFile={(id) => onNavigate(`/files/${id}`)}
          onDeleteFile={(id) => setFileToDelete(id)}
        />
      ) : (
        <FilesGrid
          files={files}
          onSelectFile={(id) => onNavigate(`/files/${id}`)}
          onDeleteFile={(id) => setFileToDelete(id)}
        />
      )}

      {/* Pagination Controls */}
      {total > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-200/80 dark:border-slate-800 text-xs text-slate-500">
          <div>
            Showing <span className="font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200">{(page - 1) * (filters.limit || 10) + 1}</span> to{' '}
            <span className="font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200">{Math.min(page * (filters.limit || 10), total)}</span> of{' '}
            <span className="font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200">{total}</span> files
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => handleFilterChange({ page: page - 1 })}
              leftIcon={<ChevronLeft className="w-3.5 h-3.5" />}
            >
              Previous
            </Button>
            <span className="px-3 font-mono tabular-nums font-medium text-slate-700 dark:text-slate-300">
              Page {page} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => handleFilterChange({ page: page + 1 })}
              rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={Boolean(fileToDelete)}
        onClose={() => setFileToDelete(null)}
        onConfirm={() => fileToDelete && deleteMutation.mutate(fileToDelete)}
        title="Delete Bill Document"
        description="Are you sure you want to permanently delete this document and all extracted tabular records? This action cannot be undone."
        confirmLabel="Delete"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};
