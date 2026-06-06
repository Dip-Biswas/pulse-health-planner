"use client";

import { motion } from "framer-motion";
import type { Macros } from "@/lib/types";

interface MacroRingsProps {
  macros: Macros;
}

interface RingProps {
  label: string;
  grams: number;
  fraction: number;
  color: string;
  delay: number;
}

function Ring({ label, grams, fraction, color, delay }: RingProps) {
  const r = 36;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - fraction);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative h-24 w-24">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="9"
          />
          <motion.circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.1, delay, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-lg font-bold text-white">
            {grams}g
          </span>
        </div>
      </div>
      <span className="text-xs font-medium uppercase tracking-wider text-white/60">
        {label}
      </span>
    </div>
  );
}

export function MacroRings({ macros }: MacroRingsProps) {
  // Convert grams to calories for proportional ring fills.
  // Protein/carbs ≈ 4 kcal/g, fat ≈ 9 kcal/g.
  const proteinKcal = macros.protein_g * 4;
  const carbsKcal = macros.carbs_g * 4;
  const fatKcal = macros.fat_g * 9;
  const total = proteinKcal + carbsKcal + fatKcal || 1;

  return (
    <div className="grid grid-cols-3 gap-4">
      <Ring
        label="Protein"
        grams={macros.protein_g}
        fraction={proteinKcal / total}
        color="#00FF88"
        delay={0.05}
      />
      <Ring
        label="Carbs"
        grams={macros.carbs_g}
        fraction={carbsKcal / total}
        color="#FFD166"
        delay={0.15}
      />
      <Ring
        label="Fat"
        grams={macros.fat_g}
        fraction={fatKcal / total}
        color="#FF6B6B"
        delay={0.25}
      />
    </div>
  );
}
