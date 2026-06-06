// Client-side AI helper. The actual Gemini call happens server-side in
// `app/api/generate-plan/route.ts` — this just POSTs the profile and parses
// the response. The Gemini API key never reaches the browser.

import type { HealthPlan, UserProfile } from "./types";

// Re-export prompt helpers for any code that wants them. Note that the
// browser bundle won't actually execute Gemini calls — these are kept here
// for backwards compatibility and tests.
export { SYSTEM_PROMPT, buildUserPrompt } from "./prompts";

interface GeneratePlanResponse {
  plan?: HealthPlan;
  error?: string;
}

export async function generatePlan(
  profile: UserProfile
): Promise<HealthPlan> {
  const res = await fetch("/api/generate-plan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(profile),
  });

  let data: GeneratePlanResponse;
  try {
    data = (await res.json()) as GeneratePlanResponse;
  } catch {
    throw new Error(`Server returned non-JSON response (${res.status})`);
  }

  if (!res.ok || !data.plan) {
    throw new Error(data.error ?? `Server error (${res.status})`);
  }

  return data.plan;
}

// Build a YouTube search URL from a free-form query.
export function youtubeSearchUrl(query: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}
