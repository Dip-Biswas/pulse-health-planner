// Shared types for the AI Health Planner.

export type BiologicalSex = "Male" | "Female" | "Other";

export type FitnessGoal =
  | "Lose Weight"
  | "Build Muscle"
  | "Stay Healthy"
  | "Improve Endurance"
  | "Gain Weight";

export type GymType = "Home gym" | "Commercial gym";

// How long the user has been training consistently.
export type ExperienceLevel =
  | "0-6 months"
  | "6 months to 1 year"
  | "1 year+";

// For users without gym access: what equipment (if any) they own at home.
export type HomeEquipment = "No equipment" | "Basic equipment";

export type HeightUnit = "cm" | "ftin";
export type WeightUnit = "kg" | "lbs";

export interface UserProfile {
  age: number;
  sex: BiologicalSex;
  country: string;
  // Always stored canonically in metric. UI handles display conversion.
  heightCm: number;
  weightKg: number;
  // Preferred display units (purely cosmetic).
  heightUnit: HeightUnit;
  weightUnit: WeightUnit;
  hasGym: boolean;
  gymType?: GymType;
  // Only meaningful when hasGym === false.
  homeEquipment?: HomeEquipment;
  // Training history — drives exercise difficulty/volume.
  experience: ExperienceLevel;
  goal: FitnessGoal;
}

// ---------- AI plan JSON schema ----------

export interface Macros {
  protein_g: number;
  carbs_g: number;
  fat_g: number;
}

export interface FoodItem {
  name: string;
  quantity: string;
  calories: number;
  where_to_buy: string;
  local_alternative?: string;
}

export interface Meal {
  meal: string;
  time: string;
  foods: FoodItem[];
}

// One day's worth of meals within the weekly diet plan.
export interface DayMeals {
  day: string;
  meals: Meal[];
}

export interface DietPlan {
  daily_calories: number;
  macros: Macros;
  // A full 7-day rotation so meals stay varied across the week.
  weekly_meals: DayMeals[];
  hydration: string;
  supplements: string[];
  country_note: string;
}

export interface Exercise {
  name: string;
  sets: number;
  reps: string;
  rest: string;
  instructions: string;
  youtube_search_query: string;
}

export interface WeekdayPlan {
  day: string;
  focus: string;
  exercises: Exercise[];
  total_duration: string;
  warmup: string;
  cooldown: string;
}

export interface ExercisePlan {
  weekly_schedule: WeekdayPlan[];
  rest_days: string[];
  progression_tip: string;
}

export interface HealthPlan {
  summary: string;
  bmi_analysis: string;
  diet_plan: DietPlan;
  exercise_plan: ExercisePlan;
  tips: string[];
}

// Stored shape in localStorage so the /plan page can rehydrate.
export interface StoredPlan {
  profile: UserProfile;
  plan: HealthPlan;
  generatedAt: string; // ISO timestamp
}

export const STORAGE_KEY = "ai-health-planner:v1";
