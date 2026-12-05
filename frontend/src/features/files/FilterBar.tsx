import React from 'react';
import { Search, LayoutGrid, List, SlidersHorizontal, Calendar, X } from 'lucide-react';
import { FileFilterParams, FileStatus } from '../../types/bill.types.js';
import { Button } from '../../components/ui/Button.js';
import { cn } from '../../lib/utils.js';

export interface FilterBarProps {
  filters: FileFilterParams;
  onChange: (updates: Partial<FileFilterParams>) => void;
  viewMode: 'table' | 'grid';
  onViewModeChange: (mode: 'table' | 'grid') => void;
  onReset: () => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  onChange,
  viewMode,
  onViewModeChange,
  onReset,
}) => {
  const statuses: Array<{ label: string; value: FileStatus | 'all' }> = [
    { label: 'All', value: 'all' },
    { label: 'Completed', value: 'completed' },
    { label: 'Processing', value: 'processing' },
    { label: 'Failed', value: 'failed' },
  ];

  const hasActiveFilters = Boolean(
    (filters.status && filters.status !== 'all') ||
      filters.search ||
      filters.startDate ||
      filters.endDate ||
      (filters.sortBy && filters.sortBy !== 'uploadedAt')
  );

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs space-y-3">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filters.search || ''}
            onChange={(e) => onChange({ search: e.target.value, page: 1 })}
            placeholder="Search by vendor, bill no, vehicle, customer..."
            className="w-full h-10 pl-9 pr-3 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>

        {/* View Mode & Sorters */}
        <div className="flex items-center gap-2 self-end md:self-auto">
          {/* Sort Selector */}
          <select
            value={`${filters.sortBy || 'uploadedAt'}_${filters.sortOrder || 'desc'}`}
            onChange={(e) => {
              const [sortBy, sortOrder] = e.target.value.split('_') as [any, any];
              onChange({ sortBy, sortOrder, page: 1 });
            }}
            className="h-10 px-3 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 rounded-xl text-slate-700 dark:text-slate-300 focus:outline-none"
          >
            <option value="uploadedAt_desc">Newest First</option>
            <option value="uploadedAt_asc">Oldest First</option>
            <option value="grandTotal_desc">Highest Amount</option>
            <option value="grandTotal_asc">Lowest Amount</option>
            <option value="vendorName_asc">Vendor Name (A-Z)</option>
          </select>

          {/* Table / Grid Toggle */}
          <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700/60">
            <button
              onClick={() => onViewModeChange('table')}
              className={cn(
                'p-1.5 rounded-lg transition-colors',
                viewMode === 'table'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
              )}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => onViewModeChange('grid')}
              className={cn(
                'p-1.5 rounded-lg transition-colors',
                viewMode === 'grid'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
              )}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Status Segmented Tabs & Date Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-xs">
        {/* Status segmented buttons */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/60 rounded-xl">
          {statuses.map((s) => {
            const isActive = (filters.status || 'all') === s.value;
            return (
              <button
                key={s.value}
                onClick={() => onChange({ status: s.value, page: 1 })}
                className={cn(
                  'px-3 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap',
                  isActive
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-semibold'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                )}
              >
                {s.label}
              </button>
            );
          })}
        </div>

        {/* Date Filter Inputs */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-slate-400">
            <Calendar className="w-3.5 h-3.5" />
            <span>Dates:</span>
          </div>
          <input
            type="date"
            value={filters.startDate || ''}
            onChange={(e) => onChange({ startDate: e.target.value, page: 1 })}
            className="h-8 px-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300 text-[11px]"
          />
          <span className="text-slate-400">to</span>
          <input
            type="date"
            value={filters.endDate || ''}
            onChange={(e) => onChange({ endDate: e.target.value, page: 1 })}
            className="h-8 px-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300 text-[11px]"
          />

          {hasActiveFilters && (
            <button
              onClick={onReset}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors ml-1"
            >
              <X className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
