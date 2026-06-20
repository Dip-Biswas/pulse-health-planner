// Server-side route that calls Gemini. The API key (GEMINI_API_KEY) stays on
// the server and is never exposed to the browser.
//
// The diet (7-day, varied) and the exercise plan are generated as TWO parallel
// Gemini calls. Splitting the work keeps each response small and fast, which
// avoids the timeouts a single large request would hit.

import { NextResponse } from "next/server";
import {
  SYSTEM_PROMPT,
  buildDietPrompt,
  buildExercisePrompt,
} from "@/lib/prompts";
import type { DietPlan, ExercisePlan, HealthPlan, UserProfile } from "@/lib/types";

// Fastest / least-loaded models first. We only try two — enough redundancy
// without blowing past Vercel's 60s function limit.
const MODEL_FALLBACKS = [
  "gemini-2.5-flash-lite",
  "gemini-2.5-flash",
] as const;

// Hard ceiling so we return JSON before Vercel's gateway emits an HTML 504.
const TOTAL_DEADLINE_MS = 55_000;
// Per-Gemini-call ceiling — a hung request shouldn't eat the whole budget.
const PER_REQUEST_TIMEOUT_MS = 45_000;

function endpointFor(model: string): string {
  return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
}

interface GeminiResponse {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }>; role?: string };
    finishReason?: string;
  }>;
  promptFeedback?: { blockReason?: string };
  error?: { code?: number; message?: string; status?: string };
}

class GeminiHttpError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = "GeminiHttpError";
  }
  get isRetryable(): boolean {
    return [429, 500, 502, 503, 504].includes(this.status);
  }
}

class GeminiParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GeminiParseError";
  }
}

class DeadlineExceeded extends Error {
  constructor() {
    super("Generation deadline exceeded");
    this.name = "DeadlineExceeded";
  }
}

function remainingMs(deadline: number): number {
  return deadline - Date.now();
}

function assertTimeLeft(deadline: number): void {
  if (remainingMs(deadline) < 3_000) throw new DeadlineExceeded();
}

function extractText(data: GeminiResponse): string {
  if (data.error) throw new Error(data.error.message ?? "Unknown Gemini error");
  if (data.promptFeedback?.blockReason) {
    throw new Error(`Gemini blocked: ${data.promptFeedback.blockReason}`);
  }
  const text = (data.candidates?.[0]?.content?.parts ?? [])
    .map((p) => p.text ?? "")
    .join("\n")
    .trim();
  if (!text) throw new Error("Gemini response contained no text");
  return text;
}

function safeParseJson(raw: string): Record<string, unknown> {
  let text = raw.trim();
  if (text.startsWith("```")) {
    text = text.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  }
  if (!text.startsWith("{")) {
    const first = text.indexOf("{");
    const last = text.lastIndexOf("}");
    if (first === -1 || last === -1 || last <= first) {
      throw new Error("No JSON object found in response");
    }
    text = text.slice(first, last + 1);
  }
  return JSON.parse(text) as Record<string, unknown>;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function postToGemini(
  model: string,
  systemPrompt: string,
  userPrompt: string,
  apiKey: string,
  deadline: number,
  requiredKeys: string[]
): Promise<Record<string, unknown>> {
  assertTimeLeft(deadline);

  const timeoutMs = Math.min(
    PER_REQUEST_TIMEOUT_MS,
    remainingMs(deadline) - 1_000
  );
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  try {
    response = await fetch(
      `${endpointFor(model)}?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: "user", parts: [{ text: userPrompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.6,
            maxOutputTokens: 8192,
          },
        }),
      }
    );
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new DeadlineExceeded();
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    const errText = await response.text();
    let msg = errText;
    try {
      const errJson = JSON.parse(errText);
      msg = errJson?.error?.message ?? errText;
    } catch {
      /* keep raw */
    }
    throw new GeminiHttpError(
      response.status,
      `${model}: ${msg.toString().slice(0, 240)}`
    );
  }

  const data = (await response.json()) as GeminiResponse;
  let parsed: Record<string, unknown>;
  try {
    parsed = safeParseJson(extractText(data));
  } catch (err) {
    throw new GeminiParseError(
      err instanceof Error ? err.message : "JSON parse failed"
    );
  }
  for (const key of requiredKeys) {
    if (!(key in parsed)) {
      throw new GeminiParseError(`Response missing required key: ${key}`);
    }
  }
  return parsed;
}

// Run one prompt: walk model fallbacks, with a quick backoff retry on transient
// errors and a stricter-prompt retry on malformed JSON.
async function runPrompt(
  userPrompt: string,
  apiKey: string,
  deadline: number,
  requiredKeys: string[]
): Promise<Record<string, unknown>> {
  const stricter =
    userPrompt +
    "\n\nIMPORTANT: Return ONLY raw JSON. No text before or after. No markdown code fences.";

  let lastErr: unknown;

  for (const model of MODEL_FALLBACKS) {
    // Immediate attempt + one quick retry on transient errors.
    for (const delay of [0, 800]) {
      try {
        assertTimeLeft(deadline);
        if (delay > 0) await sleep(delay);
        return await postToGemini(
          model,
          SYSTEM_PROMPT,
          userPrompt,
          apiKey,
          deadline,
          requiredKeys
        );
      } catch (err) {
        lastErr = err;
        if (err instanceof DeadlineExceeded) throw err;
        if (err instanceof GeminiHttpError && err.isRetryable) continue;

        if (err instanceof GeminiParseError && remainingMs(deadline) > 8_000) {
          try {
            return await postToGemini(
              model,
              SYSTEM_PROMPT,
              stricter,
              apiKey,
              deadline,
              requiredKeys
            );
          } catch (err2) {
            lastErr = err2;
            if (err2 instanceof DeadlineExceeded) throw err2;
          }
        }
        break; // move to next model
      }
    }
  }

  throw lastErr ?? new Error("Unknown Gemini error");
}

async function generatePlan(
  profile: UserProfile,
  apiKey: string
): Promise<HealthPlan> {
  const deadline = Date.now() + TOTAL_DEADLINE_MS;

  // Generate diet and exercise concurrently — roughly halves total latency.
  const [dietJson, exerciseJson] = await Promise.all([
    runPrompt(buildDietPrompt(profile), apiKey, deadline, [
      "weekly_meals",
      "daily_calories",
    ]),
    runPrompt(buildExercisePrompt(profile), apiKey, deadline, [
      "exercise_plan",
      "summary",
    ]),
  ]);

  const diet_plan = dietJson as unknown as DietPlan;
  const exercise_plan = exerciseJson.exercise_plan as unknown as ExercisePlan;

  return {
    summary: (exerciseJson.summary as string) ?? "",
    bmi_analysis: (exerciseJson.bmi_analysis as string) ?? "",
    diet_plan,
    exercise_plan,
    tips: Array.isArray(exerciseJson.tips)
      ? (exerciseJson.tips as string[])
      : [],
  };
}

function validateProfile(p: unknown): UserProfile {
  if (!p || typeof p !== "object") {
    throw new Error("Missing request body");
  }
  const o = p as Record<string, unknown>;
  if (typeof o.age !== "number" || o.age < 10 || o.age > 90) {
    throw new Error("age must be a number between 10 and 90");
  }
  if (
    typeof o.sex !== "string" ||
    !["Male", "Female", "Other"].includes(o.sex)
  ) {
    throw new Error("sex must be Male, Female, or Other");
  }
  if (typeof o.country !== "string" || !o.country) {
    throw new Error("country is required");
  }
  if (typeof o.heightCm !== "number" || o.heightCm <= 0) {
    throw new Error("heightCm must be a positive number");
  }
  if (typeof o.weightKg !== "number" || o.weightKg <= 0) {
    throw new Error("weightKg must be a positive number");
  }
  if (
    typeof o.experience !== "string" ||
    !["0-6 months", "6 months to 1 year", "1 year+"].includes(o.experience)
  ) {
    throw new Error("experience is required");
  }
  if (typeof o.goal !== "string") {
    throw new Error("goal is required");
  }
  return p as UserProfile;
}

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Server is missing GEMINI_API_KEY. The site owner needs to set it.",
      },
      { status: 500 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  let profile: UserProfile;
  try {
    profile = validateProfile(body);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Invalid profile payload",
      },
      { status: 400 }
    );
  }

  try {
    const plan = await generatePlan(profile, apiKey);
    return NextResponse.json({ plan });
  } catch (err) {
    if (err instanceof DeadlineExceeded) {
      return NextResponse.json(
        {
          error:
            "Plan generation timed out — the AI took too long. Please try again (it usually works on the second attempt).",
        },
        { status: 504 }
      );
    }

    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Unknown error generating plan",
      },
      { status: 502 }
    );
  }
}
