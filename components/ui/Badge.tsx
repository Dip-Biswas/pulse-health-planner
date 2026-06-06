"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

type Tone = "green" | "coral" | "gold" | "blue" | "purple" | "neutral";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
  icon?: React.ReactNode;
}

const TONES: Record<Tone, string> = {
  green: "bg-accent-green/15 text-accent-green border-accent-green/30",
  coral: "bg-accent-coral/15 text-accent-coral border-accent-coral/30",
  gold: "bg-accent-gold/15 text-accent-gold border-accent-gold/30",
  blue: "bg-accent-blue/15 text-accent-blue border-accent-blue/30",
  purple: "bg-accent-purple/15 text-accent-purple border-accent-purple/30",
  neutral: "bg-white/10 text-white/80 border-white/15",
};

export function Badge({
  className,
  tone = "neutral",
  icon,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full",
        "text-xs font-medium border",
        TONES[tone],
        className
      )}
      {...rest}
    >
      {icon}
      {children}
    </span>
  );
}
