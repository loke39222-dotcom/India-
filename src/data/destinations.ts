import type { DestinationInfo, SavedTrip } from '../types/travel';

export const HERO_IMAGE_URL = '/src/assets/images/hero_india_landscape_1797691549191.jpg';

export const INDIAN_HUB_CITIES: { name: string; lat: number; lng: number }[] = [
  { name: 'Bengaluru', lat: 12.9716, lng: 77.5946 },
  { name: 'Chennai', lat: 13.0827, lng: 80.2707 },
  { name: 'Delhi', lat: 28.6139, lng: 77.209 },
  { name: 'Mumbai', lat: 19.076, lng: 72.8777 },
  { name: 'Hyderabad', lat: 17.385, lng: 78.4867 },
  { name: 'Kolkata', lat: 22.5726, lng: 88.3639 },
  { name: 'Kochi', lat: 9.9312, lng: 76.2673 },
  { name: 'Pune', lat: 18.5204, lng: 73.8567 },
  { name: 'Ahmedabad', lat: 23.0225, lng: 72.5714 },
  { name: 'Coimbatore', lat: 11.0168, lng: 76.9558 },
];

export const DESTINATIONS: DestinationInfo[] = [
  {
    id: 'munnar',
    name: 'Munnar',
    state: 'Kerala',
    categories: ['Hill Stations', 'Nature & Wildlife', 'Weekend'],
    tagline: 'Emerald tea ridges, shola cloud forests, and cool Western Ghats air.',
    bestSeason: 'Sep – Mar',
    idealDays: 3,
    estimatedDailyPerPersonInr: { budget: 1800, standard: 3800, luxury: 9500 },
    lat: 10.0889,
    lng: 77.0595,
    imageUrl: '/src/assets/images/dest_munnar_tea_1797691549238.jpg',
    accentGradient: 'from-emerald-800 via-teal-900 to-slate-900',
    highlights: ['Eravikulam National Park', 'Mattupetty Dam', 'Kolukkumalai Sunrise', 'KDHP Tea Museum'],
    nearbyAttractions: [
      { name: 'Echo Point', distanceKm: 15, type: 'Viewpoint' },
      { name: 'Top Station', distanceKm: 32, type: 'Hilltop' },
      { name: 'Attukad Waterfalls', distanceKm: 9, type: 'Waterfall' },
      { name: 'Chinnar Wildlife Sanctuary', distanceKm: 56, type: 'Wildlife' },
    ],
    nearestHub: 'Kochi',
  },
  {
    id: 'goa',
    name: 'Goa',
    state: 'Goa',
    categories: ['Beaches', 'Adventure', 'Weekend'],
    tagline: 'Palm-fringed Konkan coves, Indo-Portuguese lanes, and relaxed coastal cafes.',
    bestSeason: 'Nov – Feb',
    idealDays: 4,
    estimatedDailyPerPersonInr: { budget: 2200, standard: 4800, luxury: 13500 },
    lat: 15.2993,
    lng: 74.124,
    imageUrl: '/src/assets/images/dest_goa_beach_1797691550993.jpg',
    accentGradient: 'from-amber-700 via-orange-900 to-slate-900',
    highlights: ['Palolem & Agonda Coves', 'Old Goa Churches', 'Chapora Fort', 'Fontainhas Quarter'],
    nearbyAttractions: [
      { name: 'Dudhsagar Falls', distanceKm: 60, type: 'Waterfall' },
      { name: 'Divar Island', distanceKm: 12, type: 'Heritage' },
      { name: 'Cabo de Rama Fort', distanceKm: 38, type: 'Fort' },
      { name: 'Salim Ali Bird Sanctuary', distanceKm: 10, type: 'Wildlife' },
    ],
    nearestHub: 'Mumbai',
  },
  {
    id: 'manali',
    name: 'Manali',
    state: 'Himachal Pradesh',
    categories: ['Hill Stations', 'Adventure', 'Nature & Wildlife'],
    tagline: 'Glacial valleys, cedar trails, and gateway passes into the high Himalaya.',
    bestSeason: 'Oct – Jun',
    idealDays: 4,
    estimatedDailyPerPersonInr: { budget: 1900, standard: 4200, luxury: 11000 },
    lat: 32.2432,
    lng: 77.1892,
    imageUrl: '/src/assets/images/dest_manali_valley_1797691551013.jpg',
    accentGradient: 'from-sky-800 via-slate-800 to-slate-950',
    highlights: ['Solang Valley', 'Hadimba Devi Temple', 'Old Manali Cafes', 'Atal Tunnel Drive'],
    nearbyAttractions: [
      { name: 'Sissu Lake', distanceKm: 39, type: 'Alpine Lake' },
      { name: 'Naggar Castle', distanceKm: 21, type: 'Heritage' },
      { name: 'Jogini Waterfall', distanceKm: 4, type: 'Trek' },
      { name: 'Rohtang Pass', distanceKm: 51, type: 'Mountain Pass' },
    ],
    nearestHub: 'Delhi',
  },
  {
    id: 'jaipur',
    name: 'Jaipur',
    state: 'Rajasthan',
    categories: ['Historical', 'Weekend', 'Religious'],
    tagline: 'Sandstone hill forts, astronomical observatories, and vibrant walled bazaars.',
    bestSeason: 'Oct – Mar',
    idealDays: 3,
    estimatedDailyPerPersonInr: { budget: 1700, standard: 3900, luxury: 12000 },
    lat: 26.9124,
    lng: 75.7873,
    imageUrl: '/src/assets/images/dest_jaipur_fort_1797691552576.jpg',
    accentGradient: 'from-amber-800 via-stone-800 to-slate-950',
    highlights: ['Amer Fort', 'Hawa Mahal', 'Jantar Mantar', 'Nahargarh Sunset'],
    nearbyAttractions: [
      { name: 'Jal Mahal', distanceKm: 7, type: 'Palace' },
      { name: 'Galtaji Temple', distanceKm: 10, type: 'Temple' },
      { name: 'Chand Baori Stepwell', distanceKm: 92, type: 'Heritage' },
      { name: 'Sambhar Salt Lake', distanceKm: 80, type: 'Nature' },
    ],
    nearestHub: 'Delhi',
  },
  {
    id: 'varanasi',
    name: 'Varanasi',
    state: 'Uttar Pradesh',
    categories: ['Religious', 'Historical'],
    tagline: 'Ancient sandstone ghats, dawn river boats, and timeless spiritual heritage.',
    bestSeason: 'Oct – Mar',
    idealDays: 3,
    estimatedDailyPerPersonInr: { budget: 1400, standard: 3200, luxury: 9000 },
    lat: 25.3176,
    lng: 82.9739,
    imageUrl: '/src/assets/images/dest_varanasi_ghats_1797691549103.jpg',
    accentGradient: 'from-orange-900 via-stone-800 to-slate-950',
    highlights: ['Dashashwamedh Ghat', 'Kashi Vishwanath Corridor', 'Sunrise Boat Ride', 'Sarnath'],
    nearbyAttractions: [
      { name: 'Sarnath Stupa', distanceKm: 10, type: 'Heritage' },
      { name: 'Ramnagar Fort', distanceKm: 14, type: 'Fort' },
      { name: 'Assi Ghat', distanceKm: 3, type: 'Ghat' },
      { name: 'Chunar Fort', distanceKm: 42, type: 'Fort' },
    ],
    nearestHub: 'Kolkata',
  },
  {
    id: 'ooty',
    name: 'Ooty',
    state: 'Tamil Nadu',
    categories: ['Hill Stations', 'Nature & Wildlife', 'Weekend'],
    tagline: 'Nilgiri mountain railway, botanical gardens, and misty eucalyptus slopes.',
    bestSeason: 'Oct – May',
    idealDays: 3,
    estimatedDailyPerPersonInr: { budget: 1600, standard: 3400, luxury: 8500 },
    lat: 11.4102,
    lng: 76.695,
    accentGradient: 'from-teal-800 via-emerald-950 to-slate-950',
    highlights: ['Nilgiri Toy Train', 'Government Botanical Garden', 'Doddabetta Peak', 'Pykara Lake'],
    nearbyAttractions: [
      { name: 'Coonoor Sim’s Park', distanceKm: 19, type: 'Garden' },
      { name: 'Avalanche Lake', distanceKm: 24, type: 'Lake' },
      { name: 'Mudumalai Tiger Reserve', distanceKm: 64, type: 'Wildlife' },
    ],
    nearestHub: 'Coimbatore',
  },
  {
    id: 'kodaikanal',
    name: 'Kodaikanal',
    state: 'Tamil Nadu',
    categories: ['Hill Stations', 'Weekend', 'Nature & Wildlife'],
    tagline: 'Star-shaped lake walks, pine forests, and dramatic Palani valley cliffs.',
    bestSeason: 'Sep – May',
    idealDays: 3,
    estimatedDailyPerPersonInr: { budget: 1550, standard: 3200, luxury: 7800 },
    lat: 10.2381,
    lng: 77.4892,
    accentGradient: 'from-cyan-900 via-slate-800 to-slate-950',
    highlights: ['Kodai Lake', 'Coaker’s Walk', 'Pillar Rocks', 'Pine Forest'],
    nearbyAttractions: [
      { name: 'Berijam Lake', distanceKm: 21, type: 'Lake' },
      { name: 'Silver Cascade Falls', distanceKm: 8, type: 'Waterfall' },
      { name: 'Vattakanal Viewpoint', distanceKm: 5, type: 'Trek' },
    ],
    nearestHub: 'Coimbatore',
  },
  {
    id: 'agra',
    name: 'Agra',
    state: 'Uttar Pradesh',
    categories: ['Historical', 'Weekend'],
    tagline: 'Mughal marble mastery along the Yamuna, anchored by sunrise at the Taj.',
    bestSeason: 'Oct – Mar',
    idealDays: 2,
    estimatedDailyPerPersonInr: { budget: 1600, standard: 3600, luxury: 11500 },
    lat: 27.1767,
    lng: 78.0081,
    accentGradient: 'from-stone-700 via-slate-800 to-slate-950',
    highlights: ['Taj Mahal', 'Agra Fort', 'Mehtab Bagh', 'Itimad-ud-Daulah'],
    nearbyAttractions: [
      { name: 'Fatehpur Sikri', distanceKm: 37, type: 'Heritage' },
      { name: 'Akbar’s Tomb Sikandra', distanceKm: 12, type: 'Monument' },
      { name: 'Keoladeo Bird Park', distanceKm: 56, type: 'Wildlife' },
    ],
    nearestHub: 'Delhi',
  },
  {
    id: 'kerala',
    name: 'Kerala Backwaters',
    state: 'Kerala',
    categories: ['Nature & Wildlife', 'Beaches', 'Weekend'],
    tagline: 'Lagoon houseboats, spice gardens, and palm-lined canals around Alleppey.',
    bestSeason: 'Sep – Mar',
    idealDays: 4,
    estimatedDailyPerPersonInr: { budget: 2100, standard: 4600, luxury: 12500 },
    lat: 9.4981,
    lng: 76.3388,
    accentGradient: 'from-emerald-900 via-teal-950 to-slate-950',
    highlights: ['Alleppey Backwaters', 'Kumarakom Bird Sanctuary', 'Marari Beach', 'Fort Kochi'],
    nearbyAttractions: [
      { name: 'Vembanad Lake', distanceKm: 14, type: 'Lagoon' },
      { name: 'Pathiramanal Island', distanceKm: 16, type: 'Nature' },
      { name: 'Varkala Cliff', distanceKm: 105, type: 'Beach' },
    ],
    nearestHub: 'Kochi',
  },
  {
    id: 'rameswaram',
    name: 'Rameswaram',
    state: 'Tamil Nadu',
    categories: ['Religious', 'Beaches', 'Historical'],
    tagline: 'Island corridors, coastal temple architecture, and turquoise Dhanushkodi sands.',
    bestSeason: 'Oct – Apr',
    idealDays: 2,
    estimatedDailyPerPersonInr: { budget: 1350, standard: 2900, luxury: 6800 },
    lat: 9.2876,
    lng: 79.3129,
    accentGradient: 'from-blue-900 via-slate-800 to-slate-950',
    highlights: ['Ramanathaswamy Temple', 'Dhanushkodi Tip', 'Pamban Bridge', 'Agni Theertham'],
    nearbyAttractions: [
      { name: 'Ariyaman Beach', distanceKm: 28, type: 'Beach' },
      { name: 'Abdul Kalam Memorial', distanceKm: 4, type: 'Museum' },
      { name: 'Adam’s Bridge Viewpoint', distanceKm: 21, type: 'Coast' },
    ],
    nearestHub: 'Chennai',
  },
  {
    id: 'kanyakumari',
    name: 'Kanyakumari',
    state: 'Tamil Nadu',
    categories: ['Religious', 'Beaches', 'Weekend'],
    tagline: 'India’s southern headland where three seas meet at dramatic sunrise and dusk.',
    bestSeason: 'Oct – Mar',
    idealDays: 2,
    estimatedDailyPerPersonInr: { budget: 1300, standard: 2800, luxury: 6500 },
    lat: 8.0883,
    lng: 77.5385,
    accentGradient: 'from-indigo-900 via-slate-800 to-slate-950',
    highlights: ['Vivekananda Rock Memorial', 'Thiruvalluvar Statue', 'Triveni Sangam', 'Sunrise Point'],
    nearbyAttractions: [
      { name: 'Padmanabhapuram Palace', distanceKm: 34, type: 'Heritage' },
      { name: 'Vattakottai Fort', distanceKm: 7, type: 'Fort' },
      { name: 'Thirparappu Falls', distanceKm: 55, type: 'Waterfall' },
    ],
    nearestHub: 'Kochi',
  },
  {
    id: 'coorg',
    name: 'Coorg',
    state: 'Karnataka',
    categories: ['Hill Stations', 'Nature & Wildlife', 'Adventure', 'Weekend'],
    tagline: 'Coffee estate homestays, Kodagu cuisine, and misty Western Ghats ridges.',
    bestSeason: 'Oct – Mar',
    idealDays: 3,
    estimatedDailyPerPersonInr: { budget: 1850, standard: 3900, luxury: 10500 },
    lat: 12.3375,
    lng: 75.8069,
    accentGradient: 'from-green-900 via-stone-800 to-slate-950',
    highlights: ['Abbey Falls', 'Raja’s Seat', 'Dubare Elephant Camp', 'Tadiandamol Trek'],
    nearbyAttractions: [
      { name: 'Mandalpatti Peak', distanceKm: 18, type: 'Trek' },
      { name: 'Bylakuppé Monastery', distanceKm: 36, type: 'Cultural' },
      { name: 'Nagarhole Reserve', distanceKm: 88, type: 'Wildlife' },
    ],
    nearestHub: 'Bengaluru',
  },
  {
    id: 'darjeeling',
    name: 'Darjeeling',
    state: 'West Bengal',
    categories: ['Hill Stations', 'Nature & Wildlife', 'Historical'],
    tagline: 'High-altitude heritage estates framed by Kangchenjunga sunrises.',
    bestSeason: 'Mar – May, Oct – Dec',
    idealDays: 4,
    estimatedDailyPerPersonInr: { budget: 1750, standard: 3700, luxury: 9200 },
    lat: 27.041,
    lng: 88.2663,
    accentGradient: 'from-slate-700 via-sky-950 to-slate-950',
    highlights: ['Tiger Hill Sunrise', 'Darjeeling Himalayan Railway', 'Batasia Loop', 'Peace Pagoda'],
    nearbyAttractions: [
      { name: 'Mirik Lake', distanceKm: 49, type: 'Lake' },
      { name: 'Kalimpong', distanceKm: 50, type: 'Hill Town' },
      { name: 'Singalila National Park', distanceKm: 35, type: 'Wildlife' },
    ],
    nearestHub: 'Kolkata',
  },
];

export const SAMPLE_TRIPS: SavedTrip[] = [
  {
    id: 'sample-munnar-weekend',
    userId: 'sample',
    isSample: true,
    title: 'Sample: Munnar Misty Tea Retreat',
    startingCity: 'Bengaluru',
    destination: 'Munnar',
    startDate: '2027-01-16',
    days: 3,
    travellers: 2,
    totalBudgetInr: 22000,
    estimatedTotalInr: 18900,
    costPerPersonInr: 9450,
    remainingBudgetInr: 3100,
    isBudgetExceeded: false,
    travelType: 'Couple',
    travelStyle: 'Standard',
    transportation: 'Bus',
    accommodation: 'Budget Hotel',
    foodPreference: 'Both',
    interests: ['Mountains', 'Nature'],
    aiSummary:
      'A calm 3-day Western Ghats itinerary pairing overnight sleeper buses from Bengaluru with mid-range hillside stays, local Kerala meals, and high-value sunrise viewpoints.',
    budgetAssessment:
      'Your ₹22,000 budget comfortably covers a 2-person Standard-Budget Munnar getaway with ~₹3,100 headroom for coffee, spices, or an extra jeep safari.',
    bestTimeToVisit: 'September to March for clear valley skies and pleasant 12–22°C weather.',
    priceDisclaimer:
      'All costs are indicative estimates in INR based on typical seasonal ranges, not confirmed fares or live availability. Verify current pricing on official booking portals before travel.',
    budgetBreakdown: {
      transportation: 4800,
      accommodation: 6400,
      food: 3000,
      sightseeing: 1400,
      localTransport: 1800,
      shopping: 800,
      emergency: 700,
    },
    itineraryDays: [
      {
        day: 1,
        theme: 'Arrival, Tea Valleys & Town Stroll',
        placesToVisit: ['KDHP Tea Museum', 'Attukad Waterfalls', 'Munnar Market'],
        foodHighlights: ['Appam & vegetable stew', 'Cardamom estate tea'],
        dailyEstimatedInr: 5800,
        slots: [
          {
            timeOfDay: 'Morning',
            activity: 'Check in, freshen up, and stroll through town tea estates',
            place: 'Munnar Town',
            duration: '2.5 hrs',
            estimatedCostInr: 400,
            foodSuggestion: 'Kerala breakfast platter at a local cafe near Old Munnar',
          },
          {
            timeOfDay: 'Afternoon',
            activity: 'Tour tea processing heritage and taste fresh Nilgiri/High Range brews',
            place: 'KDHP Tea Museum',
            duration: '2 hrs',
            estimatedCostInr: 600,
            foodSuggestion: 'Traditional Malabar meals thali',
          },
          {
            timeOfDay: 'Evening',
            activity: 'Golden-hour stop at cascading valley falls and spice shopping',
            place: 'Attukad Waterfalls',
            duration: '2 hrs',
            estimatedCostInr: 800,
            foodSuggestion: 'Warm dosa & chutney dinner in town',
          },
        ],
      },
      {
        day: 2,
        theme: 'High-Altitude Peaks & Reservoir Circuit',
        placesToVisit: ['Eravikulam National Park', 'Mattupetty Dam', 'Echo Point'],
        foodHighlights: ['Puttu & kadala curry', 'Local roasted pepper snacks'],
        dailyEstimatedInr: 7200,
        slots: [
          {
            timeOfDay: 'Morning',
            activity: 'Early entry safari inside Nilgiri Tahr sanctuary (book ahead)',
            place: 'Eravikulam National Park',
            duration: '3 hrs',
            estimatedCostInr: 900,
            foodSuggestion: 'Hot tea and bun maska at park base',
          },
          {
            timeOfDay: 'Afternoon',
            activity: 'Scenic reservoir drive and optional quiet boating overlook',
            place: 'Mattupetty Dam',
            duration: '2.5 hrs',
            estimatedCostInr: 750,
            foodSuggestion: 'Casual roadside lunch along Mattupetty Road',
          },
          {
            timeOfDay: 'Evening',
            activity: 'Lakeside sunset walk and calm hillside dinner',
            place: 'Echo Point',
            duration: '2 hrs',
            estimatedCostInr: 550,
            foodSuggestion: 'Grilled fish or paneer curry with parotta',
          },
        ],
      },
      {
        day: 3,
        theme: 'Top Station Panorama & Departure',
        placesToVisit: ['Top Station', 'Kundala Lake'],
        foodHighlights: ['Filter coffee', 'Banana chips for travel'],
        dailyEstimatedInr: 5900,
        slots: [
          {
            timeOfDay: 'Morning',
            activity: 'Morning drive to the Tamil Nadu ridge overlooking Theni valley',
            place: 'Top Station',
            duration: '3 hrs',
            estimatedCostInr: 900,
            foodSuggestion: 'Hot idli & sambar at roadside stall',
          },
          {
            timeOfDay: 'Afternoon',
            activity: 'Brief lake stop, pack up, and lunch before evening coach',
            place: 'Kundala Lake',
            duration: '2 hrs',
            estimatedCostInr: 600,
            foodSuggestion: 'Homestyle Kerala fried rice or veg curry',
          },
          {
            timeOfDay: 'Evening',
            activity: 'Board return overnight sleeper bus to Bengaluru',
            place: 'Munnar Bus Stand',
            duration: 'Overnight',
            estimatedCostInr: 0,
          },
        ],
      },
    ],
    stayRecommendations: [
      {
        name: 'Hillside Homestay (Old Munnar)',
        area: 'Old Munnar',
        tier: 'Budget Hotel / Homestay',
        estimatedPerNightRangeInr: '₹2,600 – ₹3,600 / night (estimate)',
        whyGoodValue: 'Central bus access cuts daily auto costs significantly.',
        bookingSearchUrl: 'https://www.google.com/travel/hotels?q=Munnar+budget+homestay+Old+Munnar',
      },
      {
        name: 'Tea Garden Guesthouse (Chithirapuram)',
        area: 'Chithirapuram',
        tier: 'Standard Stay',
        estimatedPerNightRangeInr: '₹3,200 – ₹4,500 / night (estimate)',
        whyGoodValue: 'Quiet plantation views 10 km outside congested town lanes.',
        bookingSearchUrl: 'https://www.google.com/travel/hotels?q=Munnar+Chithirapuram+guesthouse',
      },
    ],
    transportOptions: [
      {
        mode: 'Overnight AC Sleeper Bus',
        routeHint: 'Bengaluru → Munnar (direct)',
        estimatedDuration: '11–12 hrs',
        estimatedOneWayPerPersonInr: '₹1,100 – ₹1,450 (estimate)',
        bookingHint: 'KSRTC Airavat or private sleeper coaches',
        bookingUrl: 'https://www.redbus.in/bus-tickets/bangalore-to-munnar',
      },
      {
        mode: 'Train + Local Bus',
        routeHint: 'Bengaluru → Aluva/Ernakulam → Munnar',
        estimatedDuration: '13–14 hrs',
        estimatedOneWayPerPersonInr: '₹650 – ₹1,200 (estimate)',
        bookingHint: 'Lowest cost option via IRCTC Sleeper / 3AC',
        bookingUrl: 'https://www.irctc.co.in/',
      },
    ],
    alternativeDestinations: [
      {
        name: 'Kodaikanal',
        state: 'Tamil Nadu',
        estimatedSavingsInr: 2500,
        reason: 'Compact lake-town geography reduces local cab spending.',
      },
      {
        name: 'Coorg',
        state: 'Karnataka',
        estimatedSavingsInr: 3200,
        reason: 'Shorter 6-hour road transit from Bengaluru lowers intercity fares.',
      },
    ],
    moneySavingTips: [
      'Book Eravikulam National Park entry slots online in advance to skip third-party markups.',
      'Use shared town autos or KSRTC hill buses for Mattupetty corridor stops.',
      'Choose Old Munnar stays so evening walks require zero taxi transfers.',
    ],
  },
];

export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function findCityCoordinates(query: string): { lat: number; lng: number; label: string } | null {
  const normalized = query.trim().toLowerCase();
  const dest = DESTINATIONS.find(
    (d) => d.name.toLowerCase() === normalized || normalized.includes(d.name.toLowerCase())
  );
  if (dest) return { lat: dest.lat, lng: dest.lng, label: dest.name };
  const hub = INDIAN_HUB_CITIES.find(
    (c) => c.name.toLowerCase() === normalized || normalized.includes(c.name.toLowerCase())
  );
  if (hub) return { lat: hub.lat, lng: hub.lng, label: hub.name };
  return null;
}

export function googleMapsDirectionsUrl(origin: string, destination: string): string {
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
    `${origin}, India`
  )}&destination=${encodeURIComponent(`${destination}, India`)}`;
}

export function googleMapsSearchUrl(place: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place}, India`)}`;
}
