"use client";

import React from "react";
import { motion } from "framer-motion";

export interface PillTabOption<T extends string> {
  value: T;
  label: string;
  badge?: string | number;
}

interface SegmentedPillTabsProps<T extends string> {
  options: PillTabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId?: string;
  className?: string;
}

export function SegmentedPillTabs<T extends string>({
  options,
  value,
  onChange,
  layoutId = "segmented-pill",
  className = "",
}: SegmentedPillTabsProps<T>) {
  return (
    <div
      className={`inline-flex flex-wrap items-center gap-1 p-1 rounded-full bg-zinc-200/60 dark:bg-zinc-800/60 backdrop-blur-xl border border-white/40 dark:border-white/10 ${className}`}
      role="tablist"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`relative px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-full transition-colors cursor-pointer ${
              active
                ? "text-zinc-900 dark:text-zinc-50"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: "spring", stiffness: 360, damping: 30 }}
                className="absolute inset-0 rounded-full bg-white dark:bg-zinc-900 shadow-sm border border-black/5 dark:border-white/10"
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              <span>{opt.label}</span>
              {opt.badge !== undefined && (
                <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 tabular-nums">
                  {opt.badge}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
