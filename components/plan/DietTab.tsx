"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Droplet, Globe2, Pill, UtensilsCrossed } from "lucide-react";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { MealCard } from "./MealCard";
import { cn } from "@/lib/cn";
import type { DayMeals, HealthPlan, Meal } from "@/lib/types";

interface DietTabProps {
  plan: HealthPlan;
  country: string;
}

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.4 },
  }),
};

// Normalize to a 7-day structure. Falls back gracefully for older saved plans
// that only had a single `meals` array.
function getWeeklyMeals(diet: HealthPlan["diet_plan"]): DayMeals[] {
  if (Array.isArray(diet.weekly_meals) && diet.weekly_meals.length > 0) {
    return diet.weekly_meals;
  }
  const legacyMeals = (diet as unknown as { meals?: Meal[] }).meals;
  if (Array.isArray(legacyMeals) && legacyMeals.length > 0) {
    return [{ day: "Your day", meals: legacyMeals }];
  }
  return [];
}

export function DietTab({ plan, country }: DietTabProps) {
  const { diet_plan } = plan;
  const weeklyMeals = useMemo(() => getWeeklyMeals(diet_plan), [diet_plan]);
  const [activeDay, setActiveDay] = useState(0);

  const currentDay = weeklyMeals[activeDay] ?? weeklyMeals[0];

  return (
    <div className="flex flex-col gap-5">
      {/* Country note */}
      <motion.div variants={fadeUp} initial="hidden" animate="show" custom={0}>
        <Card>
          <CardBody className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-blue/15 text-accent-blue">
              <Globe2 className="h-5 w-5" />
            </div>
            <div>
              <Badge tone="blue">Tailored for {country}</Badge>
              <p className="mt-2 text-sm text-white/75">
                {diet_plan.country_note}
              </p>
            </div>
          </CardBody>
        </Card>
      </motion.div>

      {/* Day selector */}
      {weeklyMeals.length > 1 && (
        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={1}>
          <div className="flex items-center gap-2">
            <UtensilsCrossed className="h-4 w-4 text-accent-green" />
            <h3 className="text-sm font-medium uppercase tracking-wider text-white/70">
              7-day meal plan
            </h3>
          </div>
          <div className="mt-3 -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {weeklyMeals.map((d, idx) => {
              const active = idx === activeDay;
              return (
                <button
                  key={`${d.day}-${idx}`}
                  onClick={() => setActiveDay(idx)}
                  className={cn(
                    "shrink-0 rounded-xl border px-4 py-2 text-sm font-medium transition",
                    active
                      ? "border-accent-green/50 bg-accent-green/15 text-accent-green shadow-glow"
                      : "border-white/10 bg-white/[0.03] text-white/60 hover:bg-white/[0.06] hover:text-white"
                  )}
                >
                  {d.day}
                </button>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Meals for the selected day */}
      <div className="flex flex-col gap-3">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeDay}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="flex flex-col gap-3"
          >
            {currentDay?.meals.map((meal, idx) => (
              <MealCard
                key={`${currentDay.day}-${meal.meal}-${idx}`}
                meal={meal}
                defaultOpen={idx === 0}
              />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Hydration + supplements */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={2}>
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Droplet className="h-4 w-4 text-accent-blue" />
                <CardTitle>Hydration</CardTitle>
              </div>
            </CardHeader>
            <CardBody>
              <p className="text-white/80">{diet_plan.hydration}</p>
            </CardBody>
          </Card>
        </motion.div>

        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={3}>
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Pill className="h-4 w-4 text-accent-purple" />
                <CardTitle>Supplements</CardTitle>
              </div>
            </CardHeader>
            <CardBody>
              {diet_plan.supplements.length === 0 ? (
                <p className="text-sm text-white/55">
                  No specific supplements recommended.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {diet_plan.supplements.map((s) => (
                    <Badge key={s} tone="purple">
                      {s}
                    </Badge>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
