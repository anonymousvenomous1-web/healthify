"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  Flame,
  HeartPulse,
  Ruler,
  Scale,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import {
  calculateBiometrics,
  type BiometricInput,
  type FitnessGoal,
  type Gender,
} from "@/lib/biometrics";
import { GlassCard } from "@/components/ui/GlassCard";
import { AnimatedRing } from "@/components/ui/AnimatedRing";
import { RangeSpectrum } from "@/components/ui/RangeSpectrum";
import { SegmentedPillTabs } from "@/components/ui/SegmentedPillTabs";
import { EvidenceFeed, type HealthTipDTO } from "@/components/EvidenceFeed";

const PA_R_DESCRIPTIONS = [
  "0 · Sedentary (little or no exercise)",
  "1 · Light daily movement",
  "2 · 10–60 min/wk moderate activity",
  "3 · > 1 hr/wk moderate activity",
  "4 · ~30 min/wk vigorous training",
  "5 · 30–60 min/wk vigorous training",
  "6 · 1–3 hr/wk vigorous training",
  "7 · > 3 hr/wk vigorous endurance/strength",
];

interface HealthifyWorkspaceProps {
  initialTips: HealthTipDTO[];
}

export function HealthifyWorkspace({ initialTips }: HealthifyWorkspaceProps) {
  const [input, setInput] = useState<BiometricInput>({
    gender: "male",
    age: 31,
    heightCm: 178,
    weightKg: 78,
    activityRating: 4,
    restingHeartRate: 58,
    neckCm: 38,
    waistCm: 83,
    hipCm: 96,
    goal: "recomp",
  });

  const [showCircumferences, setShowCircumferences] = useState(true);

  const result = useMemo(() => calculateBiometrics(input), [input]);

  const updateNumber = (
    key: keyof BiometricInput,
    raw: string,
    allowNull = false
  ) => {
    if (allowNull && raw.trim() === "") {
      setInput((prev) => ({ ...prev, [key]: null }));
      return;
    }
    const parsed = Number(raw);
    if (!Number.isNaN(parsed)) {
      setInput((prev) => ({ ...prev, [key]: parsed }));
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Floating VisionOS Glass Header */}
      <header className="sticky top-0 z-40 px-4 sm:px-6 pt-3 pb-2">
        <div className="max-w-7xl mx-auto rounded-full glass-surface px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center text-white shadow-sm">
              <Activity className="w-4 h-4 stroke-[2]" />
            </div>
            <div>
              <span className="text-sm sm:text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                Healthify
              </span>
              <span className="hidden sm:inline-block ml-2 text-xs text-zinc-500 dark:text-zinc-400">
                Biometric &amp; Longevity Intelligence
              </span>
            </div>
          </div>

          <nav className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm font-medium">
            <a
              href="#biometric-lab"
              className="px-3 py-1.5 rounded-full text-zinc-700 dark:text-zinc-300 hover:bg-zinc-900/5 dark:hover:bg-white/10 transition-colors"
            >
              Biometric Lab
            </a>
            <a
              href="#evidence-feed"
              className="px-3 py-1.5 rounded-full text-zinc-700 dark:text-zinc-300 hover:bg-zinc-900/5 dark:hover:bg-white/10 transition-colors"
            >
              Evidence Feed
            </a>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:opacity-90 transition-opacity"
            >
              <ShieldCheck className="w-3.5 h-3.5 stroke-[1.75]" />
              <span>Admin CMS</span>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-14">
        {/* Hero Intro */}
        <section id="biometric-lab" className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                Zero-Signup Clinical Engine
              </p>
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                Physiological Bento Dashboard
              </h1>
              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
                Live body composition, visceral adiposity risk, and cardiorespiratory VO<sub>2</sub> max modeling—paired directly with peer-reviewed literature.
              </p>
            </div>

            <SegmentedPillTabs<FitnessGoal>
              layoutId="goal-pill"
              value={input.goal}
              onChange={(goal) => setInput((prev) => ({ ...prev, goal }))}
              options={[
                { value: "recomp", label: "Recomp" },
                { value: "fat_loss", label: "Fat Loss" },
                { value: "lean_bulk", label: "Lean Bulk" },
                { value: "maintenance", label: "Maintain" },
              ]}
            />
          </div>

          {/* Main Bento Grid: Controls + Live Physiological Rings */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left Input Console (4 cols) */}
            <GlassCard className="lg:col-span-4 space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-emerald-600 dark:text-emerald-400 stroke-[1.75]" />
                  <h2 className="text-base font-semibold tracking-tight">
                    Biometric Inputs
                  </h2>
                </div>
                <SegmentedPillTabs<Gender>
                  layoutId="gender-pill"
                  value={input.gender}
                  onChange={(gender) => setInput((prev) => ({ ...prev, gender }))}
                  options={[
                    { value: "male", label: "Male" },
                    { value: "female", label: "Female" },
                  ]}
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <label className="space-y-1">
                  <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    Age (yrs)
                  </span>
                  <input
                    type="number"
                    min={14}
                    max={100}
                    value={input.age}
                    onChange={(e) => updateNumber("age", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white/70 dark:bg-zinc-800/70 border border-zinc-200/70 dark:border-white/10 text-sm font-medium tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    Height (cm)
                  </span>
                  <input
                    type="number"
                    min={120}
                    max={230}
                    value={input.heightCm}
                    onChange={(e) => updateNumber("heightCm", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white/70 dark:bg-zinc-800/70 border border-zinc-200/70 dark:border-white/10 text-sm font-medium tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    Weight (kg)
                  </span>
                  <input
                    type="number"
                    min={30}
                    max={250}
                    step={0.5}
                    value={input.weightKg}
                    onChange={(e) => updateNumber("weightKg", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white/70 dark:bg-zinc-800/70 border border-zinc-200/70 dark:border-white/10 text-sm font-medium tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                  />
                </label>
              </div>

              {/* PA-R Activity Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-zinc-600 dark:text-zinc-300">
                    Physical Activity Rating (PA-R)
                  </span>
                  <span className="font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                    {input.activityRating} / 7
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={7}
                  step={1}
                  value={input.activityRating}
                  onChange={(e) => updateNumber("activityRating", e.target.value)}
                  className="w-full apple-slider"
                />
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {PA_R_DESCRIPTIONS[input.activityRating]}
                </p>
              </div>

              {/* Resting Heart Rate */}
              <label className="block space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    Resting Heart Rate (bpm, optional)
                  </span>
                  <span className="text-[10px] text-indigo-600 dark:text-indigo-400">
                    Enables Uth-Sørensen VO2
                  </span>
                </div>
                <input
                  type="number"
                  min={32}
                  max={130}
                  placeholder="e.g. 58"
                  value={input.restingHeartRate ?? ""}
                  onChange={(e) =>
                    updateNumber("restingHeartRate", e.target.value, true)
                  }
                  className="w-full px-3 py-2 rounded-xl bg-white/70 dark:bg-zinc-800/70 border border-zinc-200/70 dark:border-white/10 text-sm font-medium tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
              </label>

              {/* Optional Circumferences Toggle */}
              <div className="pt-2 border-t border-zinc-200/60 dark:border-zinc-800/70 space-y-3">
                <button
                  type="button"
                  onClick={() => setShowCircumferences((v) => !v)}
                  className="w-full flex items-center justify-between text-xs font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <Ruler className="w-3.5 h-3.5 stroke-[1.75]" />
                    <span>Tape Circumferences (US Navy &amp; WHtR)</span>
                  </span>
                  <span className="text-emerald-600 dark:text-emerald-400">
                    {showCircumferences ? "Hide" : "Show"}
                  </span>
                </button>

                {showCircumferences && (
                  <div className="grid grid-cols-3 gap-2.5">
                    <label className="space-y-1">
                      <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        Neck (cm)
                      </span>
                      <input
                        type="number"
                        step={0.5}
                        placeholder="38"
                        value={input.neckCm ?? ""}
                        onChange={(e) =>
                          updateNumber("neckCm", e.target.value, true)
                        }
                        className="w-full px-2.5 py-1.5 rounded-xl bg-white/70 dark:bg-zinc-800/70 border border-zinc-200/70 dark:border-white/10 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        Waist (cm)
                      </span>
                      <input
                        type="number"
                        step={0.5}
                        placeholder="83"
                        value={input.waistCm ?? ""}
                        onChange={(e) =>
                          updateNumber("waistCm", e.target.value, true)
                        }
                        className="w-full px-2.5 py-1.5 rounded-xl bg-white/70 dark:bg-zinc-800/70 border border-zinc-200/70 dark:border-white/10 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        Hip (cm)
                      </span>
                      <input
                        type="number"
                        step={0.5}
                        placeholder="96"
                        value={input.hipCm ?? ""}
                        onChange={(e) =>
                          updateNumber("hipCm", e.target.value, true)
                        }
                        className="w-full px-2.5 py-1.5 rounded-xl bg-white/70 dark:bg-zinc-800/70 border border-zinc-200/70 dark:border-white/10 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                      />
                    </label>
                  </div>
                )}
              </div>
            </GlassCard>

            {/* Right Bento Output Grid (8 cols) */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Card 1: Body Composition & FFMI */}
              <GlassCard className="flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      Body Composition
                    </p>
                    <h3 className="text-lg font-semibold tracking-tight mt-0.5">
                      {result.bodyFatCategory}
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                    {result.bodyFatMethod}
                  </span>
                </div>

                <div className="flex items-center gap-5">
                  <AnimatedRing
                    value={result.bodyFatPct}
                    max={45}
                    tone={result.bodyFatTone}
                    unit="%"
                    label="Body Fat"
                  />
                  <div className="flex-1 space-y-2.5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-zinc-500 dark:text-zinc-400">
                        Lean Mass
                      </span>
                      <span className="font-semibold tabular-nums">
                        {result.leanBodyMassKg.toFixed(1)} kg
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500 dark:text-zinc-400">
                        Fat Mass
                      </span>
                      <span className="font-semibold tabular-nums">
                        {result.fatMassKg.toFixed(1)} kg
                      </span>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-zinc-200/60 dark:border-zinc-800/70">
                      <span className="text-zinc-500 dark:text-zinc-400">
                        FFMI
                      </span>
                      <span className="font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                        {result.ffmi.toFixed(1)} kg/m²
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      {result.ffmiCategory}
                    </p>
                  </div>
                </div>
              </GlassCard>

              {/* Card 2: Cardiorespiratory Fitness (VO2 max) */}
              <GlassCard className="flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      Cardiorespiratory Fitness
                    </p>
                    <h3 className="text-lg font-semibold tracking-tight mt-0.5 flex items-center gap-1.5">
                      <HeartPulse className="w-4 h-4 text-indigo-500 stroke-[1.75]" />
                      <span>{result.vo2Classification}</span>
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                    VO2 Max
                  </span>
                </div>

                <div className="flex items-center gap-5">
                  <AnimatedRing
                    value={result.vo2MaxPrimary}
                    max={75}
                    tone={result.vo2Tone}
                    label="ml/kg/min"
                  />
                  <div className="flex-1 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-zinc-500 dark:text-zinc-400">
                        Jackson Eq.
                      </span>
                      <span className="font-semibold tabular-nums">
                        {result.vo2MaxJackson.toFixed(1)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500 dark:text-zinc-400">
                        Uth HR Ratio
                      </span>
                      <span className="font-semibold tabular-nums">
                        {result.vo2MaxUth !== null
                          ? result.vo2MaxUth.toFixed(1)
                          : "Enter RHR"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500 dark:text-zinc-400">
                        Est. HRmax
                      </span>
                      <span className="font-semibold tabular-nums">
                        {Math.round(result.hrMaxEstimated)} bpm
                      </span>
                    </div>
                  </div>
                </div>

                <RangeSpectrum
                  value={result.vo2MaxPrimary}
                  min={20}
                  max={70}
                  zones={[
                    { label: "Poor", min: 20, max: 35, colorClass: "bg-rose-400/80" },
                    { label: "Fair", min: 35, max: 42, colorClass: "bg-amber-400/80" },
                    { label: "Good", min: 42, max: 50, colorClass: "bg-cyan-400/80" },
                    { label: "Superior", min: 50, max: 70, colorClass: "bg-emerald-400/85" },
                  ]}
                />
              </GlassCard>

              {/* Card 3: Visceral Fat & Central Adiposity */}
              <GlassCard className="flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      Visceral &amp; Central Adiposity
                    </p>
                    <h3 className="text-lg font-semibold tracking-tight mt-0.5">
                      {result.visceralTier} Risk
                    </h3>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium ${
                      result.visceralTone === "emerald"
                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                        : result.visceralTone === "amber"
                          ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                          : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                    }`}
                  >
                    Rating {result.visceralFatRating} / 59
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-2xl bg-zinc-100/70 dark:bg-zinc-800/60">
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Visceral Rating
                    </p>
                    <p className="text-2xl font-semibold tracking-tight tabular-nums mt-0.5">
                      {result.visceralFatRating}
                    </p>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                      Optimal &lt; 12
                    </p>
                  </div>
                  <div className="p-3 rounded-2xl bg-zinc-100/70 dark:bg-zinc-800/60">
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Waist-to-Height
                    </p>
                    <p className="text-2xl font-semibold tracking-tight tabular-nums mt-0.5">
                      {result.whtr !== null ? result.whtr.toFixed(2) : "—"}
                    </p>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                      Target &lt; 0.50 ({result.whtrCategory})
                    </p>
                  </div>
                </div>

                <RangeSpectrum
                  value={result.visceralFatRating}
                  min={1}
                  max={30}
                  decimals-unit=""
                  formatValue={(v) => `${Math.round(v)}`}
                  zones={[
                    { label: "Healthy <12", min: 1, max: 12, colorClass: "bg-emerald-400/85" },
                    { label: "Elevated 13-15", min: 12, max: 16, colorClass: "bg-amber-400/85" },
                    { label: "High >15", min: 16, max: 30, colorClass: "bg-rose-400/85" },
                  ]}
                />
              </GlassCard>

              {/* Card 4: BMI, BMR/TDEE & Macro Split */}
              <GlassCard className="flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      Metabolic &amp; Macro Targets
                    </p>
                    <h3 className="text-lg font-semibold tracking-tight mt-0.5 flex items-center gap-1.5">
                      <Flame className="w-4 h-4 text-amber-500 stroke-[1.75]" />
                      <span className="tabular-nums">
                        {result.macros.targetCalories} kcal/day
                      </span>
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-zinc-900/5 dark:bg-white/10 text-zinc-700 dark:text-zinc-300 tabular-nums">
                    <Scale className="w-3 h-3 stroke-[1.75]" />
                    <span>BMI {result.bmi.toFixed(1)}</span>
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/15">
                    <p className="text-[10px] uppercase tracking-wider text-emerald-700 dark:text-emerald-300 font-medium">
                      Protein
                    </p>
                    <p className="text-lg font-semibold tabular-nums mt-0.5">
                      {result.macros.proteinGrams}g
                    </p>
                    <p className="text-[10px] text-zinc-500 tabular-nums">
                      {result.macros.proteinPct}%
                    </p>
                  </div>
                  <div className="p-2.5 rounded-2xl bg-sky-500/10 border border-sky-500/15">
                    <p className="text-[10px] uppercase tracking-wider text-sky-700 dark:text-sky-300 font-medium">
                      Carbs
                    </p>
                    <p className="text-lg font-semibold tabular-nums mt-0.5">
                      {result.macros.carbGrams}g
                    </p>
                    <p className="text-[10px] text-zinc-500 tabular-nums">
                      {result.macros.carbPct}%
                    </p>
                  </div>
                  <div className="p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/15">
                    <p className="text-[10px] uppercase tracking-wider text-amber-700 dark:text-amber-300 font-medium">
                      Fats
                    </p>
                    <p className="text-lg font-semibold tabular-nums mt-0.5">
                      {result.macros.fatGrams}g
                    </p>
                    <p className="text-[10px] text-zinc-500 tabular-nums">
                      {result.macros.fatPct}%
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 pt-1 border-t border-zinc-200/60 dark:border-zinc-800/70 tabular-nums">
                  <span>BMR: {result.bmr} kcal</span>
                  <span>TDEE: {result.tdee} kcal</span>
                  <span>WHO BMI: {result.bmiCategory}</span>
                </div>
              </GlassCard>

              {/* Insights Banner (Span 2) */}
              <GlassCard className="sm:col-span-2 bg-gradient-to-r from-emerald-500/[0.07] via-cyan-500/[0.06] to-indigo-500/[0.07]">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 shrink-0">
                    <Sparkles className="w-4 h-4 stroke-[1.75]" />
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                      Clinical Physiological Insights
                    </p>
                    <ul className="space-y-1 text-sm text-zinc-700 dark:text-zinc-300">
                      {result.insights.map((insight, idx) => (
                        <li key={idx}>{insight}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </GlassCard>
            </div>
          </div>
        </section>

        {/* Evidence Feed */}
        <EvidenceFeed
          tips={initialTips}
          recommendedTags={result.recommendedTags}
        />
      </main>
    </div>
  );
}
