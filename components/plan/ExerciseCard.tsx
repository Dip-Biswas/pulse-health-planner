"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Play, Repeat, Timer } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { youtubeSearchUrl } from "@/lib/ai";
import { cn } from "@/lib/cn";
import type { Exercise } from "@/lib/types";

interface ExerciseCardProps {
  exercise: Exercise;
}

export function ExerciseCard({ exercise }: ExerciseCardProps) {
  const [open, setOpen] = useState(false);

  function watch() {
    if (typeof window === "undefined") return;
    window.open(
      youtubeSearchUrl(exercise.youtube_search_query),
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ type: "spring", stiffness: 320, damping: 24 }}
      className={cn(
        "rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur",
        "shadow-glass overflow-hidden"
      )}
    >
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <h4 className="truncate font-medium text-white">{exercise.name}</h4>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <Badge tone="green" icon={<Repeat className="h-3 w-3" />}>
              {exercise.sets} × {exercise.reps}
            </Badge>
            <Badge tone="neutral" icon={<Timer className="h-3 w-3" />}>
              Rest {exercise.rest}
            </Badge>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            onClick={() => setOpen((v) => !v)}
            className={cn(
              "inline-flex h-9 w-9 items-center justify-center rounded-lg",
              "border border-white/10 bg-white/[0.04] text-white/70 hover:text-white transition",
              open && "text-white"
            )}
            aria-label="Show instructions"
          >
            <ChevronDown
              className={cn("h-4 w-4 transition", open && "rotate-180")}
            />
          </button>
          <Button
            size="sm"
            pulse
            onClick={watch}
            leftIcon={<Play className="h-3.5 w-3.5 fill-current" />}
          >
            Watch
          </Button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-white/5"
          >
            <div className="px-4 py-3 text-sm text-white/75">
              {exercise.instructions}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
