export type TravelType = 'Solo' | 'Couple' | 'Family' | 'Friends';
export type TravelStyle = 'Budget' | 'Standard' | 'Luxury';
export type TransportMode = 'Bus' | 'Train' | 'Flight' | 'Car' | 'Bike';
export type AccommodationType = 'Hostel' | 'Budget Hotel' | 'Standard Hotel' | 'Luxury Hotel';
export type FoodPreference = 'Vegetarian' | 'Non-Vegetarian' | 'Both';
export type InterestTag =
  | 'Adventure'
  | 'Beaches'
  | 'Mountains'
  | 'Historical Places'
  | 'Temples'
  | 'Nature'
  | 'Shopping';

export type DestinationCategory =
  | 'Hill Stations'
  | 'Beaches'
  | 'Historical'
  | 'Religious'
  | 'Adventure'
  | 'Nature & Wildlife'
  | 'Weekend';

export type AppRoute = 'home' | 'explore' | 'plan' | 'trips' | 'compare' | 'map' | 'about';

export interface PlannerInput {
  startingCity: string;
  destination: string;
  startDate: string;
  days: number;
  travellers: number;
  totalBudgetInr: number;
  travelType: TravelType;
  travelStyle: TravelStyle;
  transportation: TransportMode;
  accommodation: AccommodationType;
  foodPreference: FoodPreference;
  interests: InterestTag[];
}

export interface BudgetBreakdown {
  transportation: number;
  accommodation: number;
  food: number;
  sightseeing: number;
  localTransport: number;
  shopping: number;
  emergency: number;
}

export interface ItinerarySlot {
  timeOfDay: 'Morning' | 'Afternoon' | 'Evening';
  activity: string;
  place: string;
  duration: string;
  estimatedCostInr: number;
  foodSuggestion?: string;
}

export interface ItineraryDay {
  day: number;
  theme: string;
  slots: ItinerarySlot[];
  dailyEstimatedInr: number;
  placesToVisit: string[];
  foodHighlights: string[];
}

export interface StayRecommendation {
  name: string;
  area: string;
  tier: string;
  estimatedPerNightRangeInr: string;
  whyGoodValue: string;
  bookingSearchUrl: string;
}

export interface TransportOption {
  mode: string;
  routeHint: string;
  estimatedDuration: string;
  estimatedOneWayPerPersonInr: string;
  bookingHint: string;
  bookingUrl: string;
}

export interface AlternativeDestination {
  name: string;
  state: string;
  estimatedSavingsInr: number;
  reason: string;
}

export interface GeneratedTripPlan {
  title: string;
  startingCity: string;
  destination: string;
  startDate: string;
  days: number;
  travellers: number;
  totalBudgetInr: number;
  estimatedTotalInr: number;
  costPerPersonInr: number;
  remainingBudgetInr: number;
  isBudgetExceeded: boolean;
  travelType: TravelType;
  travelStyle: TravelStyle;
  transportation: TransportMode;
  accommodation: AccommodationType;
  foodPreference: FoodPreference;
  interests: InterestTag[];
  aiSummary: string;
  budgetAssessment: string;
  bestTimeToVisit: string;
  priceDisclaimer: string;
  budgetBreakdown: BudgetBreakdown;
  itineraryDays: ItineraryDay[];
  stayRecommendations: StayRecommendation[];
  transportOptions: TransportOption[];
  alternativeDestinations: AlternativeDestination[];
  moneySavingTips: string[];
}

export interface SavedTrip extends GeneratedTripPlan {
  id: string;
  userId: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
  isSample?: boolean;
}

export interface ComparisonResult {
  destinationA: string;
  destinationB: string;
  winnerForBudget: string;
  summary: string;
  metrics: {
    label: string;
    valueA: string;
    valueB: string;
    advantage: 'A' | 'B' | 'Tie';
  }[];
  estimatedTotalAInr: number;
  estimatedTotalBInr: number;
  bestForA: string;
  bestForB: string;
  priceDisclaimer: string;
}

export interface DestinationInfo {
  id: string;
  name: string;
  state: string;
  categories: DestinationCategory[];
  tagline: string;
  bestSeason: string;
  idealDays: number;
  estimatedDailyPerPersonInr: {
    budget: number;
    standard: number;
    luxury: number;
  };
  lat: number;
  lng: number;
  imageUrl?: string;
  accentGradient: string;
  highlights: string[];
  nearbyAttractions: {
    name: string;
    distanceKm: number;
    type: string;
  }[];
  nearestHub: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  homeCity: string;
  preferredStyle: TravelStyle;
  foodPreference: FoodPreference;
}
