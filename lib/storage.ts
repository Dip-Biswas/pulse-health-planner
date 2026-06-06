import type { StoredPlan } from "./types";
import { STORAGE_KEY } from "./types";

// Thin wrappers around localStorage. They are safe to call during SSR — they
// silently no-op when window is unavailable.

export function saveStoredPlan(plan: StoredPlan): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
  } catch (err) {
    // localStorage may be full or disabled in private mode — ignore.
    console.warn("Failed to persist plan:", err);
  }
}

export function loadStoredPlan(): StoredPlan | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredPlan;
  } catch (err) {
    console.warn("Failed to load stored plan:", err);
    return null;
  }
}

export function clearStoredPlan(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
