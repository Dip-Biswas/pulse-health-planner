"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Clock, ShoppingCart, MapPin } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/cn";
import type { Meal } from "@/lib/types";

interface MealCardProps {
  meal: Meal;
  defaultOpen?: boolean;
}

function emojiForMeal(name: string): string {
  const n = name.toLowerCase();
  if (n.includes("breakfast")) return "🍳";
  if (n.includes("lunch")) return "🥗";
  if (n.includes("dinner")) return "🍲";
  if (n.includes("snack")) return "🥜";
  return "🍽️";
}

export function MealCard({ meal, defaultOpen = false }: MealCardProps) {
  const [open, setOpen] = useState(defaultOpen);
  const totalCalories = meal.foods.reduce((sum, f) => sum + (f.calories ?? 0), 0);

  return (
    <Card className="overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition hover:bg-white/[0.03]"
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">{emojiForMeal(meal.meal)}</span>
          <div>
            <h3 className="font-display text-lg text-white">{meal.meal}</h3>
            <div className="mt-0.5 flex items-center gap-2 text-xs text-white/55">
              <Clock className="h-3 w-3" />
              <span>{meal.time}</span>
              <span className="text-white/30">·</span>
              <span>{totalCalories} kcal</span>
            </div>
          </div>
        </div>
        <ChevronDown
          className={cn(
            "h-5 w-5 text-white/50 transition",
            open && "rotate-180"
          )}
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="space-y-3 border-t border-white/5 px-5 py-4">
              {meal.foods.map((food, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-white/5 bg-white/[0.02] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="font-medium text-white">{food.name}</h4>
                      <p className="mt-0.5 text-xs text-white/55">
                        {food.quantity}
                      </p>
                    </div>
                    <Badge tone="gold">{food.calories} kcal</Badge>
                  </div>

                  {food.where_to_buy && (
                    <div className="mt-3 flex items-start gap-2 rounded-xl bg-accent-green/5 px-3 py-2 text-xs">
                      <ShoppingCart className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-green" />
                      <span className="text-white/80">
                        <span className="font-medium text-accent-green">
                          Where to buy:{" "}
                        </span>
                        {food.where_to_buy}
                      </span>
                    </div>
                  )}

                  {food.local_alternative && (
                    <div className="mt-2 flex items-start gap-2 text-xs">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-blue" />
                      <span className="text-white/65">
                        <span className="font-medium text-accent-blue">
                          Local alternative:{" "}
                        </span>
                        {food.local_alternative}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
