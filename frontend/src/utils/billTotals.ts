import { ExtractedBill } from '../types/bill.types.js';

export const DEFAULT_GST_RATE = 18;
export const COMMON_GST_RATES = [5, 12, 18, 28];

const round2 = (n: number) => Math.round((Number(n) || 0) * 100) / 100;

/**
 * Applies `updates` to the bill and recomputes GST and the grand total.
 * Mirrors the backend: GST is charged on the sub total, and when GST is applied the
 * grand total is derived (sub total + extra charges + GST). With no GST, the grand
 * total follows sub total + extra charges unless it is edited directly.
 */
export function recalcTotals(bill: ExtractedBill, updates: Partial<ExtractedBill> = {}): ExtractedBill {
  const next = { ...bill, ...updates };
  const gstType = next.gstType ?? 'none';
  const subTotal = Number(next.subTotal) || 0;
  const extraCharges = Number(next.extraCharges) || 0;

  const gstRate = gstType === 'default' ? DEFAULT_GST_RATE : gstType === 'custom' ? Number(next.gstRate) || 0 : 0;
  const gstAmount = round2((subTotal * gstRate) / 100);

  const grandTotal =
    gstType === 'none' && 'grandTotal' in updates
      ? Number(updates.grandTotal) || 0
      : round2(subTotal + extraCharges + gstAmount);

  return { ...next, gstType, gstRate, gstAmount, grandTotal };
}
