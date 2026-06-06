// BMI calculations and category mapping.

export type BMICategory =
  | "Underweight"
  | "Normal"
  | "Overweight"
  | "Obese";

export interface BMIResult {
  value: number;
  category: BMICategory;
  color: string; // tailwind-friendly hex
  description: string;
  // 0..1 fraction representing where the BMI sits on the gauge from 12 to 40.
  gaugeFraction: number;
}

const GAUGE_MIN = 12;
const GAUGE_MAX = 40;

export function calculateBMI(heightCm: number, weightKg: number): number {
  if (!heightCm || heightCm <= 0) return 0;
  const heightM = heightCm / 100;
  return weightKg / (heightM * heightM);
}

export function getBMICategory(bmi: number): BMICategory {
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Normal";
  if (bmi < 30) return "Overweight";
  return "Obese";
}

const CATEGORY_META: Record<
  BMICategory,
  { color: string; description: string }
> = {
  Underweight: {
    color: "#5B8DEF",
    description: "Consider focusing on nutrient-dense calorie surplus.",
  },
  Normal: {
    color: "#00FF88",
    description: "You're in the healthy range. Keep it up.",
  },
  Overweight: {
    color: "#FFD166",
    description: "Within reach of healthy range with consistent habits.",
  },
  Obese: {
    color: "#FF6B6B",
    description: "Sustainable changes will yield strong improvements.",
  },
};

export function analyzeBMI(heightCm: number, weightKg: number): BMIResult {
  const value = calculateBMI(heightCm, weightKg);
  const category = getBMICategory(value);
  const meta = CATEGORY_META[category];
  const clamped = Math.min(Math.max(value, GAUGE_MIN), GAUGE_MAX);
  const gaugeFraction = (clamped - GAUGE_MIN) / (GAUGE_MAX - GAUGE_MIN);
  return {
    value: Math.round(value * 10) / 10,
    category,
    color: meta.color,
    description: meta.description,
    gaugeFraction,
  };
}
