import React, { useMemo, useState } from 'react';
import { ExternalLink, Navigation, MapPin } from 'lucide-react';
import {
  DESTINATIONS,
  findCityCoordinates,
  googleMapsDirectionsUrl,
  googleMapsSearchUrl,
  haversineDistanceKm,
  INDIAN_HUB_CITIES,
} from '../data/destinations';

interface RouteMapViewProps {
  initialDestination?: string;
  initialOrigin?: string;
  onPlanDestination: (destination: string) => void;
}

// Bounds for clean geographic projection of India
const MIN_LAT = 6.5;
const MAX_LAT = 37.0;
const MIN_LNG = 67.5;
const MAX_LNG = 97.5;
const SVG_W = 520;
const SVG_H = 560;

function project(lat: number, lng: number): { x: number; y: number } {
  const x = ((lng - MIN_LNG) / (MAX_LNG - MIN_LNG)) * (SVG_W - 60) + 30;
  const y = ((MAX_LAT - lat) / (MAX_LAT - MIN_LAT)) * (SVG_H - 60) + 30;
  return { x, y };
}

// Simplified recognizable India mainland contour (lat, lng pairs)
const INDIA_OUTLINE: [number, number][] = [
  [35.5, 74.5], [36.5, 76.5], [34.2, 79.0], [31.5, 78.8], [29.8, 80.5],
  [27.8, 83.2], [26.8, 87.8], [28.0, 88.8], [27.9, 91.8], [28.8, 95.8],
  [27.2, 97.0], [25.0, 95.0], [22.2, 92.8], [24.0, 91.5], [22.0, 88.5],
  [21.4, 86.8], [19.0, 84.8], [16.5, 81.8], [13.2, 80.3], [10.3, 79.9],
  [9.2, 79.1], [8.1, 77.5], [9.8, 76.2], [12.8, 74.8], [15.4, 73.8],
  [19.0, 72.8], [21.5, 72.6], [20.9, 70.3], [22.3, 69.0], [23.8, 68.5],
  [24.8, 71.0], [27.0, 70.2], [30.2, 74.0], [32.7, 74.8], [34.2, 73.9],
  [35.5, 74.5],
];

export const RouteMapView: React.FC<RouteMapViewProps> = ({
  initialDestination,
  initialOrigin,
  onPlanDestination,
}) => {
  const [origin, setOrigin] = useState(initialOrigin || 'Bengaluru');
  const [selectedDestName, setSelectedDestName] = useState(initialDestination || 'Munnar');

  const selectedDest = useMemo(
    () =>
      DESTINATIONS.find((d) => d.name.toLowerCase() === selectedDestName.toLowerCase()) ||
      DESTINATIONS[0],
    [selectedDestName]
  );

  const originCoords = useMemo(() => findCityCoordinates(origin), [origin]);
  const destPoint = project(selectedDest.lat, selectedDest.lng);
  const originPoint = originCoords ? project(originCoords.lat, originCoords.lng) : null;

  const straightLineKm = originCoords
    ? haversineDistanceKm(originCoords.lat, originCoords.lng, selectedDest.lat, selectedDest.lng)
    : null;
  const approxRoadKm = straightLineKm ? Math.round(straightLineKm * 1.28) : null;

  const outlinePath = useMemo(() => {
    return INDIA_OUTLINE.map(([lat, lng], idx) => {
      const p = project(lat, lng);
      return `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    }).join(' ') + ' Z';
  }, []);

  const routePath = useMemo(() => {
    if (!originPoint) return null;
    const midX = (originPoint.x + destPoint.x) / 2;
    const midY = (originPoint.y + destPoint.y) / 2 - 28;
    return `M ${originPoint.x.toFixed(1)} ${originPoint.y.toFixed(1)} Q ${midX.toFixed(
      1
    )} ${midY.toFixed(1)} ${destPoint.x.toFixed(1)} ${destPoint.y.toFixed(1)}`;
  }, [originPoint, destPoint]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 pb-24 space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Interactive India route map
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Click any destination pin to inspect great-circle and approximate road distance, nearby
          attractions, and direct Google Maps turn-by-turn links.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Map Canvas */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Origin city
              </label>
              <select
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              >
                {INDIAN_HUB_CITIES.map((h) => (
                  <option key={h.name} value={h.name}>
                    {h.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Destination
              </label>
              <select
                value={selectedDest.name}
                onChange={(e) => setSelectedDestName(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              >
                {DESTINATIONS.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name} ({d.state})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="w-full aspect-[13/14] max-h-[560px] mx-auto bg-slate-50 dark:bg-slate-950/70 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex items-center justify-center">
            <svg
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              className="w-full h-full"
              role="img"
              aria-label={`Route map from ${origin} to ${selectedDest.name}`}
            >
              {/* India Mainland Silhouette */}
              <path
                d={outlinePath}
                className="fill-slate-200/80 dark:fill-slate-800/90 stroke-slate-400/70 dark:stroke-slate-600"
                strokeWidth={1.5}
              />

              {/* Subtle Latitude/Longitude Graticule */}
              {[10, 15, 20, 25, 30, 35].map((lat) => {
                const { y } = project(lat, 80);
                return (
                  <line
                    key={lat}
                    x1={20}
                    x2={SVG_W - 20}
                    y1={y}
                    y2={y}
                    className="stroke-slate-300/40 dark:stroke-slate-700/30"
                    strokeDasharray="3 4"
                    strokeWidth={0.8}
                  />
                );
              })}

              {/* Route Arc */}
              {routePath && (
                <path
                  d={routePath}
                  fill="none"
                  stroke="#0f766e"
                  strokeWidth={2.5}
                  strokeDasharray="6 4"
                />
              )}

              {/* Origin Pin */}
              {originPoint && (
                <g transform={`translate(${originPoint.x}, ${originPoint.y})`}>
                  <circle r={6} className="fill-slate-900 dark:fill-white stroke-white dark:stroke-slate-900" strokeWidth={2} />
                  <text
                    x={10}
                    y={4}
                    className="fill-slate-900 dark:fill-slate-100 text-[11px] font-semibold"
                  >
                    {origin}
                  </text>
                </g>
              )}

              {/* Destination Pins */}
              {DESTINATIONS.map((dest) => {
                const p = project(dest.lat, dest.lng);
                const isSelected = dest.id === selectedDest.id;
                return (
                  <g
                    key={dest.id}
                    transform={`translate(${p.x}, ${p.y})`}
                    onClick={() => setSelectedDestName(dest.name)}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <circle r={13} fill="#0f766e" fillOpacity={0.22} />
                    )}
                    <circle
                      r={isSelected ? 7 : 4.5}
                      className={
                        isSelected
                          ? 'fill-teal-700 dark:fill-teal-400 stroke-white dark:stroke-slate-950'
                          : 'fill-slate-500 dark:fill-slate-400 stroke-white dark:stroke-slate-950 hover:fill-teal-600'
                      }
                      strokeWidth={1.8}
                    />
                    <text
                      x={isSelected ? 10 : 8}
                      y={3.5}
                      className={`text-[10px] ${
                        isSelected
                          ? 'fill-teal-800 dark:fill-teal-300 font-bold'
                          : 'fill-slate-700 dark:fill-slate-300 font-medium'
                      }`}
                    >
                      {dest.name === 'Kerala Backwaters' ? 'Alleppey' : dest.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Details Sidebar */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {selectedDest.state} · Best season: {selectedDest.bestSeason}
              </p>
              <h2 className="mt-1 text-2xl font-display font-bold text-slate-900 dark:text-slate-100">
                {selectedDest.name}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {selectedDest.tagline}
              </p>
            </div>

            {approxRoadKm !== null && straightLineKm !== null && (
              <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Air / direct distance</p>
                  <p className="mt-0.5 text-lg font-mono font-bold text-slate-900 dark:text-slate-100">
                    {straightLineKm.toLocaleString('en-IN')} km
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Est. road route</p>
                  <p className="mt-0.5 text-lg font-mono font-bold text-teal-700 dark:text-teal-400">
                    ~{approxRoadKm.toLocaleString('en-IN')} km
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2.5">
              <a
                href={googleMapsDirectionsUrl(origin, selectedDest.name)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white"
              >
                <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                Navigate in Google Maps
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => onPlanDestination(selectedDest.name)}
                className="px-4 py-2.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Plan this route
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
            <h3 className="text-base font-display font-bold text-slate-900 dark:text-slate-100 mb-3">
              Nearby attractions
            </h3>
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {selectedDest.nearbyAttractions.map((spot) => (
                <li key={spot.name} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" aria-hidden="true" />
                      {spot.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 pl-5">
                      {spot.type} · ~{spot.distanceKm} km from center
                    </p>
                  </div>
                  <a
                    href={googleMapsSearchUrl(`${spot.name} ${selectedDest.name}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline shrink-0"
                  >
                    Directions
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[11px] text-slate-500 dark:text-slate-400">
              Distances are approximate straight-line and estimated road calculations. Verify live routing and traffic in Google Maps.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
