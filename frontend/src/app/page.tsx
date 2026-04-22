'use client';

import { useState, useEffect } from 'react';
import PredictionForm from '@/components/PredictionForm';
import ResultCard from '@/components/ResultCard';
import StatsCards from '@/components/StatsCards';
import HourChart from '@/components/HourChart';
import DayChart from '@/components/DayChart';
import {
  predict,
  fetchStats,
  fetchHourPattern,
  fetchDayPattern,
  type PredictionInput,
  type PredictionResult,
  type StatsSummary,
  type HourPattern,
  type DayPattern,
} from '@/lib/api';

export default function Home() {
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [predicting, setPredicting] = useState(false);
  const [predError, setPredError] = useState<string | null>(null);

  const [stats, setStats] = useState<StatsSummary | null>(null);
  const [hourPattern, setHourPattern] = useState<HourPattern[]>([]);
  const [dayPattern, setDayPattern] = useState<DayPattern[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetchStats(), fetchHourPattern(), fetchDayPattern()])
      .then(([s, h, d]) => {
        setStats(s);
        setHourPattern(h);
        setDayPattern(d);
      })
      .catch((err: Error) => setDataError(err.message))
      .finally(() => setDataLoading(false));
  }, []);

  async function handlePredict(input: PredictionInput) {
    setPredicting(true);
    setPredError(null);
    try {
      const res = await predict(input);
      setResult(res);
    } catch (err: unknown) {
      setPredError(err instanceof Error ? err.message : 'Prediction failed');
    } finally {
      setPredicting(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="bg-blue-900 text-white py-6 px-4 shadow-lg">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold tracking-tight">
            Malaysian Traffic Congestion Predictor
          </h1>
          <p className="text-blue-300 text-sm mt-1">
            Kuala Lumpur &amp; Klang Valley
          </p>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* Left column */}
          <div className="space-y-6">
            <PredictionForm onSubmit={handlePredict} loading={predicting} />

            {predError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {predError}
              </div>
            )}

            {result && <ResultCard result={result} />}
          </div>

          {/* Right column */}
          <div className="space-y-6">
            {dataLoading ? (
              <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-400 text-sm shadow-sm">
                Loading dashboard data...
              </div>
            ) : dataError ? (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                Could not load data. Make sure the backend is running on port 8000.
                <br />
                <span className="text-red-500">{dataError}</span>
              </div>
            ) : (
              <>
                {stats && <StatsCards stats={stats} />}
                {hourPattern.length > 0 && <HourChart data={hourPattern} />}
                {dayPattern.length > 0 && <DayChart data={dayPattern} />}
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
