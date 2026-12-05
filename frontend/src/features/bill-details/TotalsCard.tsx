import React, { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card.js';
import { EditableField } from './EditableField.js';
import { ExtractedBill, GstType } from '../../types/bill.types.js';
import { formatCurrency } from '../../utils/formatCurrency.js';
import { recalcTotals, DEFAULT_GST_RATE, COMMON_GST_RATES } from '../../utils/billTotals.js';
import { cn } from '../../lib/utils.js';
import { Calculator, FileText } from 'lucide-react';

const GST_OPTIONS: { value: GstType; label: string }[] = [
  { value: 'none', label: 'No GST' },
  { value: 'default', label: `Default (${DEFAULT_GST_RATE}%)` },
  { value: 'custom', label: 'Custom' },
];

const formatRate = (rate: number) => `${Number((rate || 0).toFixed(2))}%`;

export interface TotalsCardProps {
  bill: ExtractedBill;
  isEditing: boolean;
  onChange: (updates: Partial<ExtractedBill>) => void;
}

export const TotalsCard: React.FC<TotalsCardProps> = ({
  bill,
  isEditing,
  onChange,
}) => {
  const conf = bill.fieldConfidence || {};

  const gstType: GstType = bill.gstType ?? 'none';
  const hasGst = gstType !== 'none';

  // Raw text for the custom rate so it can be cleared / hold "12." while typing.
  const [rateDraft, setRateDraft] = useState(String(bill.gstRate ?? 0));
  useEffect(() => {
    setRateDraft((d) => (parseFloat(d) === bill.gstRate ? d : String(bill.gstRate ?? 0)));
  }, [bill.gstRate]);

  const update = (updates: Partial<ExtractedBill>) => onChange(recalcTotals(bill, updates));

  const handleSubTotalChange = (val: string) => update({ subTotal: parseFloat(val) || 0 });
  const handleExtraChargesChange = (val: string) => update({ extraCharges: parseFloat(val) || 0 });
  const handleGrandTotalChange = (val: string) => update({ grandTotal: parseFloat(val) || 0 });

  const handleGstTypeChange = (type: GstType) => {
    // Start a custom rate from the current one (or the default) rather than 0.
    if (type === 'custom' && gstType !== 'custom') {
      const start = bill.gstRate || DEFAULT_GST_RATE;
      setRateDraft(String(start));
      update({ gstType: type, gstRate: start });
    } else {
      update({ gstType: type });
    }
  };

  const handleGstRateChange = (val: string) => {
    setRateDraft(val);
    const n = parseFloat(val);
    update({ gstRate: Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 0 });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Financial Totals */}
      <Card className="p-5 flex flex-col justify-between border-t-4 border-t-amber-500 shadow-xs">
        <div>
          <div className="flex items-center gap-2 pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="w-7 h-7 rounded-lg bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 flex items-center justify-center">
              <Calculator className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Totals & Summary
            </h3>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Sub Total:</span>
              {isEditing ? (
                <input
                  type="number"
                  step="0.01"
                  value={bill.subTotal}
                  onChange={(e) => handleSubTotalChange(e.target.value)}
                  className="w-28 h-8 px-2 text-right font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              ) : (
                <span className="font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                  {formatCurrency(bill.subTotal)}
                </span>
              )}
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Extra / Labor / Tax Charges:</span>
              {isEditing ? (
                <input
                  type="number"
                  step="0.01"
                  value={bill.extraCharges}
                  onChange={(e) => handleExtraChargesChange(e.target.value)}
                  className="w-28 h-8 px-2 text-right font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              ) : (
                <span className="font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                  {formatCurrency(bill.extraCharges)}
                </span>
              )}
            </div>

            {/* GST */}
            {isEditing ? (
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-500">GST:</span>
                  <div
                    role="radiogroup"
                    aria-label="GST type"
                    className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  >
                    {GST_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={gstType === opt.value}
                        onClick={() => handleGstTypeChange(opt.value)}
                        className={cn(
                          'px-2.5 h-7 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap',
                          gstType === opt.value
                            ? 'bg-white dark:bg-slate-900 text-amber-700 dark:text-amber-400 shadow-xs'
                            : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {gstType === 'custom' && (
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap gap-1">
                      {COMMON_GST_RATES.map((rate) => (
                        <button
                          key={rate}
                          type="button"
                          onClick={() => handleGstRateChange(String(rate))}
                          className={cn(
                            'px-2 h-6 rounded-md text-[11px] font-mono border transition-colors',
                            bill.gstRate === rate
                              ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400'
                              : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:border-slate-400'
                          )}
                        >
                          {rate}%
                        </button>
                      ))}
                    </div>
                    <div className="relative">
                      <input
                        type="number"
                        inputMode="decimal"
                        step="0.01"
                        min="0"
                        max="100"
                        aria-label="Custom GST rate"
                        value={rateDraft}
                        onFocus={(e) => e.target.select()}
                        onChange={(e) => handleGstRateChange(e.target.value)}
                        onBlur={() => setRateDraft(String(bill.gstRate ?? 0))}
                        className="w-24 h-8 pl-2 pr-6 text-right font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                      />
                      <span className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">%</span>
                    </div>
                  </div>
                )}

                {hasGst && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">GST Amount ({formatRate(bill.gstRate ?? 0)} of sub total):</span>
                    <span className="font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                      {formatCurrency(bill.gstAmount)}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">
                  {hasGst ? `GST (${formatRate(bill.gstRate ?? 0)}):` : 'GST:'}
                </span>
                <span className="font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                  {hasGst ? formatCurrency(bill.gstAmount) : <span className="text-slate-400 font-sans font-normal">Not applied</span>}
                </span>
              </div>
            )}

            <div className="pt-3 border-t border-slate-200 dark:border-slate-700/80 flex items-center justify-between">
              <div>
                <span className="text-xs uppercase font-extrabold text-slate-900 dark:text-white tracking-wider block">
                  Grand Total
                </span>
                {isEditing && hasGst && (
                  <span className="text-[10px] text-slate-400 block">Includes GST · auto-calculated</span>
                )}
                {conf.grandTotal && (
                  <span className="text-[10px] text-slate-400 font-mono">
                    Confidence: {Math.round(conf.grandTotal * 100)}%
                  </span>
                )}
              </div>

              {isEditing && !hasGst ? (
                <input
                  type="number"
                  step="0.01"
                  value={bill.grandTotal}
                  onChange={(e) => handleGrandTotalChange(e.target.value)}
                  className="w-36 h-9 px-2 text-right font-mono font-bold text-base bg-white dark:bg-slate-900 border-2 border-amber-500 rounded-lg text-slate-900 dark:text-white focus:outline-none"
                />
              ) : (
                <span className="text-xl sm:text-2xl font-extrabold font-mono tabular-nums text-amber-700 dark:text-amber-400">
                  {formatCurrency(bill.grandTotal)}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Amount in words */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
          <EditableField
            label="Amount in Words"
            value={bill.amountInWords}
            onChange={(val) => onChange({ amountInWords: val })}
            isEditing={isEditing}
            placeholder="e.g. Four Thousand Ninety Three Rupees Only"
          />
        </div>
      </Card>

      {/* Notes & Leftover Text */}
      <Card className="p-5 flex flex-col justify-between border-t-4 border-t-slate-400 shadow-xs">
        <div>
          <div className="flex items-center gap-2 pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Notes & Unstructured Text
            </h3>
          </div>

          <div className="space-y-3">
            <div className="space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                Extracted Notes & Remarks
              </span>
              {isEditing ? (
                <textarea
                  rows={4}
                  value={bill.notes}
                  onChange={(e) => onChange({ notes: e.target.value })}
                  placeholder="Notes, terms, payment instructions..."
                  className="w-full p-2.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              ) : (
                <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl text-xs text-slate-600 dark:text-slate-300 min-h-[80px]">
                  {bill.notes || 'No extra remarks or instructions noted on bill.'}
                </div>
              )}
            </div>

            {/* Overall extraction quality */}
            <div className="p-3 bg-teal-50/70 dark:bg-teal-950/30 rounded-xl border border-teal-100 dark:border-teal-900/40 flex items-center justify-between text-xs">
              <span className="font-bold text-teal-900 dark:text-teal-300">
                Extraction Model Confidence
              </span>
              <span className="font-mono tabular-nums font-extrabold text-teal-700 dark:text-teal-400">
                {Math.round((bill.confidence || 0.95) * 100)}%
              </span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};
