"use client";

import { useMemo } from "react";
import { Input } from "@/components/ui/Input";
import { Toggle } from "@/components/ui/Toggle";
import {
  cmToFeetInches,
  feetInchesToCm,
  kgToLbs,
  lbsToKg,
  roundTo,
} from "@/lib/units";
import { analyzeBMI } from "@/lib/bmi";
import type { HeightUnit, WeightUnit } from "@/lib/types";

interface StepMetricsProps {
  heightCm: number;
  weightKg: number;
  heightUnit: HeightUnit;
  weightUnit: WeightUnit;
  onChange: (patch: {
    heightCm?: number;
    weightKg?: number;
    heightUnit?: HeightUnit;
    weightUnit?: WeightUnit;
  }) => void;
}

export function StepMetrics({
  heightCm,
  weightKg,
  heightUnit,
  weightUnit,
  onChange,
}: StepMetricsProps) {
  const bmi = useMemo(
    () => analyzeBMI(heightCm, weightKg),
    [heightCm, weightKg]
  );

  // Derived display values per selected unit.
  const cmDisplay = heightCm ? Math.round(heightCm) : "";
  const { feet, inches } = cmToFeetInches(heightCm || 0);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="font-display text-2xl text-white">Your body metrics</h2>
        <p className="mt-1 text-sm text-white/55">
          We&apos;ll calculate BMI and a baseline for your plan.
        </p>
      </div>

      {/* Height */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-white/60">
            Height
          </span>
          <Toggle
            size="sm"
            options={[
              { value: "cm", label: "cm" },
              { value: "ftin", label: "ft / in" },
            ]}
            value={heightUnit}
            onChange={(v) => onChange({ heightUnit: v })}
          />
        </div>

        {heightUnit === "cm" ? (
          <Input
            type="number"
            min={100}
            max={250}
            value={cmDisplay}
            onChange={(e) => {
              const v = e.target.value;
              onChange({ heightCm: v === "" ? 0 : Number(v) });
            }}
            placeholder="e.g. 175"
            suffix="cm"
          />
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <Input
              type="number"
              min={3}
              max={8}
              value={feet || ""}
              onChange={(e) => {
                const f = Number(e.target.value || 0);
                onChange({ heightCm: feetInchesToCm(f, inches) });
              }}
              placeholder="5"
              suffix="ft"
            />
            <Input
              type="number"
              min={0}
              max={11}
              value={inches || ""}
              onChange={(e) => {
                const i = Number(e.target.value || 0);
                onChange({ heightCm: feetInchesToCm(feet, i) });
              }}
              placeholder="9"
              suffix="in"
            />
          </div>
        )}
      </div>

      {/* Weight */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-white/60">
            Weight
          </span>
          <Toggle
            size="sm"
            options={[
              { value: "kg", label: "kg" },
              { value: "lbs", label: "lbs" },
            ]}
            value={weightUnit}
            onChange={(v) => onChange({ weightUnit: v })}
          />
        </div>
        <Input
          type="number"
          min={25}
          max={400}
          value={
            weightKg
              ? weightUnit === "kg"
                ? roundTo(weightKg, 1)
                : roundTo(kgToLbs(weightKg), 1)
              : ""
          }
          onChange={(e) => {
            const v = Number(e.target.value || 0);
            onChange({
              weightKg: weightUnit === "kg" ? v : lbsToKg(v),
            });
          }}
          placeholder={weightUnit === "kg" ? "e.g. 72" : "e.g. 160"}
          suffix={weightUnit}
        />
      </div>

      {/* BMI Preview */}
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <span className="text-xs uppercase tracking-wider text-white/55">
              Your BMI
            </span>
            <div className="mt-1 flex items-baseline gap-2">
              <span
                className="font-display text-4xl font-bold"
                style={{ color: bmi.value ? bmi.color : "#ffffff60" }}
              >
                {bmi.value || "—"}
              </span>
              <span
                className="text-sm font-medium"
                style={{ color: bmi.value ? bmi.color : "#ffffff60" }}
              >
                {bmi.value ? bmi.category : ""}
              </span>
            </div>
            <p className="mt-2 max-w-xs text-xs text-white/55">
              {bmi.value
                ? bmi.description
                : "Enter your height and weight to see your BMI."}
            </p>
          </div>
          <div className="relative h-20 w-20 shrink-0">
            <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
              <circle
                cx="40"
                cy="40"
                r="32"
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="8"
              />
              <circle
                cx="40"
                cy="40"
                r="32"
                fill="none"
                stroke={bmi.value ? bmi.color : "rgba(255,255,255,0.2)"}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 32}
                strokeDashoffset={
                  2 * Math.PI * 32 * (1 - bmi.gaugeFraction)
                }
                style={{ transition: "stroke-dashoffset 0.6s ease" }}
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
