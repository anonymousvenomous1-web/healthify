"use client";

import React, { useMemo, useState } from "react";
import {
  BookOpen,
  ExternalLink,
  Sparkles,
  CheckCircle2,
  FlaskConical,
  ArrowUpRight,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { SegmentedPillTabs, type PillTabOption } from "@/components/ui/SegmentedPillTabs";
import { SpringDrawer } from "@/components/ui/SpringDrawer";

export interface StudyDTO {
  id: string;
  doi: string | null;
  pubmedId: string | null;
  title: string;
  authors: string;
  journalName: string;
  publicationYear: number;
  abstract: string;
  studyUrl: string;
  sourceType: string;
}

export interface HealthTipDTO {
  id: string;
  title: string;
  slug: string;
  summary: string;
  protocolSteps: string;
  category: string;
  targetMetricTag: string;
  status: string;
  study: StudyDTO;
}

type FeedFilter =
  | "ALL"
  | "RECOMMENDED"
  | "VISCERAL_METABOLIC"
  | "CARDIO_VO2"
  | "HYPERTROPHY"
  | "NUTRITION";

const categoryLabels: Record<string, string> = {
  VISCERAL_METABOLIC: "Visceral & Metabolic",
  CARDIO_VO2: "VO2 & Cardio",
  HYPERTROPHY: "Hypertrophy",
  NUTRITION: "Nutrition",
  SLEEP_RECOVERY: "Sleep & Recovery",
};

function parseStringArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.map(String);
  } catch {
    // Fallback if plain text
  }
  return raw
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

interface EvidenceFeedProps {
  tips: HealthTipDTO[];
  recommendedTags: string[];
}

export function EvidenceFeed({ tips, recommendedTags }: EvidenceFeedProps) {
  const [filter, setFilter] = useState<FeedFilter>("ALL");
  const [selectedTip, setSelectedTip] = useState<HealthTipDTO | null>(null);

  const recommendedSet = useMemo(
    () => new Set(recommendedTags),
    [recommendedTags]
  );

  const recommendedCount = useMemo(
    () => tips.filter((t) => recommendedSet.has(t.targetMetricTag)).length,
    [tips, recommendedSet]
  );

  const filterOptions: PillTabOption<FeedFilter>[] = [
    { value: "ALL", label: "All Studies", badge: tips.length },
    { value: "RECOMMENDED", label: "For Your Biometrics", badge: recommendedCount },
    { value: "VISCERAL_METABOLIC", label: "Visceral" },
    { value: "CARDIO_VO2", label: "VO2 Max" },
    { value: "HYPERTROPHY", label: "Hypertrophy" },
    { value: "NUTRITION", label: "Nutrition" },
  ];

  const filteredTips = useMemo(() => {
    const base = tips.filter((tip) => {
      if (filter === "ALL") return true;
      if (filter === "RECOMMENDED") return recommendedSet.has(tip.targetMetricTag);
      return tip.category === filter;
    });

    // Sort biometric-matched protocols first
    return [...base].sort((a, b) => {
      const aMatch = recommendedSet.has(a.targetMetricTag) ? 1 : 0;
      const bMatch = recommendedSet.has(b.targetMetricTag) ? 1 : 0;
      if (aMatch !== bMatch) return bMatch - aMatch;
      return b.study.publicationYear - a.study.publicationYear;
    });
  }, [tips, filter, recommendedSet]);

  const selectedAuthors = selectedTip
    ? parseStringArray(selectedTip.study.authors)
    : [];
  const selectedSteps = selectedTip
    ? parseStringArray(selectedTip.protocolSteps)
    : [];

  return (
    <section id="evidence-feed" className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            <FlaskConical className="w-3.5 h-3.5 stroke-[1.75]" />
            <span>Peer-Reviewed Protocol Library</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Evidence-Based Wellbeing Feed
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl">
            Protocols are dynamically ranked against your live biometric markers. Click any study to inspect the full abstract, methodology, and citation.
          </p>
        </div>

        <SegmentedPillTabs
          options={filterOptions}
          value={filter}
          onChange={setFilter}
          layoutId="feed-filter-pill"
        />
      </div>

      {filteredTips.length === 0 ? (
        <GlassCard className="text-center py-12">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            No published protocols match this filter yet.
          </p>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredTips.map((tip) => {
            const isMatched = recommendedSet.has(tip.targetMetricTag);
            const authors = parseStringArray(tip.study.authors);
            const firstAuthor = authors[0] ?? "Research Group";

            return (
              <GlassCard
                key={tip.id}
                interactive
                onClick={() => setSelectedTip(tip)}
                className={`cursor-pointer flex flex-col justify-between h-full transition-colors ${
                  isMatched
                    ? "ring-1 ring-emerald-500/35 dark:ring-emerald-400/30"
                    : ""
                }`}
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-zinc-900/5 dark:bg-white/10 text-zinc-700 dark:text-zinc-300">
                      {categoryLabels[tip.category] ?? tip.category}
                    </span>

                    {isMatched && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                        <Sparkles className="w-3 h-3 stroke-[1.75]" />
                        <span>Biometric Match</span>
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 leading-snug group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">
                      {tip.title}
                    </h3>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-3 leading-relaxed">
                      {tip.summary}
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-zinc-200/60 dark:border-zinc-800/70 flex items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                  <div className="min-w-0">
                    <p className="font-medium text-zinc-700 dark:text-zinc-300 truncate">
                      {tip.study.journalName} ({tip.study.publicationYear})
                    </p>
                    <p className="truncate">
                      {firstAuthor}
                      {authors.length > 1 ? " et al." : ""}
                    </p>
                  </div>
                  <span className="shrink-0 inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                    <span>Abstract</span>
                    <ArrowUpRight className="w-3.5 h-3.5 stroke-[1.75]" />
                  </span>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      <SpringDrawer
        open={Boolean(selectedTip)}
        onClose={() => setSelectedTip(null)}
        subtitle={
          selectedTip
            ? `${selectedTip.study.journalName} · ${selectedTip.study.publicationYear}`
            : undefined
        }
        title={selectedTip?.title}
      >
        {selectedTip && (
          <div className="space-y-6 pb-8">
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Clinical Protocol Summary
              </h4>
              <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                {selectedTip.summary}
              </p>
            </div>

            {selectedSteps.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Actionable Protocol Steps
                </h4>
                <ul className="space-y-2.5">
                  {selectedSteps.map((step, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 p-3 rounded-2xl bg-zinc-100/70 dark:bg-zinc-800/60 border border-zinc-200/50 dark:border-white/5 text-sm text-zinc-800 dark:text-zinc-200"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400 stroke-[1.75]" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="space-y-2.5 p-4 rounded-2xl bg-zinc-50/80 dark:bg-zinc-950/60 border border-zinc-200/60 dark:border-white/10">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                <BookOpen className="w-3.5 h-3.5 stroke-[1.75]" />
                <span>Primary Study Citation</span>
              </div>
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 leading-snug">
                {selectedTip.study.title}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {selectedAuthors.join(", ")}
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed pt-1">
                {selectedTip.study.abstract}
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3 text-xs">
                {selectedTip.study.doi && (
                  <span className="px-2 py-1 rounded-md bg-zinc-200/70 dark:bg-zinc-800 font-mono text-[11px] text-zinc-700 dark:text-zinc-300">
                    DOI: {selectedTip.study.doi}
                  </span>
                )}
                {selectedTip.study.pubmedId && (
                  <span className="px-2 py-1 rounded-md bg-zinc-200/70 dark:bg-zinc-800 font-mono text-[11px] text-zinc-700 dark:text-zinc-300">
                    PMID: {selectedTip.study.pubmedId}
                  </span>
                )}
              </div>
            </div>

            <a
              href={selectedTip.study.studyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-sm font-medium hover:opacity-90 transition-opacity"
            >
              <span>Read Full Study</span>
              <ExternalLink className="w-4 h-4 stroke-[1.75]" />
            </a>
          </div>
        )}
      </SpringDrawer>
    </section>
  );
}
