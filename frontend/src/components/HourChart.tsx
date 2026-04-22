'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { HourPattern } from '@/lib/api';

function formatHour(h: number): string {
  if (h === 0) return '12a';
  if (h < 12) return `${h}a`;
  if (h === 12) return '12p';
  return `${h - 12}p`;
}

interface Props {
  data: HourPattern[];
}

export default function HourChart({ data }: Props) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">
        Congestion Distribution by Hour of Day
      </h3>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data} margin={{ top: 5, right: 8, left: -15, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
          <XAxis
            dataKey="hour"
            tickFormatter={(h: number) => formatHour(h)}
            tick={{ fontSize: 10, fill: '#6b7280' }}
          />
          <YAxis
            unit="%"
            tick={{ fontSize: 10, fill: '#6b7280' }}
            domain={[0, 100]}
          />
          <Tooltip
            formatter={(value: number, name: string) => [`${value.toFixed(1)}%`, name]}
            labelFormatter={(label: unknown) => `Hour: ${formatHour(Number(label))}`}
            contentStyle={{ fontSize: 12 }}
          />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
          <Line type="monotone" dataKey="Low" stroke="#22c55e" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="Medium" stroke="#eab308" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="High" stroke="#ef4444" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
