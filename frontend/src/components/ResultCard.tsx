import type { PredictionResult } from '@/lib/api';

type Level = 'Low' | 'Medium' | 'High';

const CONFIG: Record<Level, { bg: string; border: string; badge: string; text: string; bar: string }> = {
  Low: {
    bg: 'bg-green-50',
    border: 'border-green-200',
    badge: 'bg-green-100 text-green-800',
    text: 'text-green-700',
    bar: 'bg-green-500',
  },
  Medium: {
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
    badge: 'bg-yellow-100 text-yellow-800',
    text: 'text-yellow-700',
    bar: 'bg-yellow-500',
  },
  High: {
    bg: 'bg-red-50',
    border: 'border-red-200',
    badge: 'bg-red-100 text-red-800',
    text: 'text-red-700',
    bar: 'bg-red-500',
  },
};

interface Props {
  result: PredictionResult;
}

function ProbabilityBar({ level, value }: { level: Level; value: number }) {
  const pct = Math.round(value * 100);
  const { text, bar } = CONFIG[level];
  return (
    <div>
      <div className="flex justify-between text-xs mb-0.5">
        <span className="text-gray-600">{level}</span>
        <span className={text}>{pct}%</span>
      </div>
      <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
        <div className={`h-full ${bar} rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function ResultCard({ result }: Props) {
  const cfg = CONFIG[result.congestion_level];
  const confidence = Math.round(result.confidence * 100);

  return (
    <div className={`${cfg.bg} ${cfg.border} border rounded-xl p-6 shadow-sm`}>
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Prediction Result</h2>

      <div className="flex items-center gap-3 mb-5">
        <span className={`text-4xl font-bold ${cfg.text}`}>{result.congestion_level}</span>
        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${cfg.badge}`}>
          Congestion Level
        </span>
      </div>

      <div className="mb-5">
        <div className="flex justify-between text-sm font-medium mb-1.5">
          <span className="text-gray-600">Model Confidence</span>
          <span className={cfg.text}>{confidence}%</span>
        </div>
        <div className="h-2.5 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full ${cfg.bar} rounded-full transition-all duration-500`}
            style={{ width: `${confidence}%` }}
          />
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          Probability Breakdown
        </p>
        <div className="space-y-2">
          <ProbabilityBar level="Low" value={result.probabilities.Low ?? 0} />
          <ProbabilityBar level="Medium" value={result.probabilities.Medium ?? 0} />
          <ProbabilityBar level="High" value={result.probabilities.High ?? 0} />
        </div>
      </div>
    </div>
  );
}
