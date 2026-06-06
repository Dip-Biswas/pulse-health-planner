"use client";

import { Sparkles } from "lucide-react";

// Animated shimmer skeleton shown while Claude generates the plan.
function Shimmer({ className }: { className?: string }) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl bg-white/[0.04] ${className ?? ""}`}
    >
      <div
        className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer"
        style={{ backgroundSize: "200% 100%" }}
      />
    </div>
  );
}

interface PlanSkeletonProps {
  message?: string;
}

export function PlanSkeleton({
  message = "Generating your personalized plan…",
}: PlanSkeletonProps) {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
      <div className="flex items-center justify-center gap-2 text-accent-green">
        <Sparkles className="h-4 w-4 animate-pulse" />
        <span className="text-sm font-medium uppercase tracking-wider">
          {message}
        </span>
      </div>

      <Shimmer className="h-40" />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Shimmer className="h-64" />
        <Shimmer className="h-64" />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Shimmer className="h-24" />
        <Shimmer className="h-24" />
        <Shimmer className="h-24" />
      </div>

      <Shimmer className="h-72" />
    </div>
  );
}
