import React, { useState } from 'react';
import { AlertCircle, ArrowRight, Loader2, Scale } from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { DESTINATIONS, INDIAN_HUB_CITIES } from '../data/destinations';
import { formatInr } from '../lib/format';
import type { ComparisonResult, TravelStyle } from '../types/travel';

interface CompareViewProps {
  onPlanDestination: (destination: string) => void;
}

export const CompareView: React.FC<CompareViewProps> = ({ onPlanDestination }) => {
  const [startingCity, setStartingCity] = useState('Bengaluru');
  const [destinationA, setDestinationA] = useState('Munnar');
  const [destinationB, setDestinationB] = useState('Ooty');
  const [days, setDays] = useState(3);
  const [travellers, setTravellers] = useState(2);
  const [travelStyle, setTravelStyle] = useState<TravelStyle>('Standard');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ComparisonResult | null>(null);

  const handleCompare = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (destinationA.trim().toLowerCase() === destinationB.trim().toLowerCase()) {
      setError('Choose two different destinations to compare.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/ai/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startingCity,
          destinationA,
          destinationB,
          days,
          travellers,
          travelStyle,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Could not compare destinations right now.');
        return;
      }
      setResult(data as ComparisonResult);
    } catch {
      setError('Network error while contacting server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 pb-24 space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Compare two destinations
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Weigh estimated total INR costs, transit convenience, and travel style fit side by side.
        </p>
      </div>

      <form
        onSubmit={handleCompare}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Starting city
            </label>
            <input
              list="cmp-hubs"
              value={startingCity}
              onChange={(e) => setStartingCity(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
            />
            <datalist id="cmp-hubs">
              {INDIAN_HUB_CITIES.map((c) => (
                <option key={c.name} value={c.name} />
              ))}
            </datalist>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Destination A
            </label>
            <select
              value={destinationA}
              onChange={(e) => setDestinationA(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
            >
              {DESTINATIONS.map((d) => (
                <option key={d.id} value={d.name}>{d.name} ({d.state})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Destination B
            </label>
            <select
              value={destinationB}
              onChange={(e) => setDestinationB(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
            >
              {DESTINATIONS.map((d) => (
                <option key={d.id} value={d.name}>{d.name} ({d.state})</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Days</label>
            <input
              type="number"
              min={1}
              max={14}
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Travellers</label>
            <input
              type="number"
              min={1}
              max={20}
              value={travellers}
              onChange={(e) => setTravellers(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Style</label>
            <select
              value={travelStyle}
              onChange={(e) => setTravelStyle(e.target.value as TravelStyle)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
            >
              <option value="Budget">Budget</option>
              <option value="Standard">Standard</option>
              <option value="Luxury">Luxury</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-sm font-semibold disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Comparing...
              </>
            ) : (
              <>
                <Scale className="w-4 h-4" /> Compare
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="flex items-start gap-2 text-sm text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 p-3 rounded-lg">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </form>

      {result && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
              Better value for budget: {result.winnerForBudget}
            </p>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{result.summary}</p>

            <div className="h-44 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={[
                    { name: result.destinationA, total: result.estimatedTotalAInr },
                    { name: result.destinationB, total: result.estimatedTotalBInr },
                  ]}
                  layout="vertical"
                  margin={{ left: 20, right: 30 }}
                >
                  <XAxis type="number" tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip formatter={(val) => formatInr(Number(val))} />
                  <Bar dataKey="total" fill="#0f766e" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                  <th className="p-4 text-left font-semibold">Factor</th>
                  <th className="p-4 text-left font-semibold">{result.destinationA}</th>
                  <th className="p-4 text-left font-semibold">{result.destinationB}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {result.metrics.map((m) => (
                  <tr key={m.label}>
                    <td className="p-4 font-medium text-slate-800 dark:text-slate-200">{m.label}</td>
                    <td
                      className={`p-4 ${
                        m.advantage === 'A'
                          ? 'text-teal-700 dark:text-teal-400 font-semibold'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {m.valueA}
                    </td>
                    <td
                      className={`p-4 ${
                        m.advantage === 'B'
                          ? 'text-teal-700 dark:text-teal-400 font-semibold'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {m.valueB}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-3">
              <div>
                <h3 className="font-display font-bold text-slate-900 dark:text-slate-100">
                  {result.destinationA} · {formatInr(result.estimatedTotalAInr)}
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{result.bestForA}</p>
              </div>
              <button
                type="button"
                onClick={() => onPlanDestination(result.destinationA)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer w-fit"
              >
                Plan {result.destinationA} <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-3">
              <div>
                <h3 className="font-display font-bold text-slate-900 dark:text-slate-100">
                  {result.destinationB} · {formatInr(result.estimatedTotalBInr)}
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{result.bestForB}</p>
              </div>
              <button
                type="button"
                onClick={() => onPlanDestination(result.destinationB)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer w-fit"
              >
                Plan {result.destinationB} <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">{result.priceDisclaimer}</p>
        </div>
      )}
    </div>
  );
};
