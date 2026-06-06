# Pulse — AI Health Planner

A full-stack-feel **AI Health Planner Web App** that generates a fully personalized diet + exercise plan from a short onboarding wizard. The plan is **culturally localized** (country-aware meals & stores) and **gym-aware** (bodyweight if no gym, full split if you have one). Every exercise gets a one-click YouTube tutorial link.

> **100% free, no credit card.** AI runs on **Google Gemini's free tier** (`gemini-2.5-flash`, 15 req/min and 1,500 req/day) — proxied through a thin Next.js API route so the key stays on the server. YouTube tutorials use plain search URLs (`youtube.com/results?search_query=...`) — no YouTube API key required.

---

## Tech Stack

- **Frontend:** Next.js 14 (App Router) + React 18
- **Styling:** Tailwind CSS with a custom dark "premium fitness" design system (mesh gradients, glassmorphism, grain texture)
- **Animation:** Framer Motion
- **Icons:** Lucide React
- **AI:** Google Gemini `gemini-2.5-flash` (free tier) — direct browser fetch to `generativelanguage.googleapis.com`, native JSON response mode
- **Storage:** `localStorage` (the generated plan survives refresh)
- **No backend / no API routes** — the entire app runs client-side.

---

## Getting Started

### 1. Install

```bash
npm install
```

### 2. Get a free Gemini API key (30 seconds, no credit card)

1. Visit <https://aistudio.google.com/app/apikey>
2. Sign in with any Google account
3. Click **Create API key** → copy the key (looks like `AIzaSy...`)

Create `.env.local` from the example:

```bash
cp .env.local.example .env.local
```

Then edit `.env.local`:

```env
GEMINI_API_KEY=AIzaSy...
```

> ✅ This is a **server-only** env var (no `NEXT_PUBLIC_` prefix), so the key is never bundled into the JavaScript shipped to browsers. Safe to deploy publicly.

### 3. Run

```bash
npm run dev
```

Open <http://localhost:3000>.

### 4. Auto-deploy (production)

Pushes to `main` on [GitHub](https://github.com/Dip-Biswas/pulse-health-planner) automatically deploy to [Vercel production](https://ai-health-planner-red.vercel.app). No manual `vercel --prod` needed.

---

## Project Structure

```
app/
  page.tsx               Landing page (hero + features + CTA)
  onboarding/page.tsx    Multi-step wizard controller
  plan/page.tsx          Dashboard with Overview / Diet / Exercise tabs
  layout.tsx             Root layout (fonts, mesh background)
  globals.css            Tailwind base + mesh / grain / scrollbar

components/
  onboarding/            StepPersonal, StepMetrics, StepFitness, StepReview, ProgressBar
  plan/                  OverviewTab, DietTab, ExerciseTab, BMIGauge, MacroRings,
                         MealCard, ExerciseCard, WeeklyCalendar, PlanSkeleton
  ui/                    Button, Card, Badge, Tabs (+ BottomTabs), Toggle, Input,
                         Select (searchable), OptionCard

app/api/
  generate-plan/
    route.ts             Server-only POST endpoint that calls Gemini

lib/
  types.ts               Shared TypeScript interfaces (incl. plan JSON schema)
  prompts.ts             SYSTEM_PROMPT + buildUserPrompt (shared server/client)
  ai.ts                  Client wrapper: generatePlan posts to /api/generate-plan
  bmi.ts                 BMI calculation + category mapping with colors
  units.ts               cm ↔ ft/in, kg ↔ lbs conversions
  storage.ts             localStorage save / load / clear
  countries.ts           60+ countries used by the searchable dropdown
  cn.ts                  Tailwind class merger
```

---

## App Flow

1. **Landing** (`/`) — Hero with CTA → **Build my plan**.
2. **Onboarding wizard** (`/onboarding`)
   1. **Personal** — age, biological sex, country (searchable, 60+ countries)
   2. **Metrics** — height + weight (cm/kg ↔ ft+in/lbs toggle), live BMI preview
   3. **Fitness** — gym access (and type if yes), fitness goal
   4. **Review** — summary card, then **Generate My Plan**
3. **Plan dashboard** (`/plan`) — three tabbed sections:
   - **Overview** — summary, animated BMI gauge, daily calories, animated macro rings, top 3 tips
   - **Diet** — country localization note + meal accordions with "Where to Buy" badges and local alternatives, hydration card, supplements
   - **Exercise** — 7-day calendar grid; click a day to expand into exercise cards (each with sets/reps/rest, expandable instructions, and a **▶ Watch on YouTube** button), plus a progression tip banner

---

## How the AI Call Works

The flow:

1. The browser POSTs the validated `UserProfile` to **`/api/generate-plan`**.
2. The server route (`app/api/generate-plan/route.ts`) reads `GEMINI_API_KEY` from the environment and calls Gemini's `generateContent` endpoint with:
   - `systemInstruction` = the certified-trainer prompt
   - `responseMimeType: "application/json"` (native JSON mode)
   - User profile prompt with BMI, country, gym context, and goal
3. A **model fallback chain** is walked when one model is overloaded:
   `gemini-2.5-flash` → `gemini-2.5-flash-lite` → `gemini-flash-latest` → `gemini-2.0-flash`. Each model gets up to 3 attempts with `0 / 1.5s / 4s` backoff on `429` and `5xx`.
4. If a model responds but the JSON is malformed, the route retries that model once with a stricter `"Return ONLY raw JSON…"` suffix before falling through.
5. The client receives a clean `{ plan }` object or `{ error }` and renders accordingly.

The system prompt and JSON schema match the spec exactly — `youtube_search_query` per exercise and `where_to_buy` per food item.

---

## YouTube Integration

There is no YouTube API. The ▶ Watch button calls:

```ts
window.open(
  `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
  "_blank",
  "noopener,noreferrer"
);
```

Claude provides a high-quality `youtube_search_query` for each exercise, so the results page is essentially curated.

---

## Features Included

- Multi-step wizard with slide transitions and a progress bar
- Live BMI preview during metrics entry
- Unit toggles throughout (cm/kg ↔ ft+in/lbs)
- Searchable country dropdown (60+ countries with flag emoji)
- Animated BMI gauge (half-circle SVG) and macro rings
- Diet localization note + per-food "Where to Buy" badges
- Weekly calendar grid + expandable day-by-day workouts
- Animated shimmer skeleton while Gemini is generating
- LocalStorage persistence — plans survive page refresh
- **Regenerate** and **Print / PDF** actions on the plan
- Mobile-first responsive design with bottom tab navigation
- Defensive JSON parsing with stricter-retry fallback

---

## Customization

- **Brand colors** live in `tailwind.config.ts` under `theme.extend.colors.accent`.
- **System prompt** is in `lib/ai.ts` (`SYSTEM_PROMPT`).
- **Countries** list is in `lib/countries.ts` — add as many as you like.
- **Fonts** are `Space Grotesk` (display) and `DM Sans` (body), loaded via `next/font/google` in `app/layout.tsx`. Swap them out there.

---

## Notes

- All plans are AI-generated and intended as inspiration. Always consult a qualified medical / fitness professional for personal advice.
- This project has **no API routes** by design — everything runs in the browser.
