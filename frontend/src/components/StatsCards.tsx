import type { StatsSummary } from '@/lib/api';

function formatHour(h: number): string {
  if (h === 0) return '12 AM';
  if (h < 12) return `${h} AM`;
  if (h === 12) return '12 PM';
  return `${h - 12} PM`;
}

interface Props {
  stats: StatsSummary;
}

export default function StatsCards({ stats }: Props) {
  const total = stats.total_records;
  const dist = stats.class_distribution;

  const levels = ['Low', 'Medium', 'High'] as const;
  const barColors = { Low: 'bg-green-500', Medium: 'bg-yellow-500', High: 'bg-red-500' };
  const textColors = { Low: 'text-green-700', Medium: 'text-yellow-700', High: 'text-red-700' };

  return (
    <div className="space-y-4">
      {/* KPI cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Peak Hour</p>
          <p className="text-2xl font-bold text-gray-800">{formatHour(stats.most_congested_hour)}</p>
          <p className="text-xs text-gray-400 mt-0.5">Most congested</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Peak Day</p>
          <p className="text-2xl font-bold text-gray-800">{stats.most_congested_day.slice(0, 3)}</p>
          <p className="text-xs text-gray-400 mt-0.5">{stats.most_congested_day}</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Hotspot</p>
          <p className="text-base font-bold text-gray-800 leading-tight">{stats.most_congested_location}</p>
          <p className="text-xs text-gray-400 mt-0.5">Highest congestion rate</p>
        </div>
      </div>

      {/* Class distribution */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
        <p className="text-sm font-semibold text-gray-700 mb-3">
          Dataset ({total.toLocaleString()} records)
        </p>
        <div className="space-y-2.5">
          {levels.map((level) => {
            const count = dist[level] ?? 0;
            const pct = ((count / total) * 100).toFixed(1);
            return (
              <div key={level}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-gray-600">{level}</span>
                  <span className={textColors[level]}>
                    {count.toLocaleString()} ({pct}%)
                  </span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${barColors[level]} rounded-full`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
