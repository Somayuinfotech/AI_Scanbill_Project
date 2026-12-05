import { apiClient } from '../lib/apiClient.js';
import { PaginatedResponse } from '../types/api.types.js';
import { BillFile, DashboardStats, ExtractedBill, FileFilterParams } from '../types/bill.types.js';

export const billsService = {
  getFiles: (params: FileFilterParams = {}) => apiClient.get<PaginatedResponse<BillFile>>('/files', params),
  getRecentUploads: (limit = 5) => apiClient.get<BillFile[]>('/files/recent', { limit }),
  getFileById: (id: string) => apiClient.get<BillFile>(`/files/${id}`),
  uploadFile: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return apiClient.post<BillFile>('/files/upload', form);
  },
  reprocessFile: (id: string) => apiClient.post<BillFile>(`/files/${id}/reprocess`),
  deleteFile: (id: string) => apiClient.delete<{ deleted: boolean }>(`/files/${id}`).then((r) => r.deleted),
  updateBill: (billId: string, data: Partial<ExtractedBill>) => apiClient.put<ExtractedBill>(`/bills/${billId}`, data),
  downloadBillPdf: (billId: string) => apiClient.download(`/bills/${billId}/pdf`),
  getDashboardStats: () => apiClient.get<DashboardStats>('/dashboard/stats'),
};
