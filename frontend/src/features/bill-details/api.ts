import { billsService } from '../../services/bills.service.js';
import { BillFile, ExtractedBill } from '../../types/bill.types.js';

export async function fetchFileDetail(id: string): Promise<BillFile> {
  return billsService.getFileById(id);
}

export async function updateBillData(billId: string, data: Partial<ExtractedBill>): Promise<ExtractedBill> {
  return billsService.updateBill(billId, data);
}

export async function downloadBillPdf(billId: string, fallbackName: string): Promise<void> {
  const { blob, fileName } = await billsService.downloadBillPdf(billId);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName || fallbackName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export async function reprocessFile(fileId: string): Promise<BillFile> {
  return billsService.reprocessFile(fileId);
}

export async function deleteBill(fileId: string): Promise<boolean> {
  return billsService.deleteFile(fileId);
}
