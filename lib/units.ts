// Unit conversion helpers. All app state is canonically metric;
// these functions handle display-only conversions.

export const CM_PER_INCH = 2.54;
export const INCHES_PER_FOOT = 12;
export const KG_PER_LB = 0.45359237;

export function cmToFeetInches(cm: number): { feet: number; inches: number } {
  if (!Number.isFinite(cm) || cm <= 0) return { feet: 0, inches: 0 };
  const totalInches = cm / CM_PER_INCH;
  const feet = Math.floor(totalInches / INCHES_PER_FOOT);
  const inches = Math.round(totalInches - feet * INCHES_PER_FOOT);
  // Carry over if rounding pushes inches to 12.
  if (inches === INCHES_PER_FOOT) {
    return { feet: feet + 1, inches: 0 };
  }
  return { feet, inches };
}

export function feetInchesToCm(feet: number, inches: number): number {
  const f = Number.isFinite(feet) ? feet : 0;
  const i = Number.isFinite(inches) ? inches : 0;
  return (f * INCHES_PER_FOOT + i) * CM_PER_INCH;
}

export function kgToLbs(kg: number): number {
  if (!Number.isFinite(kg)) return 0;
  return kg / KG_PER_LB;
}

export function lbsToKg(lbs: number): number {
  if (!Number.isFinite(lbs)) return 0;
  return lbs * KG_PER_LB;
}

export function roundTo(value: number, decimals = 1): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function formatHeight(
  heightCm: number,
  unit: "cm" | "ftin"
): string {
  if (unit === "cm") return `${Math.round(heightCm)} cm`;
  const { feet, inches } = cmToFeetInches(heightCm);
  return `${feet}'${inches}"`;
}

export function formatWeight(
  weightKg: number,
  unit: "kg" | "lbs"
): string {
  if (unit === "kg") return `${roundTo(weightKg, 1)} kg`;
  return `${roundTo(kgToLbs(weightKg), 1)} lbs`;
}
