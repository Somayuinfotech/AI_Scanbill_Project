import React, { useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Card } from '../../components/ui/Card.js';
import { TrendingUp, ChevronDown } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency.js';

export interface UploadsChartProps {
  data: Array<{
    date: string;
    displayLabel?: string;
    count: number;
    amount: number;
  }>;
}

export const UploadsChart: React.FC<UploadsChartProps> = ({ data }) => {
  const [selectedRange, setSelectedRange] = useState('Last 30 Days');

  const chartData = data.map((d) => ({
    ...d,
    label: d.displayLabel || d.date.slice(5),
  }));

  return (
    <Card className="p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0 border border-purple-100 dark:border-purple-900/40 shadow-xs">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
              Upload & Extraction Volume
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-400 mt-0.5">
              Daily processed bill throughput over the last 30 days
            </p>
          </div>
        </div>

        {/* Legend & Filter Controls */}
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="text-slate-600 dark:text-slate-300 font-medium">
              Daily Bill Ingestion
            </span>
          </div>

          <div className="relative">
            <button
              type="button"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 shadow-xs"
            >
              <span>{selectedRange}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>
          </div>
        </div>
      </div>

      {/* Chart Area */}
      <div className="h-64 sm:h-72 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -24, bottom: 0 }}>
            <defs>
              <linearGradient id="cyanTealGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.35} />
                <stop offset="60%" stopColor="#0ea5e9" stopOpacity={0.12} />
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="4 4"
              vertical={false}
              stroke="rgba(203, 213, 225, 0.5)"
            />
            <XAxis
              dataKey="label"
              stroke="#94a3b8"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickMargin={10}
            />
            <YAxis
              stroke="#94a3b8"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              domain={[0, 'auto']}
              allowDecimals={false}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const item = payload[0].payload;
                  return (
                    <div className="bg-slate-900 text-white rounded-xl px-3 py-2 shadow-xl text-xs border border-slate-700">
                      <p className="font-semibold text-slate-300 text-[11px] mb-0.5">
                        {item.displayLabel || item.date}
                      </p>
                      <p className="font-bold text-cyan-400 font-mono">
                        {item.count} bills ingested
                      </p>
                      {item.amount > 0 && (
                        <p className="text-slate-300 text-[11px] mt-0.5">
                          Extracted: {formatCurrency(item.amount)}
                        </p>
                      )}
                    </div>
                  );
                }
                return null;
              }}
            />
            <Area
              type="monotone"
              dataKey="count"
              stroke="#06b6d4"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#cyanTealGradient)"
              dot={{ r: 3, fill: '#06b6d4', stroke: '#ffffff', strokeWidth: 1.5 }}
              activeDot={{ r: 5, fill: '#0284c7', stroke: '#ffffff', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
