import dotenv from 'dotenv';
dotenv.config();

import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const plannerRequestSchema = z.object({
  startingCity: z.string().trim().min(2).max(80),
  destination: z.string().trim().min(2).max(80),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  days: z.number().int().min(1).max(14),
  travellers: z.number().int().min(1).max(20),
  totalBudgetInr: z.number().min(1000).max(5000000),
  travelType: z.enum(['Solo', 'Couple', 'Family', 'Friends']),
  travelStyle: z.enum(['Budget', 'Standard', 'Luxury']),
  transportation: z.enum(['Bus', 'Train', 'Flight', 'Car', 'Bike']),
  accommodation: z.enum(['Hostel', 'Budget Hotel', 'Standard Hotel', 'Luxury Hotel']),
  foodPreference: z.enum(['Vegetarian', 'Non-Vegetarian', 'Both']),
  interests: z.array(z.string().max(40)).max(7),
});

const compareRequestSchema = z.object({
  startingCity: z.string().trim().min(2).max(80),
  destinationA: z.string().trim().min(2).max(80),
  destinationB: z.string().trim().min(2).max(80),
  days: z.number().int().min(1).max(14),
  travellers: z.number().int().min(1).max(20),
  travelStyle: z.enum(['Budget', 'Standard', 'Luxury']),
});

const planJsonSchema = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    aiSummary: { type: 'string' },
    budgetAssessment: { type: 'string' },
    bestTimeToVisit: { type: 'string' },
    priceDisclaimer: { type: 'string' },
    budgetBreakdown: {
      type: 'object',
      properties: {
        transportation: { type: 'number' },
        accommodation: { type: 'number' },
        food: { type: 'number' },
        sightseeing: { type: 'number' },
        localTransport: { type: 'number' },
        shopping: { type: 'number' },
        emergency: { type: 'number' },
      },
      required: [
        'transportation',
        'accommodation',
        'food',
        'sightseeing',
        'localTransport',
        'shopping',
        'emergency',
      ],
    },
    itineraryDays: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          day: { type: 'integer' },
          theme: { type: 'string' },
          dailyEstimatedInr: { type: 'number' },
          placesToVisit: { type: 'array', items: { type: 'string' } },
          foodHighlights: { type: 'array', items: { type: 'string' } },
          slots: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                timeOfDay: { type: 'string', enum: ['Morning', 'Afternoon', 'Evening'] },
                activity: { type: 'string' },
                place: { type: 'string' },
                duration: { type: 'string' },
                estimatedCostInr: { type: 'number' },
                foodSuggestion: { type: 'string' },
              },
              required: ['timeOfDay', 'activity', 'place', 'duration', 'estimatedCostInr'],
            },
          },
        },
        required: ['day', 'theme', 'dailyEstimatedInr', 'placesToVisit', 'foodHighlights', 'slots'],
      },
    },
    stayRecommendations: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          area: { type: 'string' },
          tier: { type: 'string' },
          estimatedPerNightRangeInr: { type: 'string' },
          whyGoodValue: { type: 'string' },
          bookingSearchUrl: { type: 'string' },
        },
        required: ['name', 'area', 'tier', 'estimatedPerNightRangeInr', 'whyGoodValue', 'bookingSearchUrl'],
      },
    },
    transportOptions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          mode: { type: 'string' },
          routeHint: { type: 'string' },
          estimatedDuration: { type: 'string' },
          estimatedOneWayPerPersonInr: { type: 'string' },
          bookingHint: { type: 'string' },
          bookingUrl: { type: 'string' },
        },
        required: ['mode', 'routeHint', 'estimatedDuration', 'estimatedOneWayPerPersonInr', 'bookingHint', 'bookingUrl'],
      },
    },
    alternativeDestinations: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          state: { type: 'string' },
          estimatedSavingsInr: { type: 'number' },
          reason: { type: 'string' },
        },
        required: ['name', 'state', 'estimatedSavingsInr', 'reason'],
      },
    },
    moneySavingTips: {
      type: 'array',
      items: { type: 'string' },
    },
  },
  required: [
    'title',
    'aiSummary',
    'budgetAssessment',
    'bestTimeToVisit',
    'priceDisclaimer',
    'budgetBreakdown',
    'itineraryDays',
    'stayRecommendations',
    'transportOptions',
    'alternativeDestinations',
    'moneySavingTips',
  ],
};

const compareJsonSchema = {
  type: 'object',
  properties: {
    winnerForBudget: { type: 'string' },
    summary: { type: 'string' },
    estimatedTotalAInr: { type: 'number' },
    estimatedTotalBInr: { type: 'number' },
    bestForA: { type: 'string' },
    bestForB: { type: 'string' },
    priceDisclaimer: { type: 'string' },
    metrics: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          label: { type: 'string' },
          valueA: { type: 'string' },
          valueB: { type: 'string' },
          advantage: { type: 'string', enum: ['A', 'B', 'Tie'] },
        },
        required: ['label', 'valueA', 'valueB', 'advantage'],
      },
    },
  },
  required: [
    'winnerForBudget',
    'summary',
    'estimatedTotalAInr',
    'estimatedTotalBInr',
    'bestForA',
    'bestForB',
    'priceDisclaimer',
    'metrics',
  ],
};

function sanitizeExternalUrl(url: string, fallbackQuery: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // ignore malformed url
  }
  return `https://www.google.com/search?q=${encodeURIComponent(fallbackQuery)}`;
}

function handleGeminiHttpError(res: Response, error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  if (message === 'GEMINI_API_KEY_MISSING') {
    res.status(503).json({
      error:
        'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to generate personalized AI travel plans.',
    });
    return;
  }
  if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED') || message.includes('403')) {
    res.status(403).json({
      error: 'Gemini API rejected the key. Please verify GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }
  if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
    res.status(429).json({
      error: 'Gemini API rate limit reached. Please wait a moment and try again.',
    });
    return;
  }
  console.error('Gemini route error:', message);
  res.status(500).json({
    error: 'Unable to generate travel plan right now. Please try again shortly.',
  });
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'tripbudget-india-api' });
});

app.post('/api/ai/plan', async (req: Request, res: Response) => {
  const parsed = plannerRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid trip parameters. Please review all fields and try again.' });
    return;
  }

  const input = parsed.data;
  const prompt = `
You are an expert India travel planner and budget analyst for TripBudget India.
Generate a realistic, honest, detailed trip plan in Indian Rupees (INR) for the following request:
- Starting City: ${input.startingCity}
- Destination: ${input.destination}
- Start Date: ${input.startDate}
- Number of Days: ${input.days}
- Number of Travellers: ${input.travellers}
- Total Budget Available (ALL travellers combined): ₹${input.totalBudgetInr}
- Travel Type: ${input.travelType}
- Travel Style: ${input.travelStyle}
- Preferred Transportation: ${input.transportation}
- Accommodation Tier: ${input.accommodation}
- Food Preference: ${input.foodPreference}
- Interests: ${input.interests.length > 0 ? input.interests.join(', ') : 'General sightseeing'}

CRITICAL RULES:
1. All prices MUST be realistic, honest **estimated ranges** for India in INR — never present fake hotel rates or fares as confirmed live bookings.
2. State clearly in \`priceDisclaimer\` that prices are indicative estimates subject to seasonal demand and booking timing.
3. For \`budgetBreakdown\`, compute realistic TOTAL costs for all ${input.travellers} traveller(s) combined for the entire ${input.days}-day trip (round-trip intercity transit, accommodation nights, daily food, entry tickets, local transit, shopping, emergency buffer). If realistic costs exceed ₹${input.totalBudgetInr}, DO NOT understate them just to fit — be honest so our budget warning flags it accurately, AND provide 2–3 genuinely cheaper alternative destinations in \`alternativeDestinations\`.
4. Generate EXACTLY ${input.days} day(s) in \`itineraryDays\`, each with 3 slots: Morning, Afternoon, Evening.
5. For \`stayRecommendations\`, recommend real-style areas/stay types (e.g. "Hostel / Boutique Homestay in Old Manali") with honest indicative ranges and working \`bookingSearchUrl\` pointing to \`https://www.google.com/travel/hotels?q=...\` (never fabricate confirmed room availability).
6. For \`transportOptions\`, use real Indian platforms: \`https://www.irctc.co.in/\`, \`https://www.redbus.in/\`, or \`https://www.google.com/travel/flights?q=...\`.
7. Respect the food preference (${input.foodPreference}) in every food suggestion.
8. Return strictly valid JSON matching the schema. Keep strings concise and readable.
`;

  try {
    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction:
        'You create accurate, practical India travel budgets and day-wise itineraries with transparent estimated INR costs.',
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: planJsonSchema,
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      throw new Error('EMPTY_MODEL_RESPONSE');
    }

    const plan = JSON.parse(rawText);
    const b = plan.budgetBreakdown;
    const estimatedTotalInr = Math.round(
      (Number(b.transportation) || 0) +
        (Number(b.accommodation) || 0) +
        (Number(b.food) || 0) +
        (Number(b.sightseeing) || 0) +
        (Number(b.localTransport) || 0) +
        (Number(b.shopping) || 0) +
        (Number(b.emergency) || 0)
    );
    const costPerPersonInr = Math.round(estimatedTotalInr / input.travellers);
    const remainingBudgetInr = Math.round(input.totalBudgetInr - estimatedTotalInr);

    const safeStays = Array.isArray(plan.stayRecommendations)
      ? plan.stayRecommendations.slice(0, 6).map((s: Record<string, unknown>) => ({
          name: String(s.name ?? ''),
          area: String(s.area ?? ''),
          tier: String(s.tier ?? input.accommodation),
          estimatedPerNightRangeInr: String(s.estimatedPerNightRangeInr ?? 'Estimate unavailable'),
          whyGoodValue: String(s.whyGoodValue ?? ''),
          bookingSearchUrl: sanitizeExternalUrl(
            String(s.bookingSearchUrl ?? ''),
            `${input.destination} ${s.area ?? ''} hotel`
          ),
        }))
      : [];

    const safeTransport = Array.isArray(plan.transportOptions)
      ? plan.transportOptions.slice(0, 5).map((t: Record<string, unknown>) => ({
          mode: String(t.mode ?? ''),
          routeHint: String(t.routeHint ?? ''),
          estimatedDuration: String(t.estimatedDuration ?? ''),
          estimatedOneWayPerPersonInr: String(t.estimatedOneWayPerPersonInr ?? 'Estimate unavailable'),
          bookingHint: String(t.bookingHint ?? ''),
          bookingUrl: sanitizeExternalUrl(
            String(t.bookingUrl ?? ''),
            `${input.startingCity} to ${input.destination} ${t.mode ?? ''}`
          ),
        }))
      : [];

    res.json({
      ...input,
      title: String(plan.title || `${input.destination} ${input.days}-Day Journey`).slice(0, 140),
      aiSummary: String(plan.aiSummary || '').slice(0, 1200),
      budgetAssessment: String(plan.budgetAssessment || '').slice(0, 800),
      bestTimeToVisit: String(plan.bestTimeToVisit || '').slice(0, 240),
      priceDisclaimer: String(
        plan.priceDisclaimer ||
          'All costs shown are estimated INR ranges for planning only and are not confirmed live fares or availability.'
      ).slice(0, 400),
      estimatedTotalInr,
      costPerPersonInr,
      remainingBudgetInr,
      isBudgetExceeded: estimatedTotalInr > input.totalBudgetInr,
      budgetBreakdown: {
        transportation: Math.round(Number(b.transportation) || 0),
        accommodation: Math.round(Number(b.accommodation) || 0),
        food: Math.round(Number(b.food) || 0),
        sightseeing: Math.round(Number(b.sightseeing) || 0),
        localTransport: Math.round(Number(b.localTransport) || 0),
        shopping: Math.round(Number(b.shopping) || 0),
        emergency: Math.round(Number(b.emergency) || 0),
      },
      itineraryDays: Array.isArray(plan.itineraryDays) ? plan.itineraryDays.slice(0, 14) : [],
      stayRecommendations: safeStays,
      transportOptions: safeTransport,
      alternativeDestinations: Array.isArray(plan.alternativeDestinations)
        ? plan.alternativeDestinations.slice(0, 4)
        : [],
      moneySavingTips: Array.isArray(plan.moneySavingTips)
        ? plan.moneySavingTips.slice(0, 8).map((tip: unknown) => String(tip))
        : [],
    });
  } catch (error) {
    handleGeminiHttpError(res, error);
  }
});

app.post('/api/ai/compare', async (req: Request, res: Response) => {
  const parsed = compareRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please select two valid destinations and trip parameters.' });
    return;
  }

  const input = parsed.data;
  const prompt = `
Compare two Indian travel destinations side-by-side for a ${input.days}-day trip for ${input.travellers} traveller(s) starting from ${input.startingCity} with a ${input.travelStyle} travel style:
- Destination A: ${input.destinationA}
- Destination B: ${input.destinationB}

Provide 6 concise comparison metrics (e.g. Estimated Total Trip Cost, Travel Time from ${input.startingCity}, Daily Food Cost, Stay Range/Night, Best Season, Ideal Experience) with realistic estimated INR values clearly marked as estimates. Return valid JSON matching the schema.
`;

  try {
    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction:
        'You provide balanced, honest side-by-side Indian travel comparisons with indicative INR estimates.',
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: compareJsonSchema,
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      throw new Error('EMPTY_MODEL_RESPONSE');
    }

    const result = JSON.parse(rawText);
    res.json({
      destinationA: input.destinationA,
      destinationB: input.destinationB,
      ...result,
    });
  } catch (error) {
    handleGeminiHttpError(res, error);
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TripBudget India server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
