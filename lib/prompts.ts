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

export function buildUserPrompt(profile: UserProfile): string {
  const bmi = analyzeBMI(profile.heightCm, profile.weightKg);
  const gymContext = profile.hasGym
    ? `The user HAS gym access (${profile.gymType ?? "Commercial gym"}). You may program machine and free-weight exercises.`
    : `The user has NO gym access — avoid all machine and barbell exercises. Suggest only bodyweight or resistance band movements.`;

  return `Generate a hyper-personalized health plan for the following user. Return ONLY valid JSON matching the schema below — no markdown fences, no commentary.

USER PROFILE
- Age: ${profile.age}
- Biological sex: ${profile.sex}
- Country: ${profile.country}
- Height: ${formatHeight(profile.heightCm, "cm")} (${formatHeight(profile.heightCm, "ftin")})
- Weight: ${formatWeight(profile.weightKg, "kg")} (${formatWeight(profile.weightKg, "lbs")})
- BMI: ${bmi.value} (${bmi.category})
- Fitness goal: ${profile.goal}
- ${gymContext}

REQUIREMENTS
1. Diet must reflect ${profile.country}'s common cuisine, ingredients, and meal customs.
2. For every food item, set "where_to_buy" to realistic stores/markets the user would find in ${profile.country}.
3. Provide 4 meals: Breakfast, Lunch, Dinner, and Snacks.
4. Provide a 7-day weekly_schedule. Mark rest days inside the "rest_days" array AND still include those days in weekly_schedule (with focus "Rest" and an empty exercises array if you prefer, OR omit from weekly_schedule and only list in rest_days — your choice but be consistent).
5. Every exercise MUST have a "youtube_search_query" string optimized for finding tutorial videos.
6. daily_calories and macros must align with the user's goal (deficit for Lose Weight, surplus for Gain Weight/Build Muscle, maintenance for Stay Healthy/Improve Endurance).
7. "tips" must contain 3–5 short, actionable strings.

REQUIRED JSON SCHEMA
{
  "summary": "string (2-3 sentences, friendly)",
  "bmi_analysis": "string (1-2 sentences)",
  "diet_plan": {
    "daily_calories": number,
    "macros": { "protein_g": number, "carbs_g": number, "fat_g": number },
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
    ],
    "hydration": "string",
    "supplements": ["string", ...],
    "country_note": "string explaining the cultural tailoring"
  },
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
            "instructions": "string",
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
