"use client";

import { motion } from "framer-motion";
import { Flame, Lightbulb, Sparkles, Target } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { BMIGauge } from "./BMIGauge";
import { MacroRings } from "./MacroRings";
import { analyzeBMI } from "@/lib/bmi";
import type { HealthPlan, UserProfile } from "@/lib/types";

interface OverviewTabProps {
  plan: HealthPlan;
  profile: UserProfile;
}

const stagger = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
};

const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45 } },
};

export function OverviewTab({ plan, profile }: OverviewTabProps) {
  const bmi = analyzeBMI(profile.heightCm, profile.weightKg);
  const topTips = plan.tips.slice(0, 3);

  return (
    <motion.div
      variants={stagger}
      initial="hidden"
      animate="show"
      className="flex flex-col gap-5"
    >
      {/* Hero summary */}
      <motion.div variants={item}>
        <Card glow>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Badge tone="green" icon={<Sparkles className="h-3 w-3" />}>
                Personalized for {profile.country}
              </Badge>
            </div>
            <CardTitle className="mt-2 text-2xl sm:text-3xl">
              Hey there — here&apos;s your plan
            </CardTitle>
          </CardHeader>
          <CardBody>
            <p className="text-white/75 leading-relaxed">{plan.summary}</p>
          </CardBody>
        </Card>
      </motion.div>

      {/* BMI + Calories */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <motion.div variants={item}>
          <Card>
            <CardHeader>
              <CardTitle>BMI Analysis</CardTitle>
            </CardHeader>
            <CardBody>
              <div className="flex flex-col items-center sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <BMIGauge result={bmi} />
                <p className="mt-3 max-w-xs text-sm text-white/65 sm:mt-0">
                  {plan.bmi_analysis}
                </p>
              </div>
            </CardBody>
          </Card>
        </motion.div>

        <motion.div variants={item}>
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-accent-coral" />
                <CardTitle>Daily Calories</CardTitle>
              </div>
            </CardHeader>
            <CardBody>
              <div className="flex items-baseline gap-2">
                <span className="font-display text-6xl font-bold text-white">
                  {plan.diet_plan.daily_calories.toLocaleString()}
                </span>
                <span className="text-white/55">kcal/day</span>
              </div>
              <div className="mt-6">
                <h4 className="mb-3 text-xs uppercase tracking-wider text-white/55">
                  Macro Breakdown
                </h4>
                <MacroRings macros={plan.diet_plan.macros} />
              </div>
            </CardBody>
          </Card>
        </motion.div>
      </div>

      {/* Tips */}
      <motion.div variants={item}>
        <div className="mb-3 flex items-center gap-2">
          <Lightbulb className="h-4 w-4 text-accent-gold" />
          <h3 className="text-sm font-medium uppercase tracking-wider text-white/70">
            Top tips for you
          </h3>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {topTips.map((tip, idx) => (
            <Card key={idx} className="p-5">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-accent-gold/20 text-accent-gold">
                  <Target className="h-4 w-4" />
                </span>
                <span className="text-xs uppercase tracking-wider text-white/50">
                  Tip {idx + 1}
                </span>
              </div>
              <p className="mt-3 text-sm text-white/80">{tip}</p>
            </Card>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
