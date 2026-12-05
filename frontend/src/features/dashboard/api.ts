import { billsService } from '../../services/bills.service.js';
import { DashboardStats, BillFile } from '../../types/bill.types.js';

export async function fetchDashboardStats(): Promise<DashboardStats> {
  return billsService.getDashboardStats();
}

export async function fetchRecentUploads(limit = 5): Promise<BillFile[]> {
  return billsService.getRecentUploads(limit);
}
