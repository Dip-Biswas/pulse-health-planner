"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

interface TabsProps {
  items: TabItem[];
  value: string;
  onChange: (id: string) => void;
  className?: string;
}

// Desktop-and-up segmented control with an animated active pill.
export function Tabs({ items, value, onChange, className }: TabsProps) {
  return (
    <div
      role="tablist"
      className={cn(
        "relative inline-flex items-center gap-1 p-1.5",
        "rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur",
        className
      )}
    >
      {items.map((item) => {
        const isActive = item.id === value;
        return (
          <button
            key={item.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={cn(
              "relative z-10 inline-flex items-center gap-2 px-4 h-10 rounded-xl",
              "text-sm font-medium transition-colors",
              isActive ? "text-ink-950" : "text-white/70 hover:text-white"
            )}
          >
            {isActive && (
              <motion.span
                layoutId="tab-pill"
                className="absolute inset-0 -z-10 rounded-xl bg-accent-green shadow-glow"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            )}
            {item.icon}
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

// Bottom navigation for mobile.
export function BottomTabs({ items, value, onChange }: TabsProps) {
  return (
    <nav
      role="tablist"
      className={cn(
        "fixed bottom-0 inset-x-0 z-40 md:hidden",
        "border-t border-white/10 bg-ink-900/95 backdrop-blur-xl",
        "pb-[env(safe-area-inset-bottom)]"
      )}
    >
      <div className="flex items-stretch justify-around px-2">
        {items.map((item) => {
          const isActive = item.id === value;
          return (
            <button
              key={item.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(item.id)}
              className={cn(
                "flex-1 flex flex-col items-center justify-center gap-1 py-3 text-[11px] font-medium",
                isActive ? "text-accent-green" : "text-white/55"
              )}
            >
              <span className={cn("transition", isActive && "scale-110")}>
                {item.icon}
              </span>
              {item.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
