"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

interface ProgressBarProps {
  steps: string[];
  currentStep: number; // 0-indexed
}

export function ProgressBar({ steps, currentStep }: ProgressBarProps) {
  const percent = Math.min(
    100,
    Math.max(0, (currentStep / (steps.length - 1)) * 100)
  );

  return (
    <div className="w-full">
      <div className="relative mx-auto flex max-w-xl items-center justify-between">
        {/* Track */}
        <div className="absolute left-4 right-4 top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-white/10" />
        {/* Filled track */}
        <motion.div
          className="absolute left-4 top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-accent-green shadow-glow"
          initial={false}
          animate={{ width: `calc(${percent}% - 2rem)` }}
          transition={{ type: "spring", stiffness: 220, damping: 30 }}
          style={{ maxWidth: "calc(100% - 2rem)" }}
        />
        {steps.map((step, idx) => {
          const isDone = idx < currentStep;
          const isCurrent = idx === currentStep;
          return (
            <div
              key={step}
              className="relative z-10 flex flex-col items-center gap-2"
            >
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold transition",
                  isDone &&
                    "bg-accent-green border-accent-green text-ink-950",
                  isCurrent &&
                    !isDone &&
                    "bg-ink-900 border-accent-green text-accent-green shadow-glow",
                  !isDone &&
                    !isCurrent &&
                    "bg-ink-900 border-white/15 text-white/40"
                )}
              >
                {isDone ? <Check className="h-4 w-4" strokeWidth={3} /> : idx + 1}
              </div>
              <span
                className={cn(
                  "hidden text-[11px] uppercase tracking-wider sm:block",
                  isCurrent ? "text-white" : "text-white/40"
                )}
              >
                {step}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
