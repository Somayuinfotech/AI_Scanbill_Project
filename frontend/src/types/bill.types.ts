export type FileStatus = 'pending' | 'uploading' | 'processing' | 'completed' | 'failed';

export interface BillFile {
  id: string;
  originalName: string;
  storedName: string;
  fileType: string;
  size: number;
  status: FileStatus;
  uploadedAt: string;
  processedAt?: string | null;
  processingMs?: number | null;
  errorMessage?: string | null;
  thumbnailUrl?: string;
  contentUrl?: string;
  extractedBill?: ExtractedBill | null;
}

export interface BillItem {
  id?: string;
  srNo: number;
  particular: string;
  rate: number;
  qty: number;
  amount: number;
  confidence?: number; // 0 to 1
}

export interface ConfidenceScores {
  vendorName?: number;
  vendorContact?: number;
  billNumber?: number;
  billDate?: number;
  customerName?: number;
  vehicleNumber?: number;
  vehicleModel?: number;
  kmReading?: number;
  mobile?: number;
  subTotal?: number;
  grandTotal?: number;
}

export interface BillCorrection {
  field: string;
  original: string;
  corrected: string;
  reason?: string;
}

// 'none' = no GST, 'default' = DEFAULT_GST_RATE (18%), 'custom' = user-chosen rate.
export type GstType = 'none' | 'default' | 'custom';

export interface ExtractedBill {
  id: string;
  fileId: string;
  documentType?: 'bill' | 'invoice' | 'quotation' | 'estimate' | 'job_card' | 'receipt' | 'other';
  vendorName: string;
  vendorContact: string;
  billNumber: string;
  billDate: string;
  customerName: string;
  vehicleNumber: string;
  vehicleModel: string;
  kmReading: string;
  mobile: string;
  items: BillItem[];
  subTotal: number;
  extraCharges: number;
  gstType?: GstType;
  gstRate?: number; // percentage, e.g. 18
  gstAmount?: number; // computed: subTotal * gstRate / 100
  grandTotal: number;
  amountInWords: string;
  notes: string;
  rawText: string;
  confidence: number; // overall confidence 0 to 1
  fieldConfidence?: ConfidenceScores;
  corrections?: BillCorrection[];
  createdAt?: string;
  updatedAt?: string;
}

export interface DashboardStats {
  totalFiles: number;
  processedFiles: number;
  processingFiles: number;
  failedFiles: number;
  totalAmountThisMonth: number;
  avgProcessingTimeSec: number;
  confidenceAvgPercent: number;
  dailyUploads: Array<{
    date: string;
    displayLabel?: string;
    count: number;
    amount: number;
  }>;
}

export interface FileFilterParams {
  search?: string;
  status?: FileStatus | 'all';
  startDate?: string;
  endDate?: string;
  sortBy?: 'uploadedAt' | 'grandTotal' | 'vendorName' | 'status';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}
