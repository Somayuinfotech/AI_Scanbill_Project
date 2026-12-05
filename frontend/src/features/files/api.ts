import { billsService } from '../../services/bills.service.js';
import { BillFile, FileFilterParams } from '../../types/bill.types.js';

export async function fetchFilesList(params: FileFilterParams): Promise<{
  items: BillFile[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}> {
  return billsService.getFiles(params);
}

export async function deleteBillFile(fileId: string): Promise<boolean> {
  return billsService.deleteFile(fileId);
}
