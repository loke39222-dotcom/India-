import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { AboutView } from './components/AboutView';
import { CompareView } from './components/CompareView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExploreView } from './components/ExploreView';
import { HomeView } from './components/HomeView';
import { MyTripsView } from './components/MyTripsView';
import { Navbar } from './components/Navbar';
import { PlannerView } from './components/PlannerView';
import { PosterLayerStudio } from './components/PosterLayerStudio';
import { ProfileModal } from './components/ProfileModal';
import { RouteMapView } from './components/RouteMapView';
import { TripResultView } from './components/TripResultView';
import { SAMPLE_TRIPS } from './data/destinations';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testFirestoreConnection,
} from './lib/firebase';
import type {
  AppRoute,
  FoodPreference,
  GeneratedTripPlan,
  SavedTrip,
  TravelStyle,
  UserProfile,
} from './types/travel';

function makeTripId(): string {
  return `trip_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>('home');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('tb-theme') === 'dark';
    } catch {
      return false;
    }
  });

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [showProfile, setShowProfile] = useState(false);

  const [savedTrips, setSavedTrips] = useState<SavedTrip[]>([]);
  const [loadingTrips, setLoadingTrips] = useState(false);
  const [savingTrip, setSavingTrip] = useState(false);

  const [plannerDest, setPlannerDest] = useState<string>('Munnar');
  const [mapDest, setMapDest] = useState<string>('Munnar');
  const [mapOrigin, setMapOrigin] = useState<string>('Bengaluru');
  const [activeTrip, setActiveTrip] = useState<SavedTrip | null>(null);
  const [editingTrip, setEditingTrip] = useState<SavedTrip | null>(null);
  const [posterTrip, setPosterTrip] = useState<SavedTrip | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  // Sync Tailwind v4 class-based dark mode on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem('tb-theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage quota
    }
  }, [darkMode]);

  // Startup Firestore connectivity test
  useEffect(() => {
    testFirestoreConnection();
  }, []);

  // Firebase Auth readiness gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (!currentUser) {
        setProfile(null);
        setSavedTrips([]);
        return;
      }

      // Load or bootstrap private user profile
      const profileRef = doc(db, 'users', currentUser.uid);
      try {
        const snap = await getDoc(profileRef);
        if (snap.exists()) {
          const data = snap.data();
          setProfile({
            uid: currentUser.uid,
            displayName: String(data.displayName || currentUser.displayName || 'Traveller'),
            email: String(data.email || currentUser.email || ''),
            photoURL: data.photoURL ? String(data.photoURL) : undefined,
            homeCity: String(data.homeCity || 'Bengaluru'),
            preferredStyle: (data.preferredStyle as TravelStyle) || 'Standard',
            foodPreference: (data.foodPreference as FoodPreference) || 'Both',
          });
        } else {
          const initial: UserProfile = {
            uid: currentUser.uid,
            displayName: (currentUser.displayName || 'Traveller').slice(0, 100),
            email: (currentUser.email || '').slice(0, 160),
            photoURL: currentUser.photoURL?.slice(0, 500),
            homeCity: 'Bengaluru',
            preferredStyle: 'Standard',
            foodPreference: 'Both',
          };
          await setDoc(profileRef, {
            ...initial,
            photoURL: initial.photoURL || '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setProfile(initial);
        }
      } catch (error) {
        try {
          handleFirestoreError(error, OperationType.GET, `users/${currentUser.uid}`);
        } catch {
          // Keep UI running gracefully
        }
      }

      // Load user's saved trips (bounded list query)
      setLoadingTrips(true);
      try {
        const q = query(
          collection(db, 'trips'),
          where('userId', '==', currentUser.uid),
          limit(50)
        );
        const snap = await getDocs(q);
        const loaded: SavedTrip[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            ...(data as SavedTrip),
            id: d.id,
            remainingBudgetInr: Number(data.totalBudgetInr) - Number(data.estimatedTotalInr),
          };
        });
        setSavedTrips(loaded);
      } catch (error) {
        try {
          handleFirestoreError(error, OperationType.LIST, 'trips');
        } catch {
          showNotice('Could not load saved trips right now.');
        }
      } finally {
        setLoadingTrips(false);
      }
    });

    return unsubscribe;
  }, []);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showNotice('Signed in with Google.');
    } catch {
      showNotice('Sign-in was cancelled or blocked.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setShowProfile(false);
    showNotice('Signed out.');
  };

  const handleSaveProfile = async (updates: {
    displayName: string;
    homeCity: string;
    preferredStyle: TravelStyle;
    foodPreference: FoodPreference;
  }) => {
    if (!user) return;
    const ref = doc(db, 'users', user.uid);
    try {
      await updateDoc(ref, {
        ...updates,
        updatedAt: serverTimestamp(),
      });
      setProfile((prev) =>
        prev ? { ...prev, ...updates } : { uid: user.uid, email: user.email || '', ...updates }
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  const handleSaveTrip = async (notes?: string) => {
    if (!activeTrip) return;
    if (!user) {
      showNotice('Please sign in with Google to save trips.');
      await handleSignIn();
      return;
    }

    setSavingTrip(true);
    const isExistingUserTrip =
      !activeTrip.isSample && savedTrips.some((t) => t.id === activeTrip.id);
    const tripId = isExistingUserTrip ? activeTrip.id : makeTripId();
    const tripRef = doc(db, 'trips', tripId);

    const cleanPayload = {
      userId: user.uid,
      title: activeTrip.title.slice(0, 140),
      startingCity: activeTrip.startingCity.slice(0, 80),
      destination: activeTrip.destination.slice(0, 80),
      startDate: activeTrip.startDate,
      days: activeTrip.days,
      travellers: activeTrip.travellers,
      totalBudgetInr: activeTrip.totalBudgetInr,
      estimatedTotalInr: activeTrip.estimatedTotalInr,
      costPerPersonInr: activeTrip.costPerPersonInr,
      travelType: activeTrip.travelType,
      travelStyle: activeTrip.travelStyle,
      transportation: activeTrip.transportation,
      accommodation: activeTrip.accommodation,
      foodPreference: activeTrip.foodPreference,
      interests: activeTrip.interests.slice(0, 7),
      aiSummary: activeTrip.aiSummary.slice(0, 1200),
      notes: (notes ?? activeTrip.notes ?? '').slice(0, 2000),
      isBudgetExceeded: activeTrip.isBudgetExceeded,
      budgetBreakdown: activeTrip.budgetBreakdown,
      itineraryDays: activeTrip.itineraryDays.slice(0, 30),
      stayRecommendations: (activeTrip.stayRecommendations || []).slice(0, 8),
      transportOptions: (activeTrip.transportOptions || []).slice(0, 6),
      alternativeDestinations: (activeTrip.alternativeDestinations || []).slice(0, 6),
      moneySavingTips: (activeTrip.moneySavingTips || []).slice(0, 10),
    };

    try {
      if (isExistingUserTrip) {
        await updateDoc(tripRef, {
          ...cleanPayload,
          updatedAt: serverTimestamp(),
        });
        setSavedTrips((prev) =>
          prev.map((t) => (t.id === tripId ? { ...activeTrip, ...cleanPayload, id: tripId } : t))
        );
        setActiveTrip({ ...activeTrip, ...cleanPayload, id: tripId });
        showNotice('Trip updated in your account.');
      } else {
        await setDoc(tripRef, {
          ...cleanPayload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        const savedRecord: SavedTrip = {
          ...activeTrip,
          ...cleanPayload,
          id: tripId,
          isSample: false,
        };
        setSavedTrips((prev) => [savedRecord, ...prev]);
        setActiveTrip(savedRecord);
        showNotice('Trip saved to My Trips.');
      }
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.WRITE, `trips/${tripId}`);
      } catch {
        showNotice('Could not save trip. Ensure your Google account email is verified.');
      }
    } finally {
      setSavingTrip(false);
    }
  };

  const handleDeleteTrip = async (tripId: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'trips', tripId));
      setSavedTrips((prev) => prev.filter((t) => t.id !== tripId));
      if (activeTrip?.id === tripId) {
        setActiveTrip(null);
      }
      showNotice('Trip removed.');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, `trips/${tripId}`);
      } catch {
        showNotice('Could not delete trip.');
      }
    }
  };

  const handlePlanGenerated = (plan: GeneratedTripPlan) => {
    const newTrip: SavedTrip = {
      ...plan,
      id: editingTrip && !editingTrip.isSample ? editingTrip.id : makeTripId(),
      userId: user?.uid || 'guest',
      isSample: false,
    };
    setActiveTrip(newTrip);
    setEditingTrip(null);
    setRoute('plan');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openDestinationPlanner = (destName: string) => {
    setPlannerDest(destName);
    setActiveTrip(null);
    setEditingTrip(null);
    setRoute('plan');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openRouteMap = (destName: string, originName?: string) => {
    setMapDest(destName);
    if (originName) setMapOrigin(originName);
    setRoute('map');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigate = (nextRoute: AppRoute) => {
    if (nextRoute === 'plan' && route !== 'plan') {
      setActiveTrip(null);
      setEditingTrip(null);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isCurrentTripSaved = Boolean(
    activeTrip && !activeTrip.isSample && savedTrips.some((t) => t.id === activeTrip.id)
  );

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
        <Navbar
          activeRoute={route}
          onNavigate={navigate}
          user={authReady ? user : null}
          onSignIn={handleSignIn}
          onOpenProfile={() => setShowProfile(true)}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
        />

        <main className="flex-1">
          {route === 'home' && (
            <HomeView
              onNavigate={navigate}
              onPlanDestination={openDestinationPlanner}
              onInspectSample={() => {
                setActiveTrip(SAMPLE_TRIPS[0]);
                setRoute('plan');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode((d) => !d)}
            />
          )}

          {route === 'explore' && (
            <ExploreView
              onPlanDestination={openDestinationPlanner}
              onShowOnMap={(dest) => openRouteMap(dest, profile?.homeCity || 'Bengaluru')}
              onOpenCompare={() => navigate('compare')}
            />
          )}

          {route === 'plan' &&
            (activeTrip ? (
              <TripResultView
                trip={activeTrip}
                isSaved={isCurrentTripSaved}
                saving={savingTrip}
                onSave={handleSaveTrip}
                onEditPlan={() => {
                  setEditingTrip(activeTrip);
                  setActiveTrip(null);
                }}
                onNewPlan={() => {
                  setEditingTrip(null);
                  setActiveTrip(null);
                }}
                onOpenMap={openRouteMap}
                onOpenPoster={(t) => setPosterTrip(t)}
                onPlanAlternative={openDestinationPlanner}
              />
            ) : (
              <PlannerView
                initialDestination={plannerDest}
                initialHomeCity={profile?.homeCity || 'Bengaluru'}
                editingTrip={editingTrip}
                onPlanGenerated={handlePlanGenerated}
                onCancelEdit={() => {
                  if (editingTrip) {
                    setActiveTrip(editingTrip);
                    setEditingTrip(null);
                  }
                }}
                onOpenSample={() => setActiveTrip(SAMPLE_TRIPS[0])}
              />
            ))}

          {route === 'trips' && (
            <MyTripsView
              user={user}
              trips={savedTrips}
              loading={loadingTrips}
              onSignIn={handleSignIn}
              onOpenTrip={(t) => {
                setActiveTrip(t);
                setRoute('plan');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onDeleteTrip={handleDeleteTrip}
              onStartNewPlan={() => navigate('plan')}
            />
          )}

          {route === 'compare' && (
            <CompareView onPlanDestination={openDestinationPlanner} />
          )}

          {route === 'map' && (
            <RouteMapView
              initialDestination={mapDest}
              initialOrigin={mapOrigin}
              onPlanDestination={openDestinationPlanner}
            />
          )}

          {route === 'about' && (
            <AboutView
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode((d) => !d)}
              onStartPlanning={() => navigate('plan')}
            />
          )}
        </main>

        {/* Quiet Footer */}
        <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 pb-20 md:pb-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
            <div>
              <p className="font-display font-bold text-sm text-slate-900 dark:text-slate-100">
                TripBudget India
              </p>
              <p className="mt-0.5">
                Indicative INR travel planning estimates. Verify live fares on official portals before booking.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <button type="button" onClick={() => navigate('explore')} className="hover:underline cursor-pointer">
                Explore
              </button>
              <button type="button" onClick={() => navigate('compare')} className="hover:underline cursor-pointer">
                Compare
              </button>
              <button type="button" onClick={() => navigate('map')} className="hover:underline cursor-pointer">
                Route Map
              </button>
              <button type="button" onClick={() => navigate('about')} className="hover:underline cursor-pointer">
                About
              </button>
              <button
                type="button"
                onClick={() => setDarkMode((d) => !d)}
                className="hover:underline cursor-pointer"
              >
                {darkMode ? 'Light mode' : 'Dark mode'}
              </button>
            </div>
          </div>
        </footer>

        {showProfile && user && (
          <ProfileModal
            user={user}
            profile={profile}
            savedCount={savedTrips.length}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode((d) => !d)}
            onSaveProfile={handleSaveProfile}
            onSignOut={handleSignOut}
            onClose={() => setShowProfile(false)}
          />
        )}

        {posterTrip && (
          <PosterLayerStudio trip={posterTrip} onClose={() => setPosterTrip(null)} />
        )}

        {toast && (
          <div className="fixed bottom-20 md:bottom-6 right-4 z-50 px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold shadow-lg">
            {toast}
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
