export const APP_NAME = 'BillScan';
export const APP_TAGLINE = 'AI Bill & Quotation Extraction Platform';

export const ACCEPTED_FILE_TYPES = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'application/pdf': ['.pdf'],
};

export const MAX_FILE_SIZE_MB = 15;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

export const STATUS_CONFIG = {
  pending: {
    label: 'Pending',
    color: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    dotColor: 'bg-slate-400',
  },
  uploading: {
    label: 'Uploading',
    color: 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300',
    dotColor: 'bg-blue-500 animate-pulse',
  },
  processing: {
    label: 'Processing',
    color: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
    dotColor: 'bg-amber-500 animate-pulse',
  },
  completed: {
    label: 'Completed',
    color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
    dotColor: 'bg-emerald-500',
  },
  failed: {
    label: 'Failed',
    color: 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300',
    dotColor: 'bg-rose-500',
  },
} as const;
