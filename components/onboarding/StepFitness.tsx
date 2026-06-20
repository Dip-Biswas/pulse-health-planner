"use client";

import {
  Dumbbell,
  Home,
  Building2,
  Flame,
  Heart,
  TrendingUp,
  Activity,
  Wheat,
  Sprout,
  CalendarClock,
  Trophy,
  PersonStanding,
  Cable,
} from "lucide-react";
import { OptionCard } from "@/components/ui/OptionCard";
import type {
  ExperienceLevel,
  FitnessGoal,
  GymType,
  HomeEquipment,
} from "@/lib/types";

interface StepFitnessProps {
  hasGym: boolean | null;
  gymType: GymType | undefined;
  homeEquipment: HomeEquipment | undefined;
  experience: ExperienceLevel | null;
  goal: FitnessGoal | null;
  onChange: (patch: {
    hasGym?: boolean;
    gymType?: GymType;
    homeEquipment?: HomeEquipment;
    experience?: ExperienceLevel;
    goal?: FitnessGoal;
  }) => void;
}

const EXPERIENCE_OPTIONS: Array<{
  value: ExperienceLevel;
  title: string;
  description: string;
  icon: React.ReactNode;
}> = [
  {
    value: "0-6 months",
    title: "0–6 months",
    description: "New to training",
    icon: <Sprout className="h-5 w-5" />,
  },
  {
    value: "6 months to 1 year",
    title: "6 months – 1 year",
    description: "Building consistency",
    icon: <CalendarClock className="h-5 w-5" />,
  },
  {
    value: "1 year+",
    title: "1 year+",
    description: "Experienced lifter",
    icon: <Trophy className="h-5 w-5" />,
  },
];

const GOAL_OPTIONS: Array<{
  value: FitnessGoal;
  title: string;
  description: string;
  icon: React.ReactNode;
}> = [
  {
    value: "Lose Weight",
    title: "Lose Weight",
    description: "Sustainable caloric deficit",
    icon: <Flame className="h-5 w-5" />,
  },
  {
    value: "Build Muscle",
    title: "Build Muscle",
    description: "Strength + protein focus",
    icon: <Dumbbell className="h-5 w-5" />,
  },
  {
    value: "Stay Healthy",
    title: "Stay Healthy",
    description: "Balanced maintenance",
    icon: <Heart className="h-5 w-5" />,
  },
  {
    value: "Improve Endurance",
    title: "Improve Endurance",
    description: "Cardio & stamina",
    icon: <Activity className="h-5 w-5" />,
  },
  {
    value: "Gain Weight",
    title: "Gain Weight",
    description: "Healthy caloric surplus",
    icon: <TrendingUp className="h-5 w-5" />,
  },
];

export function StepFitness({
  hasGym,
  gymType,
  homeEquipment,
  experience,
  goal,
  onChange,
}: StepFitnessProps) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="font-display text-2xl text-white">Fitness setup</h2>
        <p className="mt-1 text-sm text-white/55">
          We&apos;ll match exercises to your equipment and goals.
        </p>
      </div>

      {/* Gym access */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium uppercase tracking-wider text-white/60">
          Gym access
        </span>
        <div className="grid grid-cols-2 gap-3">
          <OptionCard
            selected={hasGym === true}
            onClick={() => onChange({ hasGym: true })}
            icon={<Dumbbell className="h-5 w-5" />}
            title="Yes, I have gym access"
            description="Free weights and machines available"
          />
          <OptionCard
            selected={hasGym === false}
            onClick={() => onChange({ hasGym: false })}
            icon={<Wheat className="h-5 w-5" />}
            title="No gym"
            description="Bodyweight & bands only"
          />
        </div>
      </div>

      {/* Gym type */}
      {hasGym && (
        <div className="flex flex-col gap-2 animate-fade-in-up">
          <span className="text-xs font-medium uppercase tracking-wider text-white/60">
            What kind of gym?
          </span>
          <div className="grid grid-cols-2 gap-3">
            <OptionCard
              selected={gymType === "Home gym"}
              onClick={() => onChange({ gymType: "Home gym" })}
              icon={<Home className="h-5 w-5" />}
              title="Home gym"
              description="Dumbbells, bench, basics"
            />
            <OptionCard
              selected={gymType === "Commercial gym"}
              onClick={() => onChange({ gymType: "Commercial gym" })}
              icon={<Building2 className="h-5 w-5" />}
              title="Commercial gym"
              description="Full machines & barbells"
            />
          </div>
        </div>
      )}

      {/* Home equipment (only for no-gym users) */}
      {hasGym === false && (
        <div className="flex flex-col gap-2 animate-fade-in-up">
          <span className="text-xs font-medium uppercase tracking-wider text-white/60">
            Do you have any equipment at home?
          </span>
          <div className="grid grid-cols-2 gap-3">
            <OptionCard
              selected={homeEquipment === "No equipment"}
              onClick={() => onChange({ homeEquipment: "No equipment" })}
              icon={<PersonStanding className="h-5 w-5" />}
              title="No equipment"
              description="Pure bodyweight only"
            />
            <OptionCard
              selected={homeEquipment === "Basic equipment"}
              onClick={() => onChange({ homeEquipment: "Basic equipment" })}
              icon={<Cable className="h-5 w-5" />}
              title="Basic equipment"
              description="Bands and/or dumbbells"
            />
          </div>
        </div>
      )}

      {/* Training experience */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium uppercase tracking-wider text-white/60">
          How long have you been exercising?
        </span>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {EXPERIENCE_OPTIONS.map((opt) => (
            <OptionCard
              key={opt.value}
              selected={experience === opt.value}
              onClick={() => onChange({ experience: opt.value })}
              icon={opt.icon}
              title={opt.title}
              description={opt.description}
            />
          ))}
        </div>
      </div>

      {/* Goal */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium uppercase tracking-wider text-white/60">
          Primary fitness goal
        </span>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {GOAL_OPTIONS.map((opt) => (
            <OptionCard
              key={opt.value}
              selected={goal === opt.value}
              onClick={() => onChange({ goal: opt.value })}
              icon={opt.icon}
              title={opt.title}
              description={opt.description}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
