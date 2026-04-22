'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { DayPattern } from '@/lib/api';

const DAY_ABBREV: Record<string, string> = {
  Monday: 'Mon', Tuesday: 'Tue', Wednesday: 'Wed', Thursday: 'Thu',
  Friday: 'Fri', Saturday: 'Sat', Sunday: 'Sun',
};

interface Props {
  data: DayPattern[];
}

export default function DayChart({ data }: Props) {
  const formatted = data.map((d) => ({ ...d, day: DAY_ABBREV[d.day] ?? d.day }));

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">
        Congestion Distribution by Day of Week
      </h3>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={formatted} margin={{ top: 5, right: 8, left: -15, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
          <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#6b7280' }} />
          <YAxis unit="%" tick={{ fontSize: 10, fill: '#6b7280' }} domain={[0, 100]} />
          <Tooltip
            formatter={(value: number, name: string) => [`${value.toFixed(1)}%`, name]}
            contentStyle={{ fontSize: 12 }}
          />
          <Legend iconType="square" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="Low" fill="#22c55e" radius={[3, 3, 0, 0]} />
          <Bar dataKey="Medium" fill="#eab308" radius={[3, 3, 0, 0]} />
          <Bar dataKey="High" fill="#ef4444" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
