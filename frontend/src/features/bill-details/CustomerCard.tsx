import React from 'react';
import { Card } from '../../components/ui/Card.js';
import { EditableField } from './EditableField.js';
import { ExtractedBill } from '../../types/bill.types.js';
import { UserCheck } from 'lucide-react';

export interface CustomerCardProps {
  bill: ExtractedBill;
  isEditing: boolean;
  onChange: (updates: Partial<ExtractedBill>) => void;
}

export const CustomerCard: React.FC<CustomerCardProps> = ({
  bill,
  isEditing,
  onChange,
}) => {
  const conf = bill.fieldConfidence || {};

  return (
    <Card className="p-5 border-t-4 border-t-teal-500 shadow-xs">
      <div className="flex items-center gap-2 pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="w-7 h-7 rounded-lg bg-teal-100 dark:bg-teal-950/80 text-teal-800 dark:text-teal-300 flex items-center justify-center">
          <UserCheck className="w-4 h-4" />
        </div>
        <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
          Customer & Vehicle Information
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Customer Name */}
        <EditableField
          label="Customer Name"
          value={bill.customerName}
          onChange={(val) => onChange({ customerName: val })}
          isEditing={isEditing}
          confidence={conf.customerName}
          placeholder="Customer name"
        />

        {/* Customer Mobile */}
        <EditableField
          label="Mobile Number"
          value={bill.mobile}
          onChange={(val) => onChange({ mobile: val })}
          isEditing={isEditing}
          confidence={conf.mobile}
          placeholder="e.g. +91 98765 43210"
          mono
        />

        {/* Vehicle Registration */}
        <EditableField
          label="Vehicle Number"
          value={bill.vehicleNumber}
          onChange={(val) => onChange({ vehicleNumber: val })}
          isEditing={isEditing}
          confidence={conf.vehicleNumber}
          placeholder="e.g. MH12 AB 1234"
          mono
        />

        {/* Vehicle Model */}
        <EditableField
          label="Vehicle Model"
          value={bill.vehicleModel}
          onChange={(val) => onChange({ vehicleModel: val })}
          isEditing={isEditing}
          confidence={conf.vehicleModel}
          placeholder="e.g. Tata Harrier XZ+"
        />

        {/* KM Reading */}
        <EditableField
          label="Odometer / KM Reading"
          value={bill.kmReading}
          onChange={(val) => onChange({ kmReading: val })}
          isEditing={isEditing}
          confidence={conf.kmReading}
          placeholder="e.g. 42,850 km"
          mono
          className="sm:col-span-2"
        />
      </div>
    </Card>
  );
};
