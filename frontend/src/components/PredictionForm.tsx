'use client';

import { useState } from 'react';
import type { PredictionInput } from '@/lib/api';

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const WEATHER = ['Clear', 'Cloudy', 'Light Rain', 'Heavy Rain'];
const LOCATIONS = [
  'Damansara', 'Chow Kit', 'Bangsar', 'Petaling Jaya',
  'Subang Jaya', 'Shah Alam', 'Cheras', 'Ampang',
  'Putrajaya', 'Cyberjaya', 'Mont Kiara', 'Kepong',
];
const ROAD_TYPES = ['Highway', 'Federal Road', 'Secondary Road', 'City Street'];

function formatHour(h: number): string {
  if (h === 0) return '12:00 AM';
  if (h < 12) return `${h}:00 AM`;
  if (h === 12) return '12:00 PM';
  return `${h - 12}:00 PM`;
}

function getJsDayOfWeek(): number {
  const d = new Date().getDay(); // 0=Sun … 6=Sat
  return d === 0 ? 6 : d - 1;   // convert to Mon=0 … Sun=6
}

interface Props {
  onSubmit: (input: PredictionInput) => void;
  loading: boolean;
}

const selectCls =
  'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent';

const labelCls = 'block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1';

export default function PredictionForm({ onSubmit, loading }: Props) {
  const [hour, setHour] = useState(new Date().getHours());
  const [dayOfWeek, setDayOfWeek] = useState(getJsDayOfWeek());
  const [weather, setWeather] = useState('Clear');
  const [location, setLocation] = useState('Damansara');
  const [roadType, setRoadType] = useState('Highway');
  const [isHoliday, setIsHoliday] = useState(0);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const is_weekend = dayOfWeek >= 5 ? 1 : 0;
    const is_peak_hour =
      ((hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 20)) && dayOfWeek < 5 ? 1 : 0;

    onSubmit({
      hour,
      day_of_week: dayOfWeek,
      is_weekend,
      is_peak_hour,
      is_public_holiday: isHoliday,
      weather,
      location,
      road_type: roadType,
    });
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-800 mb-5">Predict Congestion Level</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Hour of Day</label>
            <select
              value={hour}
              onChange={(e) => setHour(Number(e.target.value))}
              className={selectCls}
            >
              {HOURS.map((h) => (
                <option key={h} value={h}>{formatHour(h)}</option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Day of Week</label>
            <select
              value={dayOfWeek}
              onChange={(e) => setDayOfWeek(Number(e.target.value))}
              className={selectCls}
            >
              {DAYS.map((d, i) => (
                <option key={i} value={i}>{d}</option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Weather</label>
            <select
              value={weather}
              onChange={(e) => setWeather(e.target.value)}
              className={selectCls}
            >
              {WEATHER.map((w) => (
                <option key={w} value={w}>{w}</option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Location</label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className={selectCls}
            >
              {LOCATIONS.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Road Type</label>
            <select
              value={roadType}
              onChange={(e) => setRoadType(e.target.value)}
              className={selectCls}
            >
              {ROAD_TYPES.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          <div className="flex items-end pb-1">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={isHoliday === 1}
                onChange={(e) => setIsHoliday(e.target.checked ? 1 : 0)}
                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">Public Holiday</span>
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-2.5 rounded-lg transition-colors duration-200 text-sm"
        >
          {loading ? 'Predicting…' : 'Predict Congestion'}
        </button>
      </form>
    </div>
  );
}
