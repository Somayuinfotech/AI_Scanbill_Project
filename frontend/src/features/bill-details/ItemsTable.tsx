import React, { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { BillItem } from '../../types/bill.types.js';
import { formatCurrency } from '../../utils/formatCurrency.js';
import { Plus, Trash2, AlertCircle, ShoppingCart } from 'lucide-react';
import { cn } from '../../lib/utils.js';
import { ConfirmDialog } from '../../components/common/ConfirmDialog.js';

export interface ItemsTableProps {
  items: BillItem[];
  isEditing: boolean;
  onItemsChange: (items: BillItem[]) => void;
}

// Number input that keeps the raw text while typing, so the field can be cleared,
// set to 0, or hold partial values like "12." without snapping back.
const NumericCellInput: React.FC<{
  value: number;
  onCommit: (value: number) => void;
  step: string;
  className: string;
}> = ({ value, onCommit, step, className }) => {
  const [draft, setDraft] = useState(String(value ?? 0));

  // Sync when the value changes from outside (e.g. row removed / data reloaded).
  useEffect(() => {
    setDraft((d) => (parseFloat(d) === value ? d : String(value ?? 0)));
  }, [value]);

  return (
    <input
      type="number"
      inputMode="decimal"
      step={step}
      min="0"
      value={draft}
      onFocus={(e) => e.target.select()}
      onChange={(e) => {
        setDraft(e.target.value);
        const n = parseFloat(e.target.value);
        onCommit(Number.isFinite(n) && n >= 0 ? n : 0);
      }}
      onBlur={() => {
        if (draft.trim() === '' || !Number.isFinite(parseFloat(draft))) setDraft('0');
      }}
      className={className}
    />
  );
};

export const ItemsTable: React.FC<ItemsTableProps> = ({
  items,
  isEditing,
  onItemsChange,
}) => {
  const [pendingDeleteIndex, setPendingDeleteIndex] = useState<number | null>(null);
  const pendingDeleteItem = pendingDeleteIndex === null ? null : items[pendingDeleteIndex];

  const handleItemUpdate = (index: number, updates: Partial<BillItem>) => {
    const next = [...items];
    const current = next[index];
    const updated = { ...current, ...updates };

    // Auto-calculate row amount if rate or qty changed
    if ('rate' in updates || 'qty' in updates) {
      updated.amount = Number((updated.rate * updated.qty).toFixed(2));
    }

    next[index] = updated;
    onItemsChange(next);
  };

  const handleAddItem = () => {
    const newItem: BillItem = {
      srNo: items.length + 1,
      particular: '',
      rate: 0,
      qty: 1,
      amount: 0,
      confidence: 1.0,
    };
    onItemsChange([...items, newItem]);
  };

  const handleRemoveItem = (index: number) => {
    const next = items.filter((_, idx) => idx !== index).map((item, idx) => ({
      ...item,
      srNo: idx + 1,
    }));
    onItemsChange(next);
  };

  return (
    <Card className="p-5 border-t-4 border-t-violet-500 shadow-xs">
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-violet-100 dark:bg-violet-950/80 text-violet-700 dark:text-violet-300 flex items-center justify-center">
            <ShoppingCart className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Line Items & Spare Parts ({items.length})
          </h3>
        </div>

        {isEditing && (
          <Button
            size="sm"
            variant="outline"
            onClick={handleAddItem}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
          >
            Add Item
          </Button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-200/80 dark:border-slate-800 text-slate-500 uppercase tracking-wider font-semibold">
              <th className="py-2.5 px-3 w-12 text-center">Sr</th>
              <th className="py-2.5 px-3">Particulars / Description</th>
              <th className="py-2.5 px-3 w-28 text-right">Rate</th>
              <th className="py-2.5 px-3 w-20 text-center">Qty</th>
              <th className="py-2.5 px-3 w-32 text-right">Amount</th>
              {isEditing && <th className="py-2.5 px-3 w-10 text-center"></th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {items.map((item, idx) => {
              const isLowConfidence = item.confidence !== undefined && item.confidence < 0.88;

              return (
                <tr
                  key={item.id || idx}
                  className={cn(
                    'transition-colors',
                    isLowConfidence && !isEditing
                      ? 'bg-amber-50/40 dark:bg-amber-950/20'
                      : 'hover:bg-slate-50/50 dark:hover:bg-slate-800/30'
                  )}
                >
                  {/* Sr No */}
                  <td className="py-2.5 px-3 text-center font-mono text-slate-500 font-medium">
                    {item.srNo}
                  </td>

                  {/* Particular */}
                  <td className="py-2.5 px-3">
                    {isEditing ? (
                      <input
                        type="text"
                        value={item.particular}
                        onChange={(e) => handleItemUpdate(idx, { particular: e.target.value })}
                        placeholder="Item description..."
                        className="w-full h-8 px-2.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {item.particular || '—'}
                        </span>
                        {isLowConfidence && (
                          <span
                            className="inline-flex items-center gap-1 text-[10px] text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/80 px-1.5 py-0.5 rounded"
                            title={`Confidence: ${Math.round((item.confidence || 0) * 100)}%`}
                          >
                            <AlertCircle className="w-3 h-3" />
                            <span>Verify</span>
                          </span>
                        )}
                      </div>
                    )}
                  </td>

                  {/* Rate */}
                  <td className="py-2.5 px-3 text-right">
                    {isEditing ? (
                      <NumericCellInput
                        step="0.01"
                        value={item.rate}
                        onCommit={(rate) => handleItemUpdate(idx, { rate })}
                        className="w-24 h-8 px-2 text-xs text-right font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    ) : (
                      <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        {formatCurrency(item.rate)}
                      </span>
                    )}
                  </td>

                  {/* Qty */}
                  <td className="py-2.5 px-3 text-center">
                    {isEditing ? (
                      <NumericCellInput
                        step="1"
                        value={item.qty}
                        onCommit={(qty) => handleItemUpdate(idx, { qty })}
                        className="w-16 h-8 px-2 text-xs text-center font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    ) : (
                      <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        {item.qty}
                      </span>
                    )}
                  </td>

                  {/* Amount */}
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                    {formatCurrency(item.amount)}
                  </td>

                  {/* Delete action in edit mode */}
                  {isEditing && (
                    <td className="py-2.5 px-3 text-center">
                      <button
                        onClick={() => setPendingDeleteIndex(idx)}
                        className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded transition-colors"
                        title="Delete item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        isOpen={pendingDeleteIndex !== null}
        onClose={() => setPendingDeleteIndex(null)}
        onConfirm={() => {
          if (pendingDeleteIndex !== null) handleRemoveItem(pendingDeleteIndex);
          setPendingDeleteIndex(null);
        }}
        title="Delete this item?"
        description={`${pendingDeleteItem?.particular.trim() ? `"${pendingDeleteItem.particular.trim()}"` : 'This item'} will be removed from the bill when you save your changes.`}
        confirmLabel="Delete"
      />
    </Card>
  );
};
