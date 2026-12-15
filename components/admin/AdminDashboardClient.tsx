"use client";

import React, { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle,
  ExternalLink,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { SegmentedPillTabs, type PillTabOption } from "@/components/ui/SegmentedPillTabs";
import { SpringDrawer } from "@/components/ui/SpringDrawer";
import type { HealthTipDTO } from "@/components/EvidenceFeed";
import {
  createProtocolAction,
  deleteTipAction,
  logoutAdminAction,
  lookupStudyAction,
  publishTipAction,
  triggerPubmedIngestAction,
  updateTipAction,
} from "@/app/admin/actions";

type StatusFilter = "ALL" | "NEEDS_REVIEW" | "PUBLISHED" | "DRAFT";

const CATEGORIES = [
  "VISCERAL_METABOLIC",
  "CARDIO_VO2",
  "HYPERTROPHY",
  "NUTRITION",
  "SLEEP_RECOVERY",
] as const;

const METRIC_TAGS = [
  "HIGH_VISCERAL_FAT",
  "LOW_VO2_MAX",
  "RECOMP",
  "OPTIMAL",
  "HIGH_BODY_FAT",
] as const;

function parseStepsToText(raw: string): string {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.join("\n");
  } catch {
    // ignore
  }
  return raw;
}

function parseAuthorsToText(raw: string): string {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.join(", ");
  } catch {
    // ignore
  }
  return raw;
}

interface AdminDashboardClientProps {
  adminName: string;
  tips: HealthTipDTO[];
}

export function AdminDashboardClient({
  adminName,
  tips,
}: AdminDashboardClientProps) {
  const [filter, setFilter] = useState<StatusFilter>("ALL");
  const [createOpen, setCreateOpen] = useState(false);
  const [editingTip, setEditingTip] = useState<HealthTipDTO | null>(null);
  const [isPending, startTransition] = useTransition();

  // Auto-fetch PubMed state
  const [ingestKeyword, setIngestKeyword] = useState("visceral fat exercise");
  const [ingestMessage, setIngestMessage] = useState<string | null>(null);

  // Create modal DOI/PubMed lookup state
  const [lookupInput, setLookupInput] = useState("");
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [draftStudy, setDraftStudy] = useState({
    doi: "",
    pubmedId: "",
    studyTitle: "",
    authors: "",
    journalName: "",
    publicationYear: String(new Date().getFullYear()),
    abstract: "",
    studyUrl: "",
    sourceType: "MANUAL",
  });

  const counts = useMemo(
    () => ({
      ALL: tips.length,
      NEEDS_REVIEW: tips.filter((t) => t.status === "NEEDS_REVIEW").length,
      PUBLISHED: tips.filter((t) => t.status === "PUBLISHED").length,
      DRAFT: tips.filter((t) => t.status === "DRAFT").length,
    }),
    [tips]
  );

  const tabs: PillTabOption<StatusFilter>[] = [
    { value: "ALL", label: "All", badge: counts.ALL },
    { value: "NEEDS_REVIEW", label: "Review Queue", badge: counts.NEEDS_REVIEW },
    { value: "PUBLISHED", label: "Published", badge: counts.PUBLISHED },
    { value: "DRAFT", label: "Drafts", badge: counts.DRAFT },
  ];

  const visibleTips = useMemo(() => {
    if (filter === "ALL") return tips;
    return tips.filter((t) => t.status === filter);
  }, [tips, filter]);

  const handleLookup = () => {
    setLookupError(null);
    startTransition(async () => {
      const res = await lookupStudyAction(lookupInput);
      if (res.error || !res.study) {
        setLookupError(res.error ?? "Lookup failed.");
        return;
      }
      setDraftStudy({
        doi: res.study.doi ?? "",
        pubmedId: res.study.pubmedId ?? "",
        studyTitle: res.study.title,
        authors: res.study.authors.join(", "),
        journalName: res.study.journalName,
        publicationYear: String(res.study.publicationYear),
        abstract: res.study.abstract,
        studyUrl: res.study.studyUrl,
        sourceType: res.study.sourceType,
      });
    });
  };

  const handleIngest = () => {
    setIngestMessage(null);
    startTransition(async () => {
      const res = await triggerPubmedIngestAction(ingestKeyword);
      setIngestMessage(
        res.inserted > 0
          ? `Imported ${res.inserted} new study/studies into Review Queue.`
          : "No new unique studies found for that keyword."
      );
    });
  };

  return (
    <div className="min-h-screen max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            <ArrowLeft className="w-3.5 h-3.5 stroke-[1.75]" />
            <span>Back to Biometric Lab</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Clinical Literature &amp; Protocol CMS
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Signed in as <span className="font-medium text-zinc-700 dark:text-zinc-200">{adminName}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4 stroke-[2]" />
            <span>New Study &amp; Protocol</span>
          </button>

          <form action={logoutAdminAction}>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full glass-surface text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-200 hover:opacity-80 transition-opacity cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 stroke-[1.75]" />
              <span>Sign Out</span>
            </button>
          </form>
        </div>
      </header>

      {/* Automated PubMed Ingestion Bar */}
      <GlassCard padding="sm" className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-4 h-4 text-indigo-500 shrink-0 stroke-[1.75]" />
          <div className="text-xs">
            <p className="font-semibold text-zinc-800 dark:text-zinc-100">
              PubMed Clinical Trial Auto-Ingestor
            </p>
            <p className="text-zinc-500 dark:text-zinc-400">
              Pull peer-reviewed clinical trials &amp; meta-analyses directly into the Review Queue.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={ingestKeyword}
            onChange={(e) => setIngestKeyword(e.target.value)}
            placeholder="Keyword (e.g. VO2 max HIIT)"
            className="px-3 py-1.5 rounded-xl bg-white/75 dark:bg-zinc-800/75 border border-zinc-200/70 dark:border-white/10 text-xs w-52 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          />
          <button
            type="button"
            disabled={isPending}
            onClick={handleIngest}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-xs font-medium hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 stroke-[1.75] ${isPending ? "animate-spin" : ""}`} />
            <span>Fetch PubMed</span>
          </button>
        </div>
      </GlassCard>

      {ingestMessage && (
        <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 px-4 py-2.5 rounded-2xl">
          {ingestMessage}
        </p>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <SegmentedPillTabs
          options={tabs}
          value={filter}
          onChange={setFilter}
          layoutId="admin-status-pill"
        />
      </div>

      {/* Protocols List */}
      <div className="space-y-3">
        {visibleTips.map((tip) => (
          <GlassCard key={tip.id} padding="sm" className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                    tip.status === "PUBLISHED"
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      : tip.status === "NEEDS_REVIEW"
                        ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                        : "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300"
                  }`}
                >
                  {tip.status}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-zinc-900/5 dark:bg-white/10 text-zinc-600 dark:text-zinc-300">
                  {tip.category}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-indigo-500/10 text-indigo-700 dark:text-indigo-300">
                  {tip.targetMetricTag}
                </span>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {tip.study.journalName} ({tip.study.publicationYear}) · {tip.study.sourceType}
                </span>
              </div>

              <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-50 truncate">
                {tip.title}
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2">
                {tip.summary}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {tip.status !== "PUBLISHED" && (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    startTransition(() => publishTipAction(tip.id))
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium cursor-pointer"
                >
                  <CheckCircle className="w-3.5 h-3.5 stroke-[1.75]" />
                  <span>Publish</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setEditingTip(tip)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-zinc-900/5 dark:bg-white/10 hover:bg-zinc-900/10 dark:hover:bg-white/15 text-xs font-medium cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5 stroke-[1.75]" />
                <span>Edit</span>
              </button>

              <a
                href={tip.study.studyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded-xl bg-zinc-900/5 dark:bg-white/10 hover:opacity-80 text-zinc-600 dark:text-zinc-300"
                title="Open Study"
              >
                <ExternalLink className="w-3.5 h-3.5 stroke-[1.75]" />
              </a>

              <button
                type="button"
                disabled={isPending}
                onClick={() =>
                  startTransition(() => deleteTipAction(tip.id))
                }
                className="p-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 cursor-pointer"
                title="Delete Protocol"
              >
                <Trash2 className="w-3.5 h-3.5 stroke-[1.75]" />
              </button>
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Create Study & Protocol Drawer */}
      <SpringDrawer
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        subtitle="One-Click Crossref / PubMed Lookup"
        title="Add Study & Wellbeing Protocol"
      >
        <div className="space-y-6 pb-8">
          {/* DOI / PubMed Auto-Fill Box */}
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-2.5">
            <label className="block text-xs font-semibold text-emerald-800 dark:text-emerald-200">
              Auto-Fill via DOI or PubMed ID
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value)}
                placeholder="e.g. 10.1001/jamanetworkopen.2018.3605 or 30646252"
                className="flex-1 px-3 py-2 rounded-xl bg-white/85 dark:bg-zinc-900/80 border border-zinc-200/70 dark:border-white/10 text-xs focus:outline-none"
              />
              <button
                type="button"
                disabled={isPending}
                onClick={handleLookup}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-500 disabled:opacity-50 cursor-pointer"
              >
                <Search className="w-3.5 h-3.5 stroke-[1.75]" />
                <span>Auto-Fill</span>
              </button>
            </div>
            {lookupError && (
              <p className="text-xs text-rose-600 dark:text-rose-400">{lookupError}</p>
            )}
          </div>

          <form
            action={async (fd) => {
              await createProtocolAction(fd);
              setCreateOpen(false);
            }}
            className="space-y-4"
          >
            <input type="hidden" name="sourceType" value={draftStudy.sourceType} />

            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">DOI</span>
                <input
                  name="doi"
                  value={draftStudy.doi}
                  onChange={(e) => setDraftStudy((s) => ({ ...s, doi: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl bg-white/75 dark:bg-zinc-800/75 border border-zinc-200/70 dark:border-white/10 text-xs"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">PubMed ID</span>
                <input
                  name="pubmedId"
                  value={draftStudy.pubmedId}
                  onChange={(e) => setDraftStudy((s) => ({ ...s, pubmedId: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl bg-white/75 dark:bg-zinc-800/75 border border-zinc-200/70 dark:border-white/10 text-xs"
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">Study Title *</span>
              <input
                name="studyTitle"
                required
                value={draftStudy.studyTitle}
                onChange={(e) => setDraftStudy((s) => ({ ...s, studyTitle: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-white/75 dark:bg-zinc-800/75 border border-zinc-200/70 dark:border-white/10 text-xs"
              />
            </label>

            <div className="grid grid-cols-3 gap-3">
              <label className="col-span-2 space-y-1">
                <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">Journal Name</span>
                <input
                  name="journalName"
                  value={draftStudy.journalName}
                  onChange={(e) => setDraftStudy((s) => ({ ...s, journalName: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl bg-white/75 dark:bg-zinc-800/75 border border-zinc-200/70 dark:border-white/10 text-xs"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">Year</span>
                <input
                  name="publicationYear"
                  type="number"
                  value={draftStudy.publicationYear}
                  onChange={(e) => setDraftStudy((s) => ({ ...s, publicationYear: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl bg-white/75 dark:bg-zinc-800/75 border border-zinc-200/70 dark:border-white/10 text-xs"
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">Authors (comma-separated)</span>
              <input
                name="authors"
                value={draftStudy.authors}
                onChange={(e) => setDraftStudy((s) => ({ ...s, authors: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-white/75 dark:bg-zinc-800/75 border border-zinc-200/70 dark:border-white/10 text-xs"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">Study URL</span>
              <input
                name="studyUrl"
                value={draftStudy.studyUrl}
                onChange={(e) => setDraftStudy((s) => ({ ...s, studyUrl: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-white/75 dark:bg-zinc-800/75 border border-zinc-200/70 dark:border-white/10 text-xs"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">Abstract</span>
              <textarea
                name="abstract"
                rows={3}
                value={draftStudy.abstract}
                onChange={(e) => setDraftStudy((s) => ({ ...s, abstract: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-white/75 dark:bg-zinc-800/75 border border-zinc-200/70 dark:border-white/10 text-xs"
              />
            </label>

            <hr className="border-zinc-200/60 dark:border-zinc-800/70" />

            <label className="block space-y-1">
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">Actionable Protocol Title *</span>
              <input
                name="tipTitle"
                required
                placeholder="e.g. Zone 2 + 4x4 VO2 Max Polarization"
                className="w-full px-3 py-2 rounded-xl bg-white/75 dark:bg-zinc-800/75 border border-zinc-200/70 dark:border-white/10 text-xs"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">Protocol Summary *</span>
              <textarea
                name="summary"
                required
                rows={2}
                className="w-full px-3 py-2 rounded-xl bg-white/75 dark:bg-zinc-800/75 border border-zinc-200/70 dark:border-white/10 text-xs"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">Protocol Steps (one per line)</span>
              <textarea
                name="protocolSteps"
                rows={3}
                placeholder="Step 1...&#10;Step 2..."
                className="w-full px-3 py-2 rounded-xl bg-white/75 dark:bg-zinc-800/75 border border-zinc-200/70 dark:border-white/10 text-xs"
              />
            </label>

            <div className="grid grid-cols-3 gap-3">
              <label className="space-y-1">
                <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">Category</span>
                <select
                  name="category"
                  className="w-full px-2.5 py-2 rounded-xl bg-white/75 dark:bg-zinc-800/75 border border-zinc-200/70 dark:border-white/10 text-xs"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">Target Tag</span>
                <select
                  name="targetMetricTag"
                  className="w-full px-2.5 py-2 rounded-xl bg-white/75 dark:bg-zinc-800/75 border border-zinc-200/70 dark:border-white/10 text-xs"
                >
                  {METRIC_TAGS.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">Status</span>
                <select
                  name="status"
                  defaultValue="PUBLISHED"
                  className="w-full px-2.5 py-2 rounded-xl bg-white/75 dark:bg-zinc-800/75 border border-zinc-200/70 dark:border-white/10 text-xs"
                >
                  <option value="PUBLISHED">PUBLISHED</option>
                  <option value="NEEDS_REVIEW">NEEDS_REVIEW</option>
                  <option value="DRAFT">DRAFT</option>
                </select>
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-sm font-medium hover:opacity-90 cursor-pointer"
            >
              Save Study &amp; Protocol
            </button>
          </form>
        </div>
      </SpringDrawer>

      {/* Edit Protocol Drawer */}
      <SpringDrawer
        open={Boolean(editingTip)}
        onClose={() => setEditingTip(null)}
        subtitle={
          editingTip
            ? `${editingTip.study.journalName} · ${parseAuthorsToText(editingTip.study.authors)}`
            : undefined
        }
        title={editingTip ? `Edit: ${editingTip.title}` : undefined}
      >
        {editingTip && (
          <form
            action={async (fd) => {
              await updateTipAction(fd);
              setEditingTip(null);
            }}
            className="space-y-4 pb-8"
          >
            <input type="hidden" name="id" value={editingTip.id} />

            <label className="block space-y-1">
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">Protocol Title</span>
              <input
                name="title"
                required
                defaultValue={editingTip.title}
                className="w-full px-3 py-2 rounded-xl bg-white/75 dark:bg-zinc-800/75 border border-zinc-200/70 dark:border-white/10 text-xs"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">Summary</span>
              <textarea
                name="summary"
                required
                rows={3}
                defaultValue={editingTip.summary}
                className="w-full px-3 py-2 rounded-xl bg-white/75 dark:bg-zinc-800/75 border border-zinc-200/70 dark:border-white/10 text-xs"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">Protocol Steps (one per line)</span>
              <textarea
                name="protocolSteps"
                rows={4}
                defaultValue={parseStepsToText(editingTip.protocolSteps)}
                className="w-full px-3 py-2 rounded-xl bg-white/75 dark:bg-zinc-800/75 border border-zinc-200/70 dark:border-white/10 text-xs"
              />
            </label>

            <div className="grid grid-cols-3 gap-3">
              <label className="space-y-1">
                <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">Category</span>
                <select
                  name="category"
                  defaultValue={editingTip.category}
                  className="w-full px-2.5 py-2 rounded-xl bg-white/75 dark:bg-zinc-800/75 border border-zinc-200/70 dark:border-white/10 text-xs"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">Target Tag</span>
                <select
                  name="targetMetricTag"
                  defaultValue={editingTip.targetMetricTag}
                  className="w-full px-2.5 py-2 rounded-xl bg-white/75 dark:bg-zinc-800/75 border border-zinc-200/70 dark:border-white/10 text-xs"
                >
                  {METRIC_TAGS.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">Status</span>
                <select
                  name="status"
                  defaultValue={editingTip.status}
                  className="w-full px-2.5 py-2 rounded-xl bg-white/75 dark:bg-zinc-800/75 border border-zinc-200/70 dark:border-white/10 text-xs"
                >
                  <option value="PUBLISHED">PUBLISHED</option>
                  <option value="NEEDS_REVIEW">NEEDS_REVIEW</option>
                  <option value="DRAFT">DRAFT</option>
                </select>
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-sm font-medium hover:opacity-90 cursor-pointer"
            >
              Update Protocol
            </button>
          </form>
        )}
      </SpringDrawer>
    </div>
  );
}
