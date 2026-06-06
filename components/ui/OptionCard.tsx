"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

interface OptionCardProps {
  selected?: boolean;
  onClick?: () => void;
  icon?: React.ReactNode;
  title: string;
  description?: string;
  className?: string;
}

// Larger tappable selection card used across the onboarding wizard
// (gym yes/no, fitness goal, biological sex, etc.).
export function OptionCard({
  selected,
  onClick,
  icon,
  title,
  description,
  className,
}: OptionCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group relative flex flex-col items-start gap-2 rounded-2xl border p-4 text-left transition",
        "bg-white/[0.03] hover:bg-white/[0.06]",
        selected
          ? "border-accent-green/60 ring-2 ring-accent-green/30 shadow-glow"
          : "border-white/10 hover:border-white/20",
        className
      )}
    >
      {selected && (
        <span className="absolute right-3 top-3 inline-flex h-6 w-6 items-center justify-center rounded-full bg-accent-green text-ink-950">
          <Check className="h-4 w-4" strokeWidth={3} />
        </span>
      )}
      {icon && (
        <div
          className={cn(
            "inline-flex h-10 w-10 items-center justify-center rounded-xl",
            "bg-white/5 text-white/80 transition group-hover:text-white",
            selected && "bg-accent-green/15 text-accent-green"
          )}
        >
          {icon}
        </div>
      )}
      <div className="flex flex-col">
        <span className="font-medium text-white">{title}</span>
        {description && (
          <span className="mt-0.5 text-sm text-white/55">{description}</span>
        )}
      </div>
    </button>
  );
}
