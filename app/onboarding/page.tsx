"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Sparkles, Zap } from "lucide-react";
import { ProgressBar } from "@/components/onboarding/ProgressBar";
import { StepPersonal } from "@/components/onboarding/StepPersonal";
import { StepMetrics } from "@/components/onboarding/StepMetrics";
import { StepFitness } from "@/components/onboarding/StepFitness";
import { StepReview } from "@/components/onboarding/StepReview";
import { PlanSkeleton } from "@/components/plan/PlanSkeleton";
import { Button } from "@/components/ui/Button";
import { generatePlan } from "@/lib/ai";
import { saveStoredPlan } from "@/lib/storage";
import type {
  BiologicalSex,
  ExperienceLevel,
  FitnessGoal,
  GymType,
  HeightUnit,
  HomeEquipment,
  UserProfile,
  WeightUnit,
} from "@/lib/types";

const STEPS = ["Personal", "Metrics", "Fitness", "Review"];

interface FormState {
  age: number | "";
  sex: BiologicalSex | null;
  country: string;
  heightCm: number;
  weightKg: number;
  heightUnit: HeightUnit;
  weightUnit: WeightUnit;
  hasGym: boolean | null;
  gymType?: GymType;
  homeEquipment?: HomeEquipment;
  experience: ExperienceLevel | null;
  goal: FitnessGoal | null;
}

const INITIAL_STATE: FormState = {
  age: "",
  sex: null,
  country: "",
  heightCm: 0,
  weightKg: 0,
  heightUnit: "cm",
  weightUnit: "kg",
  hasGym: null,
  gymType: undefined,
  homeEquipment: undefined,
  experience: null,
  goal: null,
};

function isStepValid(step: number, s: FormState): boolean {
  switch (step) {
    case 0:
      return (
        typeof s.age === "number" &&
        s.age >= 10 &&
        s.age <= 90 &&
        !!s.sex &&
        !!s.country
      );
    case 1:
      return s.heightCm > 0 && s.weightKg > 0;
    case 2:
      if (s.hasGym === null) return false;
      if (s.hasGym && !s.gymType) return false;
      if (!s.hasGym && !s.homeEquipment) return false;
      if (!s.experience) return false;
      return !!s.goal;
    case 3:
      return true;
    default:
      return false;
  }
}

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [state, setState] = useState<FormState>(INITIAL_STATE);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const valid = useMemo(() => isStepValid(step, state), [step, state]);

  const patch = useCallback((p: Partial<FormState>) => {
    setState((prev) => ({ ...prev, ...p }));
  }, []);

  async function handleSubmit() {
    // Build a fully-typed UserProfile from the (looser) form state.
    const profile: UserProfile = {
      age: state.age as number,
      sex: state.sex as BiologicalSex,
      country: state.country,
      heightCm: state.heightCm,
      weightKg: state.weightKg,
      heightUnit: state.heightUnit,
      weightUnit: state.weightUnit,
      hasGym: !!state.hasGym,
      gymType: state.gymType,
      homeEquipment: state.hasGym ? undefined : state.homeEquipment,
      experience: state.experience as ExperienceLevel,
      goal: state.goal as FitnessGoal,
    };

    setGenerating(true);
    setError(null);
    try {
      const plan = await generatePlan(profile);
      saveStoredPlan({
        profile,
        plan,
        generatedAt: new Date().toISOString(),
      });
      router.push("/plan");
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Something went wrong generating your plan.";
      setError(msg);
      setGenerating(false);
    }
  }

  if (generating) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-5xl flex-col px-6 py-10">
        <PlanSkeleton />
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col px-6 py-8">
      {/* Top bar */}
      <header className="flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent-green text-ink-950">
            <Zap className="h-4 w-4" strokeWidth={2.5} />
          </span>
          <span className="font-display text-base font-semibold tracking-tight text-white group-hover:text-accent-green transition">
            Pulse
          </span>
        </Link>
        <Link
          href="/"
          className="text-xs text-white/45 hover:text-white transition"
        >
          Cancel
        </Link>
      </header>

      <div className="mt-10">
        <ProgressBar steps={STEPS} currentStep={step} />
      </div>

      {/* Steps */}
      <div className="relative mt-10 flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.25 }}
            className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 shadow-glass backdrop-blur-xl sm:p-8"
          >
            {step === 0 && (
              <StepPersonal
                age={state.age}
                sex={state.sex}
                country={state.country}
                onChange={(p) => patch(p)}
              />
            )}
            {step === 1 && (
              <StepMetrics
                heightCm={state.heightCm}
                weightKg={state.weightKg}
                heightUnit={state.heightUnit}
                weightUnit={state.weightUnit}
                onChange={(p) => patch(p)}
              />
            )}
            {step === 2 && (
              <StepFitness
                hasGym={state.hasGym}
                gymType={state.gymType}
                homeEquipment={state.homeEquipment}
                experience={state.experience}
                goal={state.goal}
                onChange={(p) => patch(p)}
              />
            )}
            {step === 3 && (
              <StepReview
                profile={{
                  age: state.age as number,
                  sex: state.sex as BiologicalSex,
                  country: state.country,
                  heightCm: state.heightCm,
                  weightKg: state.weightKg,
                  heightUnit: state.heightUnit,
                  weightUnit: state.weightUnit,
                  hasGym: !!state.hasGym,
                  gymType: state.gymType,
                  homeEquipment: state.hasGym
                    ? undefined
                    : state.homeEquipment,
                  experience: state.experience as ExperienceLevel,
                  goal: state.goal as FitnessGoal,
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {error && (
          <div className="mt-4 rounded-2xl border border-accent-coral/30 bg-accent-coral/10 p-4 text-sm text-accent-coral">
            {error}
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="mt-6 flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          leftIcon={<ArrowLeft className="h-4 w-4" />}
        >
          Back
        </Button>
        {step < STEPS.length - 1 ? (
          <Button
            onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
            disabled={!valid}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            Continue
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            disabled={!valid}
            size="lg"
            leftIcon={<Sparkles className="h-4 w-4" />}
          >
            Generate My Plan
          </Button>
        )}
      </div>
    </main>
  );
}
