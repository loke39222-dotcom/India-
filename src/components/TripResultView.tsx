import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  Check,
  Clock,
  Download,
  ExternalLink,
  Layers,
  Map as MapIcon,
  Pencil,
  RefreshCw,
  Share2,
  Utensils,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { googleMapsDirectionsUrl, googleMapsSearchUrl } from '../data/destinations';
import { buildShareSummary, exportTripToPdf, formatInr } from '../lib/format';
import type { SavedTrip } from '../types/travel';

interface TripResultViewProps {
  trip: SavedTrip;
  isSaved: boolean;
  saving?: boolean;
  onSave: (notes?: string) => void;
  onEditPlan: () => void;
  onNewPlan: () => void;
  onOpenMap: (destination: string, origin: string) => void;
  onOpenPoster: (trip: SavedTrip) => void;
  onPlanAlternative: (destination: string) => void;
}

const CHART_COLORS = [
  '#0f766e',
  '#0284c7',
  '#d97706',
  '#475569',
  '#0d9488',
  '#6366f1',
  '#64748b',
];

export const TripResultView: React.FC<TripResultViewProps> = ({
  trip,
  isSaved,
  saving = false,
  onSave,
  onEditPlan,
  onNewPlan,
  onOpenMap,
  onOpenPoster,
  onPlanAlternative,
}) => {
  const [activeDay, setActiveDay] = useState(1);
  const [copied, setCopied] = useState(false);
  const [notes, setNotes] = useState(trip.notes || '');
  const [splitPeople, setSplitPeople] = useState(trip.travellers);

  const breakdownData = useMemo(
    () => [
      { key: 'Transportation', amount: trip.budgetBreakdown.transportation },
      { key: 'Accommodation', amount: trip.budgetBreakdown.accommodation },
      { key: 'Food', amount: trip.budgetBreakdown.food },
      { key: 'Sightseeing', amount: trip.budgetBreakdown.sightseeing },
      { key: 'Local Transit', amount: trip.budgetBreakdown.localTransport },
      { key: 'Shopping', amount: trip.budgetBreakdown.shopping },
      { key: 'Emergency', amount: trip.budgetBreakdown.emergency },
    ],
    [trip.budgetBreakdown]
  );

  const selectedDayData =
    trip.itineraryDays.find((d) => d.day === activeDay) || trip.itineraryDays[0];

  const handleShare = async () => {
    const summary = buildShareSummary(trip);
    try {
      if (navigator.share) {
        await navigator.share({ title: trip.title, text: summary });
      } else {
        await navigator.clipboard.writeText(summary);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      try {
        await navigator.clipboard.writeText(summary);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      } catch {
        // Clipboard unavailable
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 space-y-8">
      {/* Header & Actions */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
        <div className="max-w-3xl">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>{trip.startingCity} to {trip.destination}</span>
            <span aria-hidden="true">·</span>
            <span>{trip.startDate}</span>
            <span aria-hidden="true">·</span>
            <span>{trip.days} days</span>
            <span aria-hidden="true">·</span>
            <span>{trip.travellers} traveller(s)</span>
            <span aria-hidden="true">·</span>
            <span>{trip.travelStyle}</span>
          </div>
          <h1 className="mt-2 text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {trip.title}
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {trip.aiSummary}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={saving}
            onClick={() => onSave(notes)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
            {saving ? 'Saving...' : isSaved ? 'Update saved' : 'Save trip'}
          </button>
          <button
            type="button"
            onClick={() => exportTripToPdf(trip)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            PDF
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-teal-600" /> : <Share2 className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Share'}
          </button>
          <button
            type="button"
            onClick={() => onOpenPoster(trip)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            Poster layers
          </button>
          <button
            type="button"
            onClick={onEditPlan}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
            Edit
          </button>
          <button
            type="button"
            onClick={onNewPlan}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            New plan
          </button>
        </div>
      </div>

      {/* Budget Warning Alert */}
      {trip.isBudgetExceeded && (
        <div className="p-4 sm:p-5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-sm text-amber-950 dark:text-amber-100">
            <p className="font-semibold">
              Estimated cost exceeds your ₹{trip.totalBudgetInr.toLocaleString('en-IN')} budget by{' '}
              {formatInr(trip.estimatedTotalInr - trip.totalBudgetInr)}
            </p>
            <p className="mt-1 text-amber-900 dark:text-amber-200/90">
              {trip.budgetAssessment} Consider cheaper alternatives below or switching to train/bus transit.
            </p>
          </div>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Your total budget</p>
          <p className="mt-1 text-2xl font-mono font-bold text-slate-900 dark:text-slate-100">
            {formatInr(trip.totalBudgetInr)}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Estimated total cost</p>
          <p className="mt-1 text-2xl font-mono font-bold text-slate-900 dark:text-slate-100">
            {formatInr(trip.estimatedTotalInr)}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Cost per person</p>
          <p className="mt-1 text-2xl font-mono font-bold text-teal-700 dark:text-teal-400">
            {formatInr(trip.costPerPersonInr)}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {trip.isBudgetExceeded ? 'Estimated shortfall' : 'Remaining buffer'}
          </p>
          <p
            className={`mt-1 text-2xl font-mono font-bold ${
              trip.isBudgetExceeded
                ? 'text-amber-700 dark:text-amber-400'
                : 'text-emerald-700 dark:text-emerald-400'
            }`}
          >
            {trip.isBudgetExceeded ? '-' : '+'}
            {formatInr(Math.abs(trip.totalBudgetInr - trip.estimatedTotalInr))}
          </p>
        </div>
      </div>

      {/* Budget Breakdown Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <h2 className="text-lg font-display font-bold text-slate-900 dark:text-slate-100">
              Detailed budget breakdown
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">Indicative INR estimates</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={breakdownData} layout="vertical" margin={{ left: 20, right: 20 }}>
                <XAxis
                  type="number"
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="key"
                  width={100}
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => formatInr(Number(value))}
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="amount" radius={[0, 4, 4, 0]}>
                  {breakdownData.map((entry, idx) => (
                    <Cell key={entry.key} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  <th className="py-2 text-left font-medium">Category</th>
                  <th className="py-2 text-right font-medium">Group Total</th>
                  <th className="py-2 text-right font-medium">Per Person ({splitPeople})</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {breakdownData.map((row) => (
                  <tr key={row.key}>
                    <td className="py-2.5 text-slate-800 dark:text-slate-200">{row.key}</td>
                    <td className="py-2.5 text-right font-mono text-slate-900 dark:text-slate-100">
                      {formatInr(row.amount)}
                    </td>
                    <td className="py-2.5 text-right font-mono text-slate-600 dark:text-slate-400">
                      {formatInr(row.amount / Math.max(1, splitPeople))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-display font-bold text-slate-900 dark:text-slate-100 mb-3">
              Share distribution &amp; splitter
            </h3>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={breakdownData}
                    dataKey="amount"
                    nameKey="key"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={72}
                    paddingAngle={2}
                  >
                    {breakdownData.map((entry, idx) => (
                      <Cell key={entry.key} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatInr(Number(value))} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <label htmlFor="splitRange" className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Split across travellers: <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{splitPeople}</span>
              </label>
              <input
                id="splitRange"
                type="range"
                min={1}
                max={12}
                value={splitPeople}
                onChange={(e) => setSplitPeople(Number(e.target.value))}
                className="w-32 accent-teal-700"
              />
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Estimated share per traveller:{' '}
              <span className="font-mono font-bold text-teal-700 dark:text-teal-400">
                {formatInr(trip.estimatedTotalInr / Math.max(1, splitPeople))}
              </span>
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-display font-bold text-slate-900 dark:text-slate-100 mb-2">
              Trip notes &amp; map
            </h3>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Add personal booking notes, PNR reminders, or packing checklist..."
              className="w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onOpenMap(trip.destination, trip.startingCity)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white cursor-pointer"
              >
                <MapIcon className="w-3.5 h-3.5" aria-hidden="true" />
                Open route map
              </button>
              <a
                href={googleMapsDirectionsUrl(trip.startingCity, trip.destination)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Google Maps directions
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Day-Wise Itinerary */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-display font-bold text-slate-900 dark:text-slate-100">
              Day-wise travel itinerary
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Best season: {trip.bestTimeToVisit}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {trip.itineraryDays.map((d) => (
              <button
                key={d.day}
                type="button"
                onClick={() => setActiveDay(d.day)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  selectedDayData?.day === d.day
                    ? 'bg-white dark:bg-slate-950 text-teal-700 dark:text-teal-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                Day {d.day}
              </button>
            ))}
          </div>
        </div>

        {selectedDayData && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-xl font-display font-bold text-slate-900 dark:text-slate-100">
                Day {selectedDayData.day}: {selectedDayData.theme}
              </h3>
              <span className="text-sm font-mono font-semibold text-teal-700 dark:text-teal-400">
                Est. {formatInr(selectedDayData.dailyEstimatedInr)} total
              </span>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {selectedDayData.slots.map((slot, idx) => (
                <div
                  key={`${slot.timeOfDay}-${idx}`}
                  className="py-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-start"
                >
                  <div className="md:col-span-2">
                    <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                      {slot.timeOfDay}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" aria-hidden="true" />
                      {slot.duration}
                    </p>
                  </div>
                  <div className="md:col-span-8">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {slot.place}
                      </p>
                      <a
                        href={googleMapsSearchUrl(`${slot.place} ${trip.destination}`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-teal-700 dark:text-teal-400 hover:underline inline-flex items-center gap-0.5"
                      >
                        Map <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
                      </a>
                    </div>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {slot.activity}
                    </p>
                    {slot.foodSuggestion && (
                      <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                        <Utensils className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
                        <span>{slot.foodSuggestion}</span>
                      </p>
                    )}
                  </div>
                  <div className="md:col-span-2 md:text-right">
                    <span className="text-xs text-slate-500 dark:text-slate-400 block">Est. activity</span>
                    <span className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {slot.estimatedCostInr > 0 ? formatInr(slot.estimatedCostInr) : 'Included'}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {selectedDayData.foodHighlights?.length > 0 && (
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                <span className="font-semibold text-slate-800 dark:text-slate-200">Food highlights: </span>
                {selectedDayData.foodHighlights.join(' · ')}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Stays, Transport & Tips */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <h3 className="text-base font-display font-bold text-slate-900 dark:text-slate-100">
            Suggested stay options (estimates)
          </h3>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {trip.stayRecommendations.map((stay, idx) => (
              <div key={idx} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{stay.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {stay.area} · {stay.tier}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{stay.whyGoodValue}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-mono font-semibold text-slate-900 dark:text-slate-100">
                    {stay.estimatedPerNightRangeInr}
                  </p>
                  <a
                    href={stay.bookingSearchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
                  >
                    Check live rates <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <h3 className="text-base font-display font-bold text-slate-900 dark:text-slate-100">
            Recommended transport options
          </h3>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {trip.transportOptions.map((opt, idx) => (
              <div key={idx} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{opt.mode}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {opt.routeHint} · {opt.estimatedDuration}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{opt.bookingHint}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-mono font-semibold text-slate-900 dark:text-slate-100">
                    {opt.estimatedOneWayPerPersonInr}
                  </p>
                  <a
                    href={opt.bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
                  >
                    Official portal <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Alternatives & Money Saving Tips */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {trip.alternativeDestinations.length > 0 && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-display font-bold text-slate-900 dark:text-slate-100 mb-3">
              Budget-friendly alternative destinations
            </h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {trip.alternativeDestinations.map((alt) => (
                <div key={alt.name} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {alt.name}, {alt.state}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{alt.reason}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-mono text-emerald-700 dark:text-emerald-400 font-semibold">
                      Save ~{formatInr(alt.estimatedSavingsInr)}
                    </p>
                    <button
                      type="button"
                      onClick={() => onPlanAlternative(alt.name)}
                      className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
                    >
                      Plan instead
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <h3 className="text-base font-display font-bold text-slate-900 dark:text-slate-100 mb-3">
            Practical savings tips
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400 list-disc pl-5">
            {trip.moneySavingTips.map((tip, i) => (
              <li key={i}>{tip}</li>
            ))}
          </ul>
        </div>
      </section>

      <p className="text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-4">
        Price notice: {trip.priceDisclaimer}
      </p>
    </div>
  );
};
