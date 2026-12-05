import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchDashboardStats, fetchRecentUploads } from './api.js';
import { StatCard } from './StatCard.js';
import { UploadsChart } from './UploadsChart.js';
import { DocumentsReadyCard } from './DocumentsReadyCard.js';
import { RecentUploads } from './RecentUploads.js';
import { Skeleton } from '../../components/ui/Skeleton.js';
import { formatCurrency } from '../../utils/formatCurrency.js';
import { useAuth } from '../../context/AuthContext.js';
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  Settings,
  AlertCircle,
  IndianRupee,
  Calendar,
  ChevronRight,
} from 'lucide-react';

export interface DashboardViewProps {
  onNavigate: (path: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const firstName = user?.name?.split(' ')[0] || '';
  const today = new Date()
    .toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
    .toUpperCase();
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: fetchDashboardStats,
  });

  const { data: recentFiles, isLoading: filesLoading } = useQuery({
    queryKey: ['recentUploads'],
    queryFn: () => fetchRecentUploads(5),
  });

  return (
    <div className="space-y-5 pb-6">
      {/* Top Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-blue-100/70 dark:border-slate-800 bg-gradient-to-r from-[#eef6ff] via-[#f6faff] to-[#fff8ed] dark:from-slate-900 dark:via-slate-900/90 dark:to-slate-850 p-6 sm:p-7 shadow-xs">


        {/* Content */}
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            {/* Date Tag */}
            <div className="flex items-center gap-1.5 text-[#2563eb] text-[11px] sm:text-xs font-bold tracking-wider uppercase mb-2">
              <Calendar className="w-3.5 h-3.5" />
              <span>{today}</span>
            </div>

            {/* Welcome Heading */}
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              Welcome back{firstName && ', '}<span className="text-[#2563eb]">{firstName}</span>
            </h1>

            {/* Subtitle */}
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5 max-w-lg leading-normal">
              Upload bills, quotations and job cards to extract structured data automatically.
            </p>

            {/* Status Pills */}
            <div className="flex flex-wrap items-center gap-2.5 mt-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/90 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 text-xs font-semibold text-slate-800 dark:text-slate-200 shadow-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>System Online</span>
              </div>

              <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/90 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 text-xs font-medium text-slate-600 dark:text-slate-300 shadow-xs">
                <span>Avg. Processing Time: {stats?.avgProcessingTimeSec ?? 0}s</span>
              </div>
            </div>
          </div>

          {/* Right Action: Navy CTA Button */}
          <div className="shrink-0 flex flex-col items-center sm:items-start lg:items-end">
            <button
              onClick={() => onNavigate('/upload')}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#0d2149] hover:bg-[#091733] text-white flex items-center justify-between gap-4 shadow-lg shadow-blue-950/20 group transition-all cursor-pointer font-semibold text-sm"
            >
              <div className="flex items-center gap-2.5">
                <UploadCloud className="w-5 h-5 text-blue-200 group-hover:scale-105 transition-transform" />
                <span>Upload New Bill</span>
              </div>
              <ChevronRight className="w-4 h-4 text-blue-300 group-hover:translate-x-0.5 transition-transform" />
            </button>
            <p className="text-[11px] text-slate-400 dark:text-slate-400 font-normal mt-2 text-center sm:text-right">
              PDF, Image, JPG, PNG • Max 10MB
            </p>
          </div>
        </div>
      </div>

      {/* 5 Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {statsLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-36 rounded-2xl" />
          ))
        ) : (
          <>
            <StatCard
              title="Total Files"
              value={stats?.totalFiles ?? 0}
              subtitle="All time uploads"
              cardColor="blue"
              icon={<FileText className="w-5 h-5" />}
            />
            <StatCard
              title="Processed"
              value={stats?.processedFiles ?? 0}
              subtitle={
                stats?.totalFiles
                  ? `${Math.round((stats.processedFiles / stats.totalFiles) * 100)}% extraction ready`
                  : 'No uploads yet'
              }
              cardColor="emerald"
              icon={<CheckCircle2 className="w-5 h-5" />}
            />
            <StatCard
              title="Processing"
              value={stats?.processingFiles ?? 0}
              subtitle="Active AI queue"
              cardColor="amber"
              icon={<Settings className="w-5 h-5" />}
            />
            <StatCard
              title="Failed"
              value={stats?.failedFiles ?? 0}
              subtitle="Requires review"
              cardColor="rose"
              icon={<AlertCircle className="w-5 h-5" />}
            />
            <StatCard
              title="Amount Extracted"
              value={formatCurrency(stats?.totalAmountThisMonth ?? 0)}
              subtitle={`This month · Avg ${stats?.confidenceAvgPercent ?? 0}% confidence`}
              cardColor="purple"
              icon={<IndianRupee className="w-5 h-5" />}
            />
          </>
        )}
      </div>

      {/* Middle Section: Chart (left ~72%) + Documents Ready (right ~28%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-8 flex flex-col">
          {statsLoading ? (
            <Skeleton className="h-80 rounded-2xl" />
          ) : (
            <UploadsChart data={stats?.dailyUploads || []} />
          )}
        </div>

        <div className="lg:col-span-4 flex flex-col">
          <DocumentsReadyCard onViewAllFiles={() => onNavigate('/files')} />
        </div>
      </div>

      {/* Recent Uploads Table */}
      {filesLoading ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : (
        <RecentUploads
          files={recentFiles || []}
          onViewFile={(id) => onNavigate(`/files/${id}`)}
          onViewAll={() => onNavigate('/files')}
        />
      )}
    </div>
  );
};
