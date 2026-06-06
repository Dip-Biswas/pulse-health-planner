"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

interface ToggleProps<T extends string> {
  options: ReadonlyArray<{ value: T; label: string }>;
  value: T;
  onChange: (v: T) => void;
  className?: string;
  size?: "sm" | "md";
}

export function Toggle<T extends string>({
  options,
  value,
  onChange,
  className,
  size = "md",
}: ToggleProps<T>) {
  return (
    <div
      role="radiogroup"
      className={cn(
        "inline-flex items-center p-1 rounded-xl border border-white/10 bg-white/[0.04]",
        className
      )}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              "rounded-lg font-medium transition",
              size === "sm" ? "h-8 px-3 text-xs" : "h-9 px-4 text-sm",
              active
                ? "bg-white text-ink-950 shadow"
                : "text-white/70 hover:text-white"
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
