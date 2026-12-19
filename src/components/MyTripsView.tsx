import React from 'react';
import { Download, Trash2, ArrowRight, Bookmark } from 'lucide-react';
import type { User } from 'firebase/auth';
import { SAMPLE_TRIPS } from '../data/destinations';
import { exportTripToPdf, formatInr } from '../lib/format';
import type { SavedTrip } from '../types/travel';

interface MyTripsViewProps {
  user: User | null;
  trips: SavedTrip[];
  loading: boolean;
  onSignIn: () => void;
  onOpenTrip: (trip: SavedTrip) => void;
  onDeleteTrip: (tripId: string) => void;
  onStartNewPlan: () => void;
}

export const MyTripsView: React.FC<MyTripsViewProps> = ({
  user,
  trips,
  loading,
  onSignIn,
  onOpenTrip,
  onDeleteTrip,
  onStartNewPlan,
}) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 pb-24 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100">
            My saved trips
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Manage your saved India itineraries, download printable PDFs, and review travel history.
          </p>
        </div>
        <button
          type="button"
          onClick={onStartNewPlan}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white cursor-pointer whitespace-nowrap w-fit"
        >
          Plan new trip
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Saved User Trips */}
      {!user ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center max-w-2xl">
          <Bookmark className="w-7 h-7 mx-auto text-teal-700 dark:text-teal-400 mb-3" />
          <h2 className="text-lg font-display font-bold text-slate-900 dark:text-slate-100">
            Sign in to save trips across devices
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Use Google Sign-in to securely store your itineraries, budget breakdowns, and personal notes.
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="mt-5 px-5 py-2.5 text-sm font-semibold rounded-lg bg-slate-900 dark:bg-teal-600 text-white hover:bg-slate-800 dark:hover:bg-teal-500 cursor-pointer"
          >
            Sign in with Google
          </button>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-44 rounded-xl bg-slate-200/70 dark:bg-slate-800/70 animate-pulse"
            />
          ))}
        </div>
      ) : trips.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            You haven&apos;t saved any trips yet. Generate your first AI itinerary or inspect the sample plan below.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {trips.map((trip) => (
            <article
              key={trip.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {trip.startingCity} → {trip.destination} · {trip.startDate}
                </p>
                <h3 className="mt-1 text-lg font-display font-bold text-slate-900 dark:text-slate-100">
                  {trip.title}
                </h3>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                  {trip.days} days · {trip.travellers} traveller(s) · {trip.travelStyle}
                </p>
                <p className="mt-2 text-sm font-mono font-semibold text-teal-700 dark:text-teal-400">
                  Est. {formatInr(trip.estimatedTotalInr)}{' '}
                  <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                    ({formatInr(trip.costPerPersonInr)}/person)
                  </span>
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onOpenTrip(trip)}
                  className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
                >
                  Open itinerary
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => exportTripToPdf(trip)}
                    aria-label={`Download PDF for ${trip.title}`}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTrip(trip.id)}
                    aria-label={`Delete ${trip.title}`}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Sample Reference Plan */}
      <section className="pt-6 border-t border-slate-200 dark:border-slate-800">
        <h2 className="text-lg font-display font-bold text-slate-900 dark:text-slate-100 mb-4">
          Sample itinerary for testing
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {SAMPLE_TRIPS.map((sample) => (
            <article
              key={sample.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Sample data · {sample.startingCity} → {sample.destination}
                </p>
                <h3 className="mt-1 text-lg font-display font-bold text-slate-900 dark:text-slate-100">
                  {sample.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {sample.aiSummary}
                </p>
                <p className="mt-3 text-sm font-mono font-semibold text-slate-900 dark:text-slate-100">
                  Est. {formatInr(sample.estimatedTotalInr)} total · {sample.days} days
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenTrip(sample)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer w-fit"
              >
                Inspect sample plan <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
