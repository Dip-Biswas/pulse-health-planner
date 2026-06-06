"use client";

import { User, Users, UserCircle2 } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { OptionCard } from "@/components/ui/OptionCard";
import { COUNTRIES } from "@/lib/countries";
import type { BiologicalSex } from "@/lib/types";

interface StepPersonalProps {
  age: number | "";
  sex: BiologicalSex | null;
  country: string;
  onChange: (patch: {
    age?: number | "";
    sex?: BiologicalSex;
    country?: string;
  }) => void;
}

const COUNTRY_OPTIONS = COUNTRIES.map((c) => ({
  value: c.name,
  label: c.name,
  prefix: <span className="text-base">{c.flag}</span>,
}));

const SEX_OPTIONS: Array<{
  value: BiologicalSex;
  title: string;
  icon: React.ReactNode;
}> = [
  { value: "Male", title: "Male", icon: <User className="h-5 w-5" /> },
  { value: "Female", title: "Female", icon: <UserCircle2 className="h-5 w-5" /> },
  { value: "Other", title: "Other", icon: <Users className="h-5 w-5" /> },
];

export function StepPersonal({
  age,
  sex,
  country,
  onChange,
}: StepPersonalProps) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="font-display text-2xl text-white">Tell us about you</h2>
        <p className="mt-1 text-sm text-white/55">
          We use this to set caloric baselines and culturally relevant meals.
        </p>
      </div>

      <Input
        label="Age"
        type="number"
        min={10}
        max={90}
        value={age}
        onChange={(e) => {
          const v = e.target.value;
          onChange({ age: v === "" ? "" : Number(v) });
        }}
        placeholder="e.g. 28"
        suffix="years"
        hint="Used for caloric baselines (10–90)"
      />

      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium uppercase tracking-wider text-white/60">
          Biological sex
        </span>
        <div className="grid grid-cols-3 gap-3">
          {SEX_OPTIONS.map((opt) => (
            <OptionCard
              key={opt.value}
              selected={sex === opt.value}
              onClick={() => onChange({ sex: opt.value })}
              icon={opt.icon}
              title={opt.title}
            />
          ))}
        </div>
      </div>

      <Select
        label="Country"
        searchable
        options={COUNTRY_OPTIONS}
        value={country}
        onChange={(v) => onChange({ country: v })}
        placeholder="Choose your country"
      />
    </div>
  );
}
