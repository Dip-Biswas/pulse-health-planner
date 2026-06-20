// Pure prompt-building helpers. Safe to import from both server and client.

import type { UserProfile } from "./types";
import { analyzeBMI } from "./bmi";
import { formatHeight, formatWeight } from "./units";

export const SYSTEM_PROMPT = `You are an expert certified personal trainer and registered dietitian.
You create hyper-personalized health plans. Always respond with ONLY valid JSON — no markdown, no explanation, no code fences.
Be concise: keep exercise instructions to one sentence, meal lists focused, and avoid redundant text.
Tailor diet to the user's country and cultural food preferences.
Tailor exercise to their age, gym access, and fitness goal.
For each exercise, include a specific YouTube search query string (field: youtube_search_query) that would return excellent tutorial videos for that exercise.
For each food item, tell the user where they can commonly buy it (supermarkets, stores, online) based on their country.`;

function gymContextFor(profile: UserProfile): string {
  if (profile.hasGym) {
    return `The user HAS gym access (${profile.gymType ?? "Commercial gym"}). You may program machine and free-weight exercises.`;
  }
  if (profile.homeEquipment === "Basic equipment") {
    return `The user has NO gym access but owns BASIC home equipment (resistance bands and/or a pair of dumbbells). Avoid all machines and barbells. Program bodyweight movements plus simple resistance-band or dumbbell exercises only.`;
  }
  // Default / "No equipment".
  return `The user has NO gym access and NO equipment whatsoever. Program ONLY pure bodyweight exercises that require zero equipment — do NOT suggest resistance bands, dumbbells, machines, barbells, or any purchased gear. Bodyweight-only movements (push-ups, squats, lunges, planks, etc.).`;
}

function experienceGuidanceFor(level: UserProfile["experience"]): string {
  switch (level) {
    case "0-6 months":
      return `Training experience: BEGINNER (0–6 months). Prioritize fundamental, easy-to-learn movements with detailed form cues. Keep volume modest (2–3 sets), use simpler progressions, longer rest, and 2–4 training days per week to allow recovery and habit-building.`;
    case "6 months to 1 year":
      return `Training experience: INTERMEDIATE (6 months–1 year). Use moderate volume and intensity (3–4 sets), introduce some compound variations and supersets, and program roughly 3–5 training days per week.`;
    case "1 year+":
      return `Training experience: ADVANCED (1 year+). Use higher volume and intensity (3–5 sets), more challenging variations and progressive overload schemes, and 4–6 training days per week as appropriate for the goal.`;
    default:
      return `Training experience: BEGINNER. Keep it simple and safe.`;
  }
}

function profileContext(profile: UserProfile): string {
  const bmi = analyzeBMI(profile.heightCm, profile.weightKg);
  return `USER PROFILE
- Age: ${profile.age}
- Biological sex: ${profile.sex}
- Country: ${profile.country}
- Height: ${formatHeight(profile.heightCm, "cm")} (${formatHeight(profile.heightCm, "ftin")})
- Weight: ${formatWeight(profile.weightKg, "kg")} (${formatWeight(profile.weightKg, "lbs")})
- BMI: ${bmi.value} (${bmi.category})
- Fitness goal: ${profile.goal}
- ${gymContextFor(profile)}
- ${experienceGuidanceFor(profile.experience)}`;
}

// ---- Diet prompt (generates only the diet_plan object) ----
export function buildDietPrompt(profile: UserProfile): string {
  return `Generate a personalized 7-day DIET plan for the following user. Return ONLY valid JSON matching the schema below — no markdown fences, no commentary.

${profileContext(profile)}

REQUIREMENTS
1. Diet must reflect ${profile.country}'s common cuisine, ingredients, and meal customs.
2. For every food item, set "where_to_buy" to a realistic store/market in ${profile.country} (keep it brief).
3. Provide a FULL 7-day diet in "weekly_meals" — one entry per day Monday through Sunday. Each day MUST contain 4 meals: Breakfast, Lunch, Dinner, and Snacks. The meals MUST be genuinely VARIED across the week (do not repeat the same dishes every day) while keeping each day close to the daily_calories target. Keep each meal to 1–3 food items to stay concise.
4. daily_calories and macros must align with the user's goal (deficit for Lose Weight, surplus for Gain Weight/Build Muscle, maintenance for Stay Healthy/Improve Endurance).

REQUIRED JSON SCHEMA
{
  "daily_calories": number,
  "macros": { "protein_g": number, "carbs_g": number, "fat_g": number },
  "weekly_meals": [
    {
      "day": "Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday",
      "meals": [
        {
          "meal": "Breakfast | Lunch | Dinner | Snacks",
          "time": "HH:MM AM/PM",
          "foods": [
            {
              "name": "string",
              "quantity": "string",
              "calories": number,
              "where_to_buy": "string (specific to ${profile.country})",
              "local_alternative": "string (optional)"
            }
          ]
        }
      ]
    }
    // ... one object for EACH of the 7 days, with varied meals
  ],
  "hydration": "string",
  "supplements": ["string", ...],
  "country_note": "string explaining the cultural tailoring"
}`;
}

// ---- Exercise prompt (generates exercise_plan + summary/bmi/tips) ----
export function buildExercisePrompt(profile: UserProfile): string {
  return `Generate a personalized 7-day EXERCISE plan (plus a short summary, BMI note, and tips) for the following user. Return ONLY valid JSON matching the schema below — no markdown fences, no commentary.

${profileContext(profile)}

REQUIREMENTS
1. Provide a 7-day weekly_schedule. Mark rest days inside the "rest_days" array AND still include those days in weekly_schedule (with focus "Rest" and an empty exercises array if you prefer, OR omit from weekly_schedule and only list in rest_days — your choice but be consistent).
2. Every exercise MUST have a "youtube_search_query" string optimized for finding tutorial videos.
3. Exercise selection, difficulty, sets/reps, and weekly training frequency MUST match the user's training experience above.
4. Also tailor the workout intensity and movement choices to the user's age (${profile.age}) and biological sex (${profile.sex}) — e.g. more joint-friendly options and warm-ups for older users.
5. Strictly respect the equipment constraints above. Never program an exercise that needs equipment the user does not have.
6. "tips" must contain 3–5 short, actionable strings. "summary" is 2–3 friendly sentences. "bmi_analysis" is 1–2 sentences.

REQUIRED JSON SCHEMA
{
  "summary": "string (2-3 sentences, friendly)",
  "bmi_analysis": "string (1-2 sentences)",
  "exercise_plan": {
    "weekly_schedule": [
      {
        "day": "Monday|Tuesday|...",
        "focus": "string",
        "exercises": [
          {
            "name": "string",
            "sets": number,
            "reps": "string",
            "rest": "string",
            "instructions": "string (one sentence)",
            "youtube_search_query": "string"
          }
        ],
        "total_duration": "string",
        "warmup": "string",
        "cooldown": "string"
      }
    ],
    "rest_days": ["string", ...],
    "progression_tip": "string"
  },
  "tips": ["string", ...]
}`;
}
