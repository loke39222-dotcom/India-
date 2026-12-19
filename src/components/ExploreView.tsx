import React, { useMemo, useState } from 'react';
import { Map as MapIcon, Scale, Search } from 'lucide-react';
import { DESTINATIONS } from '../data/destinations';
import { formatInr } from '../lib/format';
import type { DestinationCategory, DestinationInfo } from '../types/travel';

interface ExploreViewProps {
  onPlanDestination: (name: string) => void;
  onShowOnMap: (destination: string) => void;
  onOpenCompare: () => void;
}

const CATEGORIES: ('All' | DestinationCategory)[] = [
  'All',
  'Hill Stations',
  'Beaches',
  'Historical',
  'Religious',
  'Adventure',
  'Nature & Wildlife',
  'Weekend',
];

export const ExploreView: React.FC<ExploreViewProps> = ({
  onPlanDestination,
  onShowOnMap,
  onOpenCompare,
}) => {
  const [category, setCategory] = useState<'All' | DestinationCategory>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DESTINATIONS.filter((dest) => {
      const catMatch = category === 'All' || dest.categories.includes(category);
      const textMatch =
        !q ||
        dest.name.toLowerCase().includes(q) ||
        dest.state.toLowerCase().includes(q) ||
        dest.highlights.some((h) => h.toLowerCase().includes(q));
      return catMatch && textMatch;
    });
  }, [category, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 pb-24 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Explore India
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Browse 13 curated Indian destinations by category, season, and daily budget range.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onOpenCompare}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <Scale className="w-3.5 h-3.5" aria-hidden="true" />
            Compare two cities
          </button>
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search destination or state..."
              aria-label="Search destinations"
              className="pl-9 pr-3.5 py-2 text-sm rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600 w-60"
            />
          </div>
        </div>
      </div>

      {/* Category Filter Segmented Controls */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-fit max-w-full">
        {CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No destinations matched your filter. Try clearing the search term or choosing All.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((dest) => (
            <ExploreCard
              key={dest.id}
              dest={dest}
              onPlan={() => onPlanDestination(dest.name)}
              onMap={() => onShowOnMap(dest.name)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const ExploreCard: React.FC<{
  dest: DestinationInfo;
  onPlan: () => void;
  onMap: () => void;
}> = ({ dest, onPlan, onMap }) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col">
      <div className={`relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br ${dest.accentGradient}`}>
        {dest.imageUrl && !imgFailed ? (
          <img
            src={dest.imageUrl}
            alt={`${dest.name}, ${dest.state}`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full p-6 flex flex-col justify-between text-white">
            <span className="text-xs font-mono opacity-75">
              {dest.lat.toFixed(2)}°N, {dest.lng.toFixed(2)}°E
            </span>
            <div>
              <p className="text-xs opacity-80">{dest.state}</p>
              <p className="text-2xl font-display font-bold">{dest.name}</p>
            </div>
          </div>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="text-xs text-slate-500 dark:text-slate-400">
          {dest.state} · {dest.bestSeason} · {dest.idealDays} days
        </div>
        <h2 className="mt-1 text-lg font-display font-bold text-slate-900 dark:text-slate-100">
          {dest.name}
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          {dest.tagline}
        </p>
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-slate-700 dark:text-slate-300">Highlights: </span>
          {dest.highlights.slice(0, 3).join(', ')}
        </p>

        <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="text-xs">
            <span className="text-slate-500 dark:text-slate-400 block">Budget / Standard</span>
            <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
              {formatInr(dest.estimatedDailyPerPersonInr.budget)}–{formatInr(dest.estimatedDailyPerPersonInr.standard)}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onMap}
              aria-label={`View ${dest.name} on map`}
              className="p-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <MapIcon className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onPlan}
              className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white cursor-pointer whitespace-nowrap"
            >
              Plan trip
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
