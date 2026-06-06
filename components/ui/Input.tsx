"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  suffix?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  function Input({ className, label, hint, error, suffix, id, ...rest }, ref) {
    const inputId = id ?? React.useId();
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-medium uppercase tracking-wider text-white/60"
          >
            {label}
          </label>
        )}
        <div
          className={cn(
            "relative flex items-center rounded-xl border bg-white/[0.04]",
            "border-white/10 focus-within:border-accent-green/60",
            "transition shadow-inner shadow-black/20",
            error && "border-accent-coral/60"
          )}
        >
          <input
            ref={ref}
            id={inputId}
            className={cn(
              "w-full bg-transparent px-4 py-3 text-white placeholder-white/30",
              "focus:outline-none text-base",
              suffix && "pr-12",
              className
            )}
            {...rest}
          />
          {suffix && (
            <div className="absolute right-3 text-xs text-white/50 select-none">
              {suffix}
            </div>
          )}
        </div>
        {error ? (
          <p className="text-xs text-accent-coral">{error}</p>
        ) : hint ? (
          <p className="text-xs text-white/40">{hint}</p>
        ) : null}
      </div>
    );
  }
);
