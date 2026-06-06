"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { TrendingUp } from "lucide-react";
import { Card, CardBody } from "@/components/ui/Card";
import { WeeklyCalendar } from "./WeeklyCalendar";
import type { HealthPlan } from "@/lib/types";

interface ExerciseTabProps {
  plan: HealthPlan;
}

const DAYS_ORDER = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export function ExerciseTab({ plan }: ExerciseTabProps) {
  const { exercise_plan } = plan;

  // Pick a sensible default expanded day: first non-rest day in the week.
  const defaultDay = useMemo(() => {
    const restSet = new Set(exercise_plan.rest_days);
    for (const day of DAYS_ORDER) {
      const w = exercise_plan.weekly_schedule.find((d) => d.day === day);
      if (w && (w.exercises?.length ?? 0) > 0 && !restSet.has(day)) {
        return day;
      }
    }
    return DAYS_ORDER[0];
  }, [exercise_plan]);

  const [expandedDay, setExpandedDay] = useState<string | null>(defaultDay);

  useEffect(() => {
    setExpandedDay(defaultDay);
  }, [defaultDay]);

  return (
    <div className="flex flex-col gap-5">
      <WeeklyCalendar
        schedule={exercise_plan.weekly_schedule}
        restDays={exercise_plan.rest_days}
        expandedDay={expandedDay}
        onToggleDay={(d) =>
          setExpandedDay((prev) => (prev === d ? null : d))
        }
      />

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card className="border-accent-gold/20 bg-gradient-to-r from-accent-gold/10 to-transparent">
          <CardBody className="flex items-start gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-gold/20 text-accent-gold">
              <TrendingUp className="h-5 w-5" />
            </span>
            <div>
              <h4 className="text-sm font-medium uppercase tracking-wider text-accent-gold">
                Progression tip
              </h4>
              <p className="mt-1 text-white/80">
                {exercise_plan.progression_tip}
              </p>
            </div>
          </CardBody>
        </Card>
      </motion.div>
    </div>
  );
}
