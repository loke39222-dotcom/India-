import React, { useEffect, useState } from 'react';
import { AlertCircle, Loader2, Sparkles } from 'lucide-react';
import { DESTINATIONS, INDIAN_HUB_CITIES } from '../data/destinations';
import type {
  AccommodationType,
  FoodPreference,
  GeneratedTripPlan,
  InterestTag,
  PlannerInput,
  SavedTrip,
  TransportMode,
  TravelStyle,
  TravelType,
} from '../types/travel';

interface PlannerViewProps {
  initialDestination?: string;
  initialHomeCity?: string;
  editingTrip?: SavedTrip | null;
  onPlanGenerated: (plan: GeneratedTripPlan) => void;
  onCancelEdit?: () => void;
  onOpenSample: () => void;
}

const TRAVEL_TYPES: TravelType[] = ['Solo', 'Couple', 'Family', 'Friends'];
const TRAVEL_STYLES: TravelStyle[] = ['Budget', 'Standard', 'Luxury'];
const TRANSPORT_MODES: TransportMode[] = ['Bus', 'Train', 'Flight', 'Car', 'Bike'];
const ACCOMMODATION_TYPES: AccommodationType[] = [
  'Hostel',
  'Budget Hotel',
  'Standard Hotel',
  'Luxury Hotel',
];
const FOOD_PREFS: FoodPreference[] = ['Vegetarian', 'Non-Vegetarian', 'Both'];
const INTERESTS: InterestTag[] = [
  'Adventure',
  'Beaches',
  'Mountains',
  'Historical Places',
  'Temples',
  'Nature',
  'Shopping',
];

function getDefaultDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return d.toISOString().split('T')[0];
}

export const PlannerView: React.FC<PlannerViewProps> = ({
  initialDestination,
  initialHomeCity,
  editingTrip,
  onPlanGenerated,
  onCancelEdit,
  onOpenSample,
}) => {
  const [form, setForm] = useState<PlannerInput>({
    startingCity: editingTrip?.startingCity || initialHomeCity || 'Bengaluru',
    destination: editingTrip?.destination || initialDestination || 'Munnar',
    startDate: editingTrip?.startDate || getDefaultDate(),
    days: editingTrip?.days || 3,
    travellers: editingTrip?.travellers || 2,
    totalBudgetInr: editingTrip?.totalBudgetInr || 22000,
    travelType: editingTrip?.travelType || 'Couple',
    travelStyle: editingTrip?.travelStyle || 'Budget',
    transportation: editingTrip?.transportation || 'Train',
    accommodation: editingTrip?.accommodation || 'Budget Hotel',
    foodPreference: editingTrip?.foodPreference || 'Both',
    interests: editingTrip?.interests || ['Mountains', 'Nature'],
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialDestination) {
      setForm((prev) => ({ ...prev, destination: initialDestination }));
    }
  }, [initialDestination]);

  useEffect(() => {
    if (editingTrip) {
      setForm({
        startingCity: editingTrip.startingCity,
        destination: editingTrip.destination,
        startDate: editingTrip.startDate,
        days: editingTrip.days,
        travellers: editingTrip.travellers,
        totalBudgetInr: editingTrip.totalBudgetInr,
        travelType: editingTrip.travelType,
        travelStyle: editingTrip.travelStyle,
        transportation: editingTrip.transportation,
        accommodation: editingTrip.accommodation,
        foodPreference: editingTrip.foodPreference,
        interests: editingTrip.interests,
      });
    }
  }, [editingTrip]);

  const toggleInterest = (tag: InterestTag) => {
    setForm((prev) => {
      const exists = prev.interests.includes(tag);
      return {
        ...prev,
        interests: exists ? prev.interests.filter((i) => i !== tag) : [...prev.interests, tag],
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (form.startingCity.trim().length < 2) {
      setError('Please enter a valid starting city.');
      return;
    }
    if (form.destination.trim().length < 2) {
      setError('Please enter a destination city or state in India.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.startDate)) {
      setError('Please select a valid travel start date.');
      return;
    }
    if (form.days < 1 || form.days > 14) {
      setError('Trip duration must be between 1 and 14 days.');
      return;
    }
    if (form.travellers < 1 || form.travellers > 20) {
      setError('Number of travellers must be between 1 and 20.');
      return;
    }
    if (form.totalBudgetInr < 1000) {
      setError('Please enter a total budget of at least ₹1,000.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/ai/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Could not generate travel plan. Please try again.');
        return;
      }
      onPlanGenerated(data as GeneratedTripPlan);
    } catch {
      setError('Network error while connecting to TripBudget India server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 pb-24">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {editingTrip ? 'Re-plan or adjust trip' : 'Plan your India journey'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Enter your constraints in INR and generate a personalized day-wise itinerary and honest cost breakdown.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {editingTrip && onCancelEdit && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              Cancel edit
            </button>
          )}
          <button
            type="button"
            onClick={onOpenSample}
            className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer whitespace-nowrap"
          >
            Load sample Munnar plan
          </button>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-8"
      >
        {/* Route & Core Numbers */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label
              htmlFor="startingCity"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Starting city
            </label>
            <input
              id="startingCity"
              list="hub-cities"
              required
              value={form.startingCity}
              onChange={(e) => setForm({ ...form, startingCity: e.target.value })}
              placeholder="e.g. Bengaluru, Delhi, Mumbai"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            <datalist id="hub-cities">
              {INDIAN_HUB_CITIES.map((c) => (
                <option key={c.name} value={c.name} />
              ))}
            </datalist>
          </div>

          <div>
            <label
              htmlFor="destination"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Destination city or state
            </label>
            <input
              id="destination"
              list="india-destinations"
              required
              value={form.destination}
              onChange={(e) => setForm({ ...form, destination: e.target.value })}
              placeholder="e.g. Munnar, Goa, Jaipur, Kerala"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            <datalist id="india-destinations">
              {DESTINATIONS.map((d) => (
                <option key={d.id} value={d.name} />
              ))}
            </datalist>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div>
            <label
              htmlFor="startDate"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Travel start date
            </label>
            <input
              id="startDate"
              type="date"
              required
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div>
            <label
              htmlFor="days"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Number of days (1–14)
            </label>
            <input
              id="days"
              type="number"
              min={1}
              max={14}
              required
              value={form.days}
              onChange={(e) => setForm({ ...form, days: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div>
            <label
              htmlFor="travellers"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Travellers
            </label>
            <input
              id="travellers"
              type="number"
              min={1}
              max={20}
              required
              value={form.travellers}
              onChange={(e) => setForm({ ...form, travellers: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div>
            <label
              htmlFor="totalBudget"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Total budget (₹ INR)
            </label>
            <input
              id="totalBudget"
              type="number"
              min={1000}
              max={5000000}
              step={500}
              required
              value={form.totalBudgetInr}
              onChange={(e) => setForm({ ...form, totalBudgetInr: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
        </div>

        {/* Segmented Preferences */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-slate-200 dark:border-slate-800">
          <SegmentedGroup
            label="Travel type"
            options={TRAVEL_TYPES}
            value={form.travelType}
            onChange={(val) => setForm({ ...form, travelType: val })}
          />
          <SegmentedGroup
            label="Travel style"
            options={TRAVEL_STYLES}
            value={form.travelStyle}
            onChange={(val) => setForm({ ...form, travelStyle: val })}
          />
          <SegmentedGroup
            label="Transportation"
            options={TRANSPORT_MODES}
            value={form.transportation}
            onChange={(val) => setForm({ ...form, transportation: val })}
          />
          <SegmentedGroup
            label="Food preference"
            options={FOOD_PREFS}
            value={form.foodPreference}
            onChange={(val) => setForm({ ...form, foodPreference: val })}
          />
        </div>

        <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-6">
          <SegmentedGroup
            label="Accommodation"
            options={ACCOMMODATION_TYPES}
            value={form.accommodation}
            onChange={(val) => setForm({ ...form, accommodation: val })}
          />

          <div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Interests (choose any)
            </p>
            <div className="flex flex-wrap gap-2">
              {INTERESTS.map((interest) => {
                const selected = form.interests.includes(interest);
                return (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => toggleInterest(interest)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                      selected
                        ? 'bg-teal-700 dark:bg-teal-600 text-white border-teal-700 dark:border-teal-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500'
                    }`}
                  >
                    {interest}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-sm text-red-800 dark:text-red-200">
            <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Budget per person: <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">₹{Math.round(form.totalBudgetInr / Math.max(1, form.travellers)).toLocaleString('en-IN')}</span> · Prices returned are planning estimates.
          </p>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-sm font-semibold disabled:opacity-65 transition-colors cursor-pointer whitespace-nowrap"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                Generating itinerary...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                Generate AI Travel Plan
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

function SegmentedGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (val: T) => void;
}) {
  return (
    <div>
      <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">{label}</p>
      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
        {options.map((option) => {
          const active = value === option;
          return (
            <button
              key={option}
              type="button"
              onClick={() => onChange(option)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}
