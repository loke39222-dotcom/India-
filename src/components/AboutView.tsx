import React from 'react';
import { Moon, Sun } from 'lucide-react';

interface AboutViewProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onStartPlanning: () => void;
}

export const AboutView: React.FC<AboutViewProps> = ({
  darkMode,
  onToggleDarkMode,
  onStartPlanning,
}) => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-24 space-y-10">
      <div>
        <h1 className="text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100">
          About TripBudget India
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-400 leading-relaxed">
          TripBudget India helps travellers across India plan practical, transparent trips tuned to
          their actual rupee budget—whether it&apos;s a weekend sleeper-bus escape to Munnar or a
          family heritage loop through Jaipur and Agra.
        </p>
      </div>

      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
        <h2 className="text-xl font-display font-bold text-slate-900 dark:text-slate-100">
          Our transparent pricing policy
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          We never display fabricated hotel room prices or transport fares as confirmed availability.
          Every INR figure generated inside TripBudget India is an indicative seasonal planning
          estimate. Direct links are included so you can verify live fares on official portals such
          as IRCTC, RedBus, Google Hotels, and Google Maps before paying.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
          <h3 className="text-base font-display font-bold text-slate-900 dark:text-slate-100">
            Secure architecture
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            AI trip generation runs exclusively on the backend server using environment variables, so
            credentials never reach the browser. Saved itineraries and profile preferences are stored
            per user in Firebase Firestore with strict owner-only access rules.
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
          <h3 className="text-base font-display font-bold text-slate-900 dark:text-slate-100">
            Appearance &amp; accessibility
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Switch between Light and Dark themes anytime for comfortable route planning day or night.
          </p>
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            Switch to {darkMode ? 'Light' : 'Dark'} mode
          </button>
        </div>
      </section>

      <div className="pt-2">
        <button
          type="button"
          onClick={onStartPlanning}
          className="px-6 py-3 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-sm font-semibold cursor-pointer"
        >
          Plan a Trip Now
        </button>
      </div>
    </div>
  );
};
