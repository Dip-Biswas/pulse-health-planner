// Client-side AI helper. The actual Gemini call happens server-side in
// `app/api/generate-plan/route.ts` — this just POSTs the profile and parses
// the response. The Gemini API key never reaches the browser.

import type { HealthPlan, UserProfile } from "./types";

export { SYSTEM_PROMPT, buildDietPrompt, buildExercisePrompt } from "./prompts";

interface GeneratePlanResponse {
  plan?: HealthPlan;
  error?: string;
}

const CLIENT_TIMEOUT_MS = 65_000;
const RETRY_DELAY_MS = 2_000;
const MAX_ATTEMPTS = 2;

function isRetryableStatus(status: number): boolean {
  return status === 502 || status === 503 || status === 504 || status === 408;
}

function friendlyError(status: number, fallback?: string): string {
  if (status === 504 || status === 408) {
    return "Plan generation timed out — the AI took too long. Please tap Generate again (it usually works on the second try).";
  }
  if (status === 503) {
    return "The AI service is temporarily overloaded. Please wait 30 seconds and try again.";
  }
  if (status === 429) {
    return "Too many requests right now. Please wait a minute and try again.";
  }
  return fallback ?? `Server error (${status})`;
}

async function fetchPlanOnce(profile: UserProfile): Promise<HealthPlan> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);

  let res: Response;
  try {
    res = await fetch("/api/generate-plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error(friendlyError(504));
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }

  const contentType = res.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    throw new Error(friendlyError(res.status));
  }

  const data = (await res.json()) as GeneratePlanResponse;

  if (!res.ok || !data.plan) {
    throw new Error(data.error ?? friendlyError(res.status));
  }

  return data.plan;
}

export async function generatePlan(
  profile: UserProfile
): Promise<HealthPlan> {
  let lastErr: unknown;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    try {
      return await fetchPlanOnce(profile);
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : "";
      const retryable =
        msg.includes("timed out") ||
        msg.includes("overloaded") ||
        msg.includes("502") ||
        msg.includes("503") ||
        msg.includes("504");

      if (attempt < MAX_ATTEMPTS - 1 && retryable) {
        await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
        continue;
      }
      throw err;
    }
  }

  throw lastErr instanceof Error
    ? lastErr
    : new Error("Failed to generate plan");
}

export function youtubeSearchUrl(query: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}
