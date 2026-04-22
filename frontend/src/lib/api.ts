const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';

export interface PredictionInput {
  hour: number;
  day_of_week: number;
  is_weekend: number;
  is_peak_hour: number;
  is_public_holiday: number;
  weather: string;
  location: string;
  road_type: string;
}

export interface PredictionResult {
  congestion_level: 'Low' | 'Medium' | 'High';
  confidence: number;
  probabilities: {
    High: number;
    Low: number;
    Medium: number;
  };
}

export interface HourPattern {
  hour: number;
  Low: number;
  Medium: number;
  High: number;
}

export interface DayPattern {
  day: string;
  day_of_week: number;
  Low: number;
  Medium: number;
  High: number;
}

export interface StatsSummary {
  total_records: number;
  class_distribution: {
    Low: number;
    Medium: number;
    High: number;
  };
  most_congested_hour: number;
  most_congested_day: string;
  most_congested_location: string;
}

export async function predict(data: PredictionInput): Promise<PredictionResult> {
  const res = await fetch(`${API_URL}/api/predict/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(JSON.stringify(err) || 'Prediction failed');
  }
  return res.json();
}

export async function fetchHourPattern(): Promise<HourPattern[]> {
  const res = await fetch(`${API_URL}/api/patterns/hour/`);
  if (!res.ok) throw new Error('Failed to fetch hour pattern');
  return res.json();
}

export async function fetchDayPattern(): Promise<DayPattern[]> {
  const res = await fetch(`${API_URL}/api/patterns/day/`);
  if (!res.ok) throw new Error('Failed to fetch day pattern');
  return res.json();
}

export async function fetchStats(): Promise<StatsSummary> {
  const res = await fetch(`${API_URL}/api/stats/summary/`);
  if (!res.ok) throw new Error('Failed to fetch stats');
  return res.json();
}
