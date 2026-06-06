"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Brain,
  Dumbbell,
  Globe2,
  Salad,
  Sparkles,
  Youtube,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

type ToneStyles = { bg: string; text: string };

const TONE_STYLES: Record<string, ToneStyles> = {
  green: { bg: "bg-accent-green/15", text: "text-accent-green" },
  blue: { bg: "bg-accent-blue/15", text: "text-accent-blue" },
  coral: { bg: "bg-accent-coral/15", text: "text-accent-coral" },
  gold: { bg: "bg-accent-gold/15", text: "text-accent-gold" },
};

const FEATURES = [
  {
    icon: Brain,
    title: "AI-personalized",
    description:
      "Gemini analyzes your profile to design diet and workouts uniquely yours.",
    tone: "green",
  },
  {
    icon: Globe2,
    title: "Localized food",
    description:
      "Meals tailored to your country's cuisine — with stores where you can actually buy them.",
    tone: "blue",
  },
  {
    icon: Dumbbell,
    title: "Gym or no gym",
    description:
      "Workouts adapt to your equipment. Bodyweight only? Got you. Full gym? Even better.",
    tone: "coral",
  },
  {
    icon: Youtube,
    title: "Tutorial videos",
    description:
      "Every exercise links to curated YouTube tutorials. One tap, full demo.",
    tone: "gold",
  },
] as const;

export default function LandingPage() {
  return (
    <main className="relative mx-auto flex min-h-dvh max-w-6xl flex-col px-6 py-8 sm:py-12">
      {/* Nav */}
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl bg-accent-green text-ink-950 shadow-glow">
            <Zap className="h-5 w-5" strokeWidth={2.5} />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-white">
            Pulse
          </span>
        </div>
        <Link
          href="/onboarding"
          className="text-sm text-white/70 hover:text-white transition"
        >
          Get started →
        </Link>
      </header>

      {/* Hero */}
      <section className="mt-16 flex flex-1 flex-col items-center text-center sm:mt-24">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Badge tone="green" icon={<Sparkles className="h-3 w-3" />}>
            Powered by Gemini · 100% free
          </Badge>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.05 }}
          className="mt-6 max-w-3xl font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-6xl"
        >
          Your{" "}
          <span className="bg-gradient-to-r from-accent-green via-accent-gold to-accent-coral bg-clip-text text-transparent">
            personalized
          </span>{" "}
          diet & workout plan, in seconds.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="mt-6 max-w-xl text-base text-white/65 sm:text-lg"
        >
          Tell us a bit about you — your country, body, and goals — and get a
          complete weekly plan with culturally relevant meals and video-backed
          exercises.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="mt-10 flex flex-col items-center gap-3 sm:flex-row"
        >
          <Link href="/onboarding">
            <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Build my plan
            </Button>
          </Link>
          <span className="text-xs text-white/45">
            Takes ~60 seconds · No sign-up
          </span>
        </motion.div>

        {/* Floating preview chips */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-14 flex flex-wrap items-center justify-center gap-2"
        >
          <Badge tone="green" icon={<Salad className="h-3 w-3" />}>
            5 meals/day
          </Badge>
          <Badge tone="coral" icon={<Dumbbell className="h-3 w-3" />}>
            7-day workout split
          </Badge>
          <Badge tone="blue" icon={<Globe2 className="h-3 w-3" />}>
            60+ countries
          </Badge>
          <Badge tone="gold" icon={<Youtube className="h-3 w-3" />}>
            Tutorial videos
          </Badge>
        </motion.div>
      </section>

      {/* Features */}
      <section className="mt-24 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5, delay: i * 0.06 }}
            className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 shadow-glass backdrop-blur-xl"
          >
            <span
              className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${TONE_STYLES[f.tone].bg} ${TONE_STYLES[f.tone].text}`}
            >
              <f.icon className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-display text-lg font-semibold text-white">
              {f.title}
            </h3>
            <p className="mt-1.5 text-sm text-white/60">{f.description}</p>
          </motion.div>
        ))}
      </section>

      <footer className="mt-24 flex flex-col items-center gap-2 pb-4 text-xs text-white/35 sm:flex-row sm:justify-between">
        <span>© {new Date().getFullYear()} Pulse · Built with Gemini</span>
        <span>
          Plans are AI-generated. Always consult a professional for medical
          advice.
        </span>
      </footer>
    </main>
  );
}
