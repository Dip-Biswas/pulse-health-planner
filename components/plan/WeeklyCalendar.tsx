"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Clock, Coffee, Flame, Snowflake } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ExerciseCard } from "./ExerciseCard";
import { cn } from "@/lib/cn";
import type { WeekdayPlan } from "@/lib/types";

interface WeeklyCalendarProps {
  schedule: WeekdayPlan[];
  restDays: string[];
  expandedDay: string | null;
  onToggleDay: (day: string) => void;
}

const DAYS_ORDER = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

interface RenderedDay {
  day: string;
  isRest: boolean;
  workout?: WeekdayPlan;
}

function buildWeek(
  schedule: WeekdayPlan[],
  restDays: string[]
): RenderedDay[] {
  // Build a map of scheduled workouts keyed by day name.
  const byDay = new Map<string, WeekdayPlan>();
  for (const d of schedule) {
    byDay.set(d.day, d);
  }
  return DAYS_ORDER.map((day) => {
    const scheduled = byDay.get(day);
    const isRestFromList = restDays.includes(day);
    const isRestFromFocus =
      scheduled?.focus?.toLowerCase().trim() === "rest" ||
      (scheduled?.exercises?.length ?? 0) === 0;

    if (!scheduled || isRestFromList || isRestFromFocus) {
      return { day, isRest: true };
    }
    return { day, isRest: false, workout: scheduled };
  });
}

export function WeeklyCalendar({
  schedule,
  restDays,
  expandedDay,
  onToggleDay,
}: WeeklyCalendarProps) {
  const week = buildWeek(schedule, restDays);

  return (
    <div className="flex flex-col gap-4">
      {/* Top grid */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {week.map((d) => {
          const active = expandedDay === d.day;
          return (
            <button
              key={d.day}
              onClick={() => onToggleDay(d.day)}
              className={cn(
                "group relative flex flex-col items-start gap-2 rounded-2xl border p-3 text-left transition",
                d.isRest
                  ? "border-accent-green/20 bg-accent-green/5 hover:bg-accent-green/10"
                  : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]",
                active &&
                  "ring-2 ring-accent-green/40 border-accent-green/40 shadow-glow"
              )}
            >
              <span className="text-[10px] font-medium uppercase tracking-wider text-white/45">
                {d.day.slice(0, 3)}
              </span>
              <div className="flex items-center gap-2">
                {d.isRest ? (
                  <>
                    <Snowflake className="h-4 w-4 text-accent-green" />
                    <span className="text-sm font-medium text-white">
                      Rest
                    </span>
                  </>
                ) : (
                  <>
                    <Flame className="h-4 w-4 text-accent-coral" />
                    <span className="text-sm font-medium text-white line-clamp-1">
                      {d.workout?.focus}
                    </span>
                  </>
                )}
              </div>
              {!d.isRest && d.workout && (
                <span className="flex items-center gap-1 text-[10px] text-white/45">
                  <Clock className="h-3 w-3" />
                  {d.workout.total_duration}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Expanded day */}
      <AnimatePresence mode="wait">
        {expandedDay && (
          <motion.div
            key={expandedDay}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.25 }}
          >
            {(() => {
              const d = week.find((x) => x.day === expandedDay);
              if (!d) return null;
              if (d.isRest) {
                return (
                  <Card className="border-accent-green/20 bg-accent-green/5">
                    <div className="flex items-center gap-3 p-5">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent-green/15 text-accent-green">
                        <Coffee className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="font-display text-lg text-white">
                          {d.day} · Rest day
                        </h3>
                        <p className="text-sm text-white/65">
                          Recover, stretch lightly, hydrate, and sleep well.
                        </p>
                      </div>
                    </div>
                  </Card>
                );
              }
              const w = d.workout!;
              return (
                <Card>
                  <div className="flex flex-col gap-1 border-b border-white/5 p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="coral" icon={<Flame className="h-3 w-3" />}>
                        {w.focus}
                      </Badge>
                      <Badge tone="neutral" icon={<Clock className="h-3 w-3" />}>
                        {w.total_duration}
                      </Badge>
                    </div>
                    <h3 className="mt-2 font-display text-xl text-white">
                      {d.day} workout
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2">
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs">
                      <div className="mb-1 text-white/45">Warm-up</div>
                      <div className="text-white/80">{w.warmup}</div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs">
                      <div className="mb-1 text-white/45">Cool-down</div>
                      <div className="text-white/80">{w.cooldown}</div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 px-5 pb-5">
                    {w.exercises.map((ex, idx) => (
                      <ExerciseCard key={`${ex.name}-${idx}`} exercise={ex} />
                    ))}
                  </div>
                </Card>
              );
            })()}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
