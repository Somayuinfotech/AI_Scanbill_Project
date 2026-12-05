import React from 'react';
import { Card } from '../../components/ui/Card.js';
import { EditableField } from './EditableField.js';
import { ExtractedBill } from '../../types/bill.types.js';
import { Building2, FileText } from 'lucide-react';

export interface BillHeaderCardProps {
  bill: ExtractedBill;
  isEditing: boolean;
  onChange: (updates: Partial<ExtractedBill>) => void;
}

export const BillHeaderCard: React.FC<BillHeaderCardProps> = ({
  bill,
  isEditing,
  onChange,
}) => {
  const conf = bill.fieldConfidence || {};

  return (
    <Card className="p-5 border-t-4 border-t-blue-500 shadow-xs">
      <div className="flex items-center gap-2 pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 flex items-center justify-center">
          <Building2 className="w-4 h-4" />
        </div>
        <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
          Vendor & Invoice Details
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Vendor / Business Name */}
        <EditableField
          label="Vendor / Business Name"
          value={bill.vendorName}
          onChange={(val) => onChange({ vendorName: val })}
          isEditing={isEditing}
          confidence={conf.vendorName}
          placeholder="Vendor or workshop name"
          className="sm:col-span-2"
        />

        {/* Contact Numbers / Proprietor */}
        <EditableField
          label="Contact & Address"
          value={bill.vendorContact}
          onChange={(val) => onChange({ vendorContact: val })}
          isEditing={isEditing}
          confidence={conf.vendorContact}
          placeholder="e.g. +91 98765 43210"
        />

        {/* Bill Number */}
        <EditableField
          label="Bill / Invoice Number"
          value={bill.billNumber}
          onChange={(val) => onChange({ billNumber: val })}
          isEditing={isEditing}
          confidence={conf.billNumber}
          placeholder="e.g. 1761"
          mono
        />

        {/* Bill Date */}
        <EditableField
          label="Invoice Date"
          value={bill.billDate}
          onChange={(val) => onChange({ billDate: val })}
          isEditing={isEditing}
          confidence={conf.billDate}
          placeholder="YYYY-MM-DD"
          type="text"
          mono
        />
      </div>
    </Card>
  );
};
