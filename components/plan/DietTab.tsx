"use client";

import { motion } from "framer-motion";
import { Droplet, Globe2, Pill } from "lucide-react";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { MealCard } from "./MealCard";
import type { HealthPlan } from "@/lib/types";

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

export function DietTab({ plan, country }: DietTabProps) {
  const { diet_plan } = plan;

  return (
    <div className="flex flex-col gap-5">
      {/* Country note */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="show"
        custom={0}
      >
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

      {/* Meals */}
      <div className="flex flex-col gap-3">
        {diet_plan.meals.map((meal, idx) => (
          <motion.div
            key={`${meal.meal}-${idx}`}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={idx + 1}
          >
            <MealCard meal={meal} defaultOpen={idx === 0} />
          </motion.div>
        ))}
      </div>

      {/* Hydration + supplements */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={diet_plan.meals.length + 1}
        >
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

        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={diet_plan.meals.length + 2}
        >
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
