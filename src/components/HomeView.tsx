import React, { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { ArrowRight, CheckCircle2, Compass, Map as MapIcon, Scale } from 'lucide-react';
import { DESTINATIONS, HERO_IMAGE_URL } from '../data/destinations';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { formatInr } from '../lib/format';
import type { AppRoute, DestinationInfo } from '../types/travel';

interface HomeViewProps {
  onNavigate: (route: AppRoute) => void;
  onPlanDestination: (destinationName: string) => void;
  onInspectSample: () => void;
  onToggleDarkMode: () => void;
  darkMode: boolean;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  onPlanDestination,
  onInspectSample,
  onToggleDarkMode,
  darkMode,
}) => {
  const [alertEmail, setAlertEmail] = useState('');
  const [alertCity, setAlertCity] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [alertError, setAlertError] = useState<string | null>(null);

  const featuredDestinations = DESTINATIONS.slice(0, 6);

  const handleAlertSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAlertError(null);
    const email = alertEmail.trim();
    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setAlertError('Please enter a valid email address.');
      return;
    }
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'newsletter_signups'), {
        email,
        homeCity: alertCity.trim().slice(0, 80),
        createdAt: serverTimestamp(),
      });
      setSubmitted(true);
      setAlertEmail('');
      setAlertCity('');
    } catch (error) {
      setAlertError('Could not save your signup right now. Please try again.');
      try {
        handleFirestoreError(error, OperationType.CREATE, 'newsletter_signups');
      } catch {
        // Error logged structurally; keep friendly inline message visible
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-20 pb-16">
      {/* Full-Bleed Editorial Hero */}
      <section className="relative w-full min-h-[540px] lg:min-h-[600px] flex items-end overflow-hidden bg-slate-900">
        <img
          src={HERO_IMAGE_URL}
          alt="Golden hour sunrise over Lake Pichola and Aravalli hills in Udaipur, India"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-950/20"
        />
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-24 pb-14 lg:pb-16">
          <div className="max-w-2xl">
            <h1
              className="text-white font-display font-bold tracking-tight leading-[1.08]"
              style={{
                fontSize: 'clamp(2.25rem, 4.4vw, 3.75rem)',
                textWrap: 'balance',
              }}
            >
              Explore India Without Breaking Your Budget
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-200 max-w-xl leading-relaxed">
              Your AI travel companion for smarter and cheaper journeys. Compare real routes,
              estimate INR expenses transparently, and build day-wise plans tailored to how you travel.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('plan')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Plan My Trip
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onInspectSample}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white/12 hover:bg-white/20 backdrop-blur-sm text-white text-sm font-semibold border border-white/25 transition-colors cursor-pointer whitespace-nowrap"
              >
                View Sample Munnar Plan
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width Utility Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
          <div className="p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Destinations Covered</p>
            <p className="mt-1 text-2xl font-display font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              13 Regions
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Hills, coasts, heritage &amp; more</p>
          </div>
          <div className="p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Budget Tracking</p>
            <p className="mt-1 text-2xl font-display font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              7 Categories
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Estimated in INR per person</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="p-5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-1.5 text-xs font-medium text-teal-700 dark:text-teal-400">
              <MapIcon className="w-3.5 h-3.5" aria-hidden="true" />
              Interactive Route Map
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
              Distances &amp; directions
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Direct Google Maps links</p>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('compare')}
            className="p-5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-1.5 text-xs font-medium text-teal-700 dark:text-teal-400">
              <Scale className="w-3.5 h-3.5" aria-hidden="true" />
              Compare Cities
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
              Side-by-side estimator
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Pick the smarter value trip</p>
          </button>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Popular destinations in India
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Estimated daily per-person planning ranges before intercity transit.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer whitespace-nowrap"
          >
            Explore all 13 destinations
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredDestinations.map((dest) => (
            <DestinationCard
              key={dest.id}
              dest={dest}
              onPlan={() => onPlanDestination(dest.name)}
            />
          ))}
        </div>
      </section>

      {/* Editorial Capability Sequence */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border-t border-slate-200 dark:border-slate-800 pt-14 grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div>
            <p className="text-xs font-mono font-medium text-teal-700 dark:text-teal-400 mb-2">01</p>
            <h3 className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100">
              Honest INR budget checks
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Every plan breaks down intercity transit, stays, meals, sightseeing tickets, local
              transport, shopping, and emergency reserves—flagging immediately if costs exceed your limit.
            </p>
          </div>
          <div>
            <p className="text-xs font-mono font-medium text-teal-700 dark:text-teal-400 mb-2">02</p>
            <h3 className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100">
              Day-wise schedules tailored to you
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Balance morning landmarks, afternoon food stops matched to Vegetarian or Non-Veg preferences,
              and relaxed evenings without rushing or overpaying.
            </p>
          </div>
          <div>
            <p className="text-xs font-mono font-medium text-teal-700 dark:text-teal-400 mb-2">03</p>
            <h3 className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100">
              Save, export PDF &amp; customize posters
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Sign in with Google to store trips securely in your account, download printable PDFs,
              compare two destinations, or customize an editable SVG trip poster.
            </p>
          </div>
        </div>
      </section>

      {/* Seasonal Fare Guide Signup (Saves to Firestore) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <h2 className="text-2xl font-display font-bold text-slate-900 dark:text-slate-100">
              Get seasonal India route guides
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-xl">
              Join our list for off-peak hill station windows, train booking reminders, and curated
              weekend itineraries from your home city.
            </p>
          </div>
          <div className="lg:col-span-5">
            {submitted ? (
              <div className="flex items-start gap-3 p-4 rounded-xl bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800 text-teal-900 dark:text-teal-100">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-teal-700 dark:text-teal-400" />
                <p className="text-sm">
                  You&apos;re on the list. We&apos;ll send seasonal India budget guides when new windows open.
                </p>
              </div>
            ) : (
              <form onSubmit={handleAlertSubmit} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="email"
                    required
                    value={alertEmail}
                    onChange={(e) => setAlertEmail(e.target.value)}
                    placeholder="you@example.com"
                    aria-label="Email address"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                  <input
                    type="text"
                    value={alertCity}
                    onChange={(e) => setAlertCity(e.target.value)}
                    placeholder="Home city (optional)"
                    aria-label="Home city"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
                {alertError && (
                  <p className="text-xs text-red-600 dark:text-red-400">{alertError}</p>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto px-5 py-2.5 text-sm font-semibold rounded-lg bg-slate-900 dark:bg-teal-600 text-white hover:bg-slate-800 dark:hover:bg-teal-500 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting ? 'Saving...' : 'Join Route Guides'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Quiet Theme & Attribution Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400 pt-2">
        <div className="flex items-center gap-2">
          <Compass className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
          <span>Estimated INR costs are indicative planning ranges, not confirmed fares.</span>
        </div>
        <button
          type="button"
          onClick={onToggleDarkMode}
          className="font-medium text-slate-700 dark:text-slate-300 hover:underline cursor-pointer"
        >
          Switch to {darkMode ? 'Light' : 'Dark'} theme
        </button>
      </div>
    </div>
  );
};

interface DestinationCardProps {
  dest: DestinationInfo;
  onPlan: () => void;
}

const DestinationCard: React.FC<DestinationCardProps> = ({ dest, onPlan }) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <article className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col">
      <div className={`relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br ${dest.accentGradient}`}>
        {dest.imageUrl && !imgFailed ? (
          <img
            src={dest.imageUrl}
            alt={`${dest.name}, ${dest.state}`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-start justify-end p-5 text-white">
            <p className="text-xs opacity-80">{dest.state}</p>
            <p className="text-2xl font-display font-bold">{dest.name}</p>
          </div>
        )}
      </div>
      <div className="p-5 flex-1 flex flex-col">
        <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <span>{dest.state}</span>
          <span aria-hidden="true">·</span>
          <span>{dest.bestSeason}</span>
          <span aria-hidden="true">·</span>
          <span>{dest.idealDays} days</span>
        </div>
        <h3 className="mt-1.5 text-lg font-display font-bold text-slate-900 dark:text-slate-100">
          {dest.name}
        </h3>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed flex-1">
          {dest.tagline}
        </p>
        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="text-xs">
            <span className="text-slate-500 dark:text-slate-400 block">Est. daily / person</span>
            <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
              {formatInr(dest.estimatedDailyPerPersonInr.budget)} – {formatInr(dest.estimatedDailyPerPersonInr.standard)}
            </span>
          </div>
          <button
            type="button"
            onClick={onPlan}
            className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-teal-600 text-white hover:bg-slate-800 dark:hover:bg-teal-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Plan trip
          </button>
        </div>
      </div>
    </article>
  );
};
