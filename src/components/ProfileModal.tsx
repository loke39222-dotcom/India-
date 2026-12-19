import React, { useState } from 'react';
import { LogOut, Moon, Sun, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { FoodPreference, TravelStyle, UserProfile } from '../types/travel';

interface ProfileModalProps {
  user: User;
  profile: UserProfile | null;
  savedCount: number;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onSaveProfile: (updates: {
    displayName: string;
    homeCity: string;
    preferredStyle: TravelStyle;
    foodPreference: FoodPreference;
  }) => Promise<void>;
  onSignOut: () => void;
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  user,
  profile,
  savedCount,
  darkMode,
  onToggleDarkMode,
  onSaveProfile,
  onSignOut,
  onClose,
}) => {
  const [displayName, setDisplayName] = useState(
    profile?.displayName || user.displayName || 'Traveller'
  );
  const [homeCity, setHomeCity] = useState(profile?.homeCity || 'Bengaluru');
  const [preferredStyle, setPreferredStyle] = useState<TravelStyle>(
    profile?.preferredStyle || 'Standard'
  );
  const [foodPreference, setFoodPreference] = useState<FoodPreference>(
    profile?.foodPreference || 'Both'
  );
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedOk(false);
    try {
      await onSaveProfile({
        displayName: displayName.trim().slice(0, 100) || 'Traveller',
        homeCity: homeCity.trim().slice(0, 80),
        preferredStyle,
        foodPreference,
      });
      setSavedOk(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="User profile"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-display font-bold text-slate-900 dark:text-slate-100">
              Traveller profile
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {user.email} · {savedCount} saved trip(s)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile dialog"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Display name
            </label>
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Default starting city
            </label>
            <input
              value={homeCity}
              onChange={(e) => setHomeCity(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Travel style
              </label>
              <select
                value={preferredStyle}
                onChange={(e) => setPreferredStyle(e.target.value as TravelStyle)}
                className="w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              >
                <option value="Budget">Budget</option>
                <option value="Standard">Standard</option>
                <option value="Luxury">Luxury</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Food preference
              </label>
              <select
                value={foodPreference}
                onChange={(e) => setFoodPreference(e.target.value as FoodPreference)}
                className="w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              >
                <option value="Vegetarian">Vegetarian</option>
                <option value="Non-Vegetarian">Non-Vegetarian</option>
                <option value="Both">Both</option>
              </select>
            </div>
          </div>

          {savedOk && (
            <p className="text-xs text-teal-700 dark:text-teal-400 font-medium">
              Preferences saved to your profile.
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 text-sm font-semibold rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save preferences'}
          </button>
        </form>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:underline cursor-pointer"
          >
            {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            {darkMode ? 'Light mode' : 'Dark mode'}
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400 hover:underline cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
};
