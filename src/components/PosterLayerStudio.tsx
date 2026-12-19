import React, { useMemo, useState } from 'react';
import DOMPurify from 'dompurify';
import { ArrowDown, ArrowUp, Download, Eye, EyeOff, X } from 'lucide-react';
import { formatInr } from '../lib/format';
import type { SavedTrip } from '../types/travel';

interface PosterLayerStudioProps {
  trip: SavedTrip;
  onClose: () => void;
}

interface LayerDef {
  id: 'sky' | 'landscape' | 'route' | 'copy' | 'budgetBadge';
  label: string;
  visible: boolean;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const PosterLayerStudio: React.FC<PosterLayerStudioProps> = ({ trip, onClose }) => {
  const [headline, setHeadline] = useState(trip.destination.toUpperCase());
  const [subtitle, setSubtitle] = useState(
    `${trip.startingCity} → ${trip.destination} · ${trip.days} Days`
  );
  const [footerNote, setFooterNote] = useState(
    `Est. ${formatInr(trip.costPerPersonInr)} / person · ${trip.startDate}`
  );
  const [primaryColor, setPrimaryColor] = useState('#0f766e');
  const [skyColor, setSkyColor] = useState('#0f172a');
  const [accentColor, setAccentColor] = useState('#d97706');

  const [layers, setLayers] = useState<LayerDef[]>([
    { id: 'sky', label: 'Backdrop Gradient', visible: true },
    { id: 'landscape', label: 'Horizon Silhouettes', visible: true },
    { id: 'route', label: 'Route Arc & Pins', visible: true },
    { id: 'copy', label: 'Destination Title', visible: true },
    { id: 'budgetBadge', label: 'Budget Stamp Line', visible: true },
  ]);

  const toggleLayer = (id: LayerDef['id']) => {
    setLayers((prev) => prev.map((l) => (l.id === id ? { ...l, visible: !l.visible } : l)));
  };

  const moveLayer = (index: number, direction: -1 | 1) => {
    setLayers((prev) => {
      const next = [...prev];
      const target = index + direction;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const rawSvg = useMemo(() => {
    const blocks: Record<LayerDef['id'], string> = {
      sky: `<g id="layer-sky">
        <defs>
          <linearGradient id="bgGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${escapeXml(skyColor)}" />
            <stop offset="100%" stop-color="${escapeXml(primaryColor)}" />
          </linearGradient>
        </defs>
        <rect width="600" height="800" fill="url(#bgGrad)" />
        <circle cx="445" cy="195" r="76" fill="${escapeXml(accentColor)}" fill-opacity="0.88" />
      </g>`,
      landscape: `<g id="layer-landscape">
        <path d="M0 540 L120 430 L240 500 L370 390 L490 480 L600 420 L600 800 L0 800 Z" fill="#0f172a" fill-opacity="0.38" />
        <path d="M0 610 L145 530 L295 585 L430 510 L600 565 L600 800 L0 800 Z" fill="#020617" fill-opacity="0.62" />
      </g>`,
      route: `<g id="layer-route">
        <path d="M110 340 Q 300 220 470 315" fill="none" stroke="#f8fafc" stroke-width="3" stroke-dasharray="8 8" stroke-opacity="0.9" />
        <circle cx="110" cy="340" r="8" fill="#f8fafc" />
        <circle cx="470" cy="315" r="10" fill="${escapeXml(accentColor)}" stroke="#f8fafc" stroke-width="3" />
      </g>`,
      copy: `<g id="layer-copy">
        <text x="48" y="128" fill="#e2e8f0" font-family="DM Sans, sans-serif" font-size="16" letter-spacing="4">TRIPBUDGET INDIA</text>
        <text x="48" y="695" fill="#ffffff" font-family="Plus Jakarta Sans, sans-serif" font-size="48" font-weight="800">${escapeXml(headline.slice(0, 22))}</text>
        <text x="48" y="732" fill="#cbd5e1" font-family="DM Sans, sans-serif" font-size="18">${escapeXml(subtitle.slice(0, 48))}</text>
      </g>`,
      budgetBadge: `<g id="layer-budget">
        <line x1="48" y1="752" x2="552" y2="752" stroke="#f8fafc" stroke-opacity="0.3" stroke-width="1" />
        <text x="48" y="776" fill="#f8fafc" font-family="JetBrains Mono, monospace" font-size="13">${escapeXml(footerNote.slice(0, 56))}</text>
      </g>`,
    };

    const body = layers
      .filter((l) => l.visible)
      .map((l) => blocks[l.id])
      .join('\n');

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="600" height="800">${body}</svg>`;
  }, [layers, headline, subtitle, footerNote, primaryColor, skyColor, accentColor]);

  const sanitizedSvg = useMemo(
    () => DOMPurify.sanitize(rawSvg, { USE_PROFILES: { svg: true } }),
    [rawSvg]
  );

  const handleDownloadSvg = () => {
    const blob = new Blob([sanitizedSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tripbudget-${trip.destination.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-poster.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Editable trip poster layers"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-5xl w-full max-h-[92vh] overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
        {/* Live Preview */}
        <div className="lg:col-span-6 p-6 bg-slate-100 dark:bg-slate-950 flex items-center justify-center border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800">
          <div
            className="w-full max-w-[360px] aspect-[3/4] rounded-xl overflow-hidden shadow-lg [&_svg]:w-full [&_svg]:h-full"
            dangerouslySetInnerHTML={{ __html: sanitizedSvg }}
          />
        </div>

        {/* Layer Controls */}
        <div className="lg:col-span-6 p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-display font-bold text-slate-900 dark:text-slate-100">
                Editable trip poster layers
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Toggle, reorder, restyle, and edit text copy live, then export as a clean SVG.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close poster studio"
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Headline text
              <input
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="mt-1 w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              />
            </label>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Route subtitle
              <input
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="mt-1 w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              />
            </label>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Budget line
              <input
                value={footerNote}
                onChange={(e) => setFooterNote(e.target.value)}
                className="mt-1 w-full px-3 py-2 text-sm font-mono rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Sky
              <input
                type="color"
                value={skyColor}
                onChange={(e) => setSkyColor(e.target.value)}
                className="mt-1 w-full h-9 rounded border border-slate-300 dark:border-slate-700 cursor-pointer"
              />
            </label>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Primary
              <input
                type="color"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="mt-1 w-full h-9 rounded border border-slate-300 dark:border-slate-700 cursor-pointer"
              />
            </label>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Accent
              <input
                type="color"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                className="mt-1 w-full h-9 rounded border border-slate-300 dark:border-slate-700 cursor-pointer"
              />
            </label>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              SVG layers (bottom to top)
            </p>
            <ul className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl">
              {layers.map((layer, index) => (
                <li
                  key={layer.id}
                  className="px-3 py-2 flex items-center justify-between gap-2 text-xs text-slate-800 dark:text-slate-200"
                >
                  <button
                    type="button"
                    onClick={() => toggleLayer(layer.id)}
                    className="inline-flex items-center gap-2 cursor-pointer"
                  >
                    {layer.visible ? (
                      <Eye className="w-3.5 h-3.5 text-teal-600" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                    )}
                    <span className={layer.visible ? '' : 'line-through text-slate-400'}>
                      {layer.label}
                    </span>
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => moveLayer(index, -1)}
                      aria-label={`Move ${layer.label} down`}
                      className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={index === layers.length - 1}
                      onClick={() => moveLayer(index, 1)}
                      aria-label={`Move ${layer.label} up`}
                      className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer"
            >
              Done
            </button>
            <button
              type="button"
              onClick={handleDownloadSvg}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export .svg
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
