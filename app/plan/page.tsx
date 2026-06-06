"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  Download,
  LayoutDashboard,
  RefreshCw,
  Salad,
  Trash2,
  Zap,
} from "lucide-react";
import { OverviewTab } from "@/components/plan/OverviewTab";
import { DietTab } from "@/components/plan/DietTab";
import { ExerciseTab } from "@/components/plan/ExerciseTab";
import { PlanSkeleton } from "@/components/plan/PlanSkeleton";
import { Button } from "@/components/ui/Button";
import { BottomTabs, Tabs, type TabItem } from "@/components/ui/Tabs";
import {
  clearStoredPlan,
  loadStoredPlan,
  saveStoredPlan,
} from "@/lib/storage";
import { generatePlan } from "@/lib/ai";
import type { StoredPlan } from "@/lib/types";

const TABS: TabItem[] = [
  {
    id: "overview",
    label: "Overview",
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  { id: "diet", label: "Diet", icon: <Salad className="h-4 w-4" /> },
  {
    id: "exercise",
    label: "Exercise",
    icon: <Activity className="h-4 w-4" />,
  },
];

export default function PlanPage() {
  const router = useRouter();
  const [stored, setStored] = useState<StoredPlan | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<string>("overview");
  const [regenerating, setRegenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const data = loadStoredPlan();
    if (!data) {
      router.replace("/onboarding");
      return;
    }
    setStored(data);
    setLoaded(true);
  }, [router]);

  async function regenerate() {
    if (!stored) return;
    setRegenerating(true);
    setError(null);
    try {
      const plan = await generatePlan(stored.profile);
      const updated: StoredPlan = {
        profile: stored.profile,
        plan,
        generatedAt: new Date().toISOString(),
      };
      saveStoredPlan(updated);
      setStored(updated);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not regenerate plan."
      );
    } finally {
      setRegenerating(false);
    }
  }

  function startOver() {
    clearStoredPlan();
    router.push("/onboarding");
  }

  function printPlan() {
    if (typeof window !== "undefined") window.print();
  }

  if (!loaded || !stored) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-5xl flex-col px-6 py-10">
        <PlanSkeleton message="Loading your plan…" />
      </main>
    );
  }

  if (regenerating) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-5xl flex-col px-6 py-10">
        <PlanSkeleton message="Regenerating your plan…" />
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col px-4 pb-28 pt-6 sm:px-6 sm:pt-10 md:pb-10">
      {/* Header */}
      <header className="no-print flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-accent-green text-ink-950 shadow-glow">
            <Zap className="h-4.5 w-4.5" strokeWidth={2.5} />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-white group-hover:text-accent-green transition">
            Pulse
          </span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={regenerate}
            leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
          >
            Regenerate
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={printPlan}
            leftIcon={<Download className="h-3.5 w-3.5" />}
          >
            Print / PDF
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={startOver}
            leftIcon={<Trash2 className="h-3.5 w-3.5" />}
          >
            Start over
          </Button>
        </div>
      </header>

      {/* Tabs (desktop) */}
      <div className="no-print mt-6 hidden md:flex">
        <Tabs items={TABS} value={tab} onChange={setTab} />
      </div>

      {/* Error */}
      {error && (
        <div className="mt-4 rounded-2xl border border-accent-coral/30 bg-accent-coral/10 p-4 text-sm text-accent-coral">
          {error}
        </div>
      )}

      {/* Tab content */}
      <section className="mt-6">
        {tab === "overview" && (
          <OverviewTab plan={stored.plan} profile={stored.profile} />
        )}
        {tab === "diet" && (
          <DietTab plan={stored.plan} country={stored.profile.country} />
        )}
        {tab === "exercise" && <ExerciseTab plan={stored.plan} />}
      </section>

      {/* Bottom tabs (mobile) */}
      <BottomTabs items={TABS} value={tab} onChange={setTab} />
    </main>
  );
}
