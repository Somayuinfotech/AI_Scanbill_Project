import { billsService } from '../../services/bills.service.js';
import { BillFile } from '../../types/bill.types.js';

export async function uploadSingleFile(file: File): Promise<BillFile> {
  return billsService.uploadFile(file);
}

export async function pollFileStatus(fileId: string): Promise<BillFile> {
  return billsService.getFileById(fileId);
}
