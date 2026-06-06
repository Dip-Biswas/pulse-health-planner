"use client";

import * as React from "react";
import { ChevronDown, Check, Search } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/cn";

export interface SelectOption {
  value: string;
  label: string;
  prefix?: React.ReactNode;
}

interface SelectProps {
  options: SelectOption[];
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  label?: string;
  searchable?: boolean;
  className?: string;
}

// Custom searchable dropdown — used for the country selector.
export function Select({
  options,
  value,
  onChange,
  placeholder = "Select...",
  label,
  searchable = false,
  className,
}: SelectProps) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const containerRef = React.useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value);

  const filtered = React.useMemo(() => {
    if (!searchable || !query.trim()) return options;
    const q = query.trim().toLowerCase();
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, query, searchable]);

  React.useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    }
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  return (
    <div className={cn("flex flex-col gap-1.5", className)} ref={containerRef}>
      {label && (
        <label className="text-xs font-medium uppercase tracking-wider text-white/60">
          {label}
        </label>
      )}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "relative flex items-center justify-between gap-2 rounded-xl",
          "h-12 px-4 border bg-white/[0.04] text-left",
          "border-white/10 hover:border-white/20 focus:outline-none focus:border-accent-green/60",
          "transition"
        )}
      >
        <span
          className={cn(
            "flex items-center gap-2 truncate",
            selected ? "text-white" : "text-white/40"
          )}
        >
          {selected?.prefix}
          <span className="truncate">
            {selected?.label ?? placeholder}
          </span>
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-white/50 transition",
            open && "rotate-180"
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className={cn(
              "relative z-30 mt-1 rounded-2xl border border-white/10",
              "bg-ink-850/95 backdrop-blur-xl shadow-2xl"
            )}
          >
            {searchable && (
              <div className="flex items-center gap-2 border-b border-white/10 px-3">
                <Search className="h-4 w-4 text-white/40" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search..."
                  className="h-11 w-full bg-transparent text-sm text-white placeholder-white/30 focus:outline-none"
                />
              </div>
            )}
            <div className="max-h-64 overflow-y-auto py-1.5">
              {filtered.length === 0 ? (
                <div className="px-4 py-3 text-sm text-white/40">
                  No matches
                </div>
              ) : (
                filtered.map((opt) => {
                  const active = opt.value === value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        onChange(opt.value);
                        setOpen(false);
                        setQuery("");
                      }}
                      className={cn(
                        "flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm",
                        "hover:bg-white/5 transition",
                        active && "bg-white/5"
                      )}
                    >
                      <span className="flex items-center gap-2 text-white">
                        {opt.prefix}
                        {opt.label}
                      </span>
                      {active && (
                        <Check className="h-4 w-4 text-accent-green" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
