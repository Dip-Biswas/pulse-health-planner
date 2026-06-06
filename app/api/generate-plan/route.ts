// Server-side route that calls Gemini. The API key (GEMINI_API_KEY) stays on
// the server and is never exposed to the browser. The browser POSTs the user
// profile here and gets back a HealthPlan JSON.

import { NextResponse } from "next/server";
import { SYSTEM_PROMPT, buildUserPrompt } from "@/lib/prompts";
import type { HealthPlan, UserProfile } from "@/lib/types";

// Tried in order. When one is overloaded (503) or rate-limited (429), we fall
// through to the next. All are on Gemini's free tier. `2.5-flash-lite` sits
// second because it's a smaller sibling of `2.5-flash` and typically has
// spare capacity when `flash` is overloaded.
const MODEL_FALLBACKS = [
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-flash-latest",
  "gemini-2.0-flash",
] as const;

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

function safeParsePlan(raw: string): HealthPlan {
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
  const parsed = JSON.parse(text) as HealthPlan;
  if (!parsed?.diet_plan || !parsed?.exercise_plan) {
    throw new Error("Parsed JSON is missing required top-level keys");
  }
  return parsed;
}

class GeminiHttpError extends Error {
  constructor(public status: number, message: string) {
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

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function postToGemini(
  model: string,
  systemPrompt: string,
  userPrompt: string,
  apiKey: string
): Promise<HealthPlan> {
  const response = await fetch(
    `${endpointFor(model)}?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.7,
          maxOutputTokens: 8192,
        },
      }),
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    let msg = errText;
    try {
      const errJson = JSON.parse(errText);
      msg = errJson?.error?.message ?? errText;
    } catch {
      /* keep raw text */
    }
    throw new GeminiHttpError(
      response.status,
      `${model}: ${msg.toString().slice(0, 240)}`
    );
  }

  const data = (await response.json()) as GeminiResponse;
  let text: string;
  try {
    text = extractText(data);
  } catch (err) {
    throw new GeminiParseError(
      err instanceof Error ? err.message : "extract failed"
    );
  }
  try {
    return safeParsePlan(text);
  } catch (err) {
    throw new GeminiParseError(
      err instanceof Error ? err.message : "JSON parse failed"
    );
  }
}

async function tryModelWithBackoff(
  model: string,
  systemPrompt: string,
  userPrompt: string,
  apiKey: string
): Promise<HealthPlan> {
  const delaysMs = [0, 1500, 4000];
  let lastErr: unknown;
  for (const delay of delaysMs) {
    if (delay > 0) await sleep(delay);
    try {
      return await postToGemini(model, systemPrompt, userPrompt, apiKey);
    } catch (err) {
      lastErr = err;
      if (err instanceof GeminiHttpError && err.isRetryable) continue;
      throw err;
    }
  }
  throw lastErr ?? new Error("Unknown Gemini error");
}

async function generatePlanWithGemini(
  profile: UserProfile,
  apiKey: string
): Promise<HealthPlan> {
  const userPrompt = buildUserPrompt(profile);
  const stricterPrompt =
    userPrompt +
    "\n\nIMPORTANT: Return ONLY raw JSON. No text before or after. No markdown code fences.";

  let lastErr: unknown;
  for (const model of MODEL_FALLBACKS) {
    try {
      return await tryModelWithBackoff(
        model,
        SYSTEM_PROMPT,
        userPrompt,
        apiKey
      );
    } catch (err) {
      lastErr = err;
      if (err instanceof GeminiParseError) {
        try {
          return await postToGemini(
            model,
            SYSTEM_PROMPT,
            stricterPrompt,
            apiKey
          );
        } catch (err2) {
          lastErr = err2;
        }
      }
    }
  }

  if (
    lastErr instanceof GeminiHttpError &&
    (lastErr.status === 503 || lastErr.status === 429)
  ) {
    throw new Error(
      "Gemini's free tier is currently overloaded across all fallback models. Please wait a minute and try again."
    );
  }
  throw lastErr instanceof Error
    ? lastErr
    : new Error("Unknown error generating plan");
}

// Light runtime validation so callers can't pass garbage through to Gemini.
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
  if (typeof o.goal !== "string") {
    throw new Error("goal is required");
  }
  // The rest (gym, units) have sensible defaults via TypeScript types.
  return p as UserProfile;
}

export const runtime = "nodejs";

// Generating a plan can take 20–40 seconds when Gemini is slow + retries.
// Vercel's default serverless timeout is 10s on hobby; bump to the hobby max.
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
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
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
    const plan = await generatePlanWithGemini(profile, apiKey);
    return NextResponse.json({ plan });
  } catch (err) {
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
