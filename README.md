# TripBudget India – Smart Travel Planner

TripBudget India is a full-stack React + TypeScript + Express web application powered by Google Gemini AI (`gemini-helium`) and Firebase (Google Sign-In + Firestore) for planning affordable and premium trips across India in INR.

## Features
- Editorial homepage with custom India photography, quick links, popular destinations, and seasonal route-guide signup saved to Firestore.
- Full Travel Planner form with route, dates, travellers, INR budget, travel type/style, transit, stay tier, food preference, and interests.
- Server-side Gemini AI itinerary & budget generator (`/api/ai/plan`) with 7-category INR budget breakdown, over-budget warnings, alternative cheaper destinations, stay/transport search links, and money-saving tips.
- Side-by-side Destination Comparison (`/api/ai/compare`).
- Explore India directory covering 13 destinations across 7 categories (Hill Stations, Beaches, Historical, Religious, Adventure, Nature & Wildlife, Weekend).
- Interactive India Route Map with coordinate projections, approximate road/air distances, nearby attractions, and direct Google Maps navigation links.
- Saved Trips in Firestore (`users/{uid}`, `trips/{tripId}`, `newsletter_signups/{id}`), printable PDF export, shareable summaries, dark/light theme, and an editable DOMPurify-sanitized SVG Trip Poster Studio.

## Setup Instructions
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and add your Gemini API key:
   ```bash
   cp .env.example .env
   ```
   Set `GEMINI_API_KEY` on the server environment (in AI Studio, add it under **Settings > Secrets**).
3. Start the full-stack dev server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```

## Deploying to Vercel or Node Hosts
- Set `GEMINI_API_KEY` in your hosting provider's Environment Variables panel.
- Note that all AI requests run securely on the server (`/api/ai/plan` and `/api/ai/compare`). For Vercel serverless deployment, expose those Express handlers under `/api/` functions and configure `vite build` as the build command outputting `dist/`.
- Review and harden `firestore.rules` before sharing broadly.
