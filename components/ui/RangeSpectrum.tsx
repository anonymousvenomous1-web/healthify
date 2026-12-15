"use client";

import React from "react";
import { motion } from "framer-motion";

export interface SpectrumZone {
  label: string;
  min: number;
  max: number;
  colorClass: string;
}

interface RangeSpectrumProps {
  value: number;
  min: number;
  max: number;
  zones: SpectrumZone[];
  unit?: string;
  formatValue?: (val: number) => string;
}

export function RangeSpectrum({
  value,
  min,
  max,
  zones,
  unit = "",
  formatValue,
}: RangeSpectrumProps) {
  const totalSpan = max - min || 1;
  const clamped = Math.min(max, Math.max(min, value));
  const percent = ((clamped - min) / totalSpan) * 100;

  return (
    <div className="w-full space-y-2">
      <div className="relative h-2.5 w-full rounded-full overflow-hidden flex bg-zinc-200/70 dark:bg-zinc-800/70">
        {zones.map((zone, idx) => {
          const widthPct = ((zone.max - zone.min) / totalSpan) * 100;
          return (
            <div
              key={`${zone.label}-${idx}`}
              style={{ width: `${Math.max(0, widthPct)}%` }}
              className={`h-full ${zone.colorClass} border-r border-white/40 dark:border-zinc-950/50 last:border-r-0`}
              title={`${zone.label}: ${zone.min}–${zone.max}${unit}`}
            />
          );
        })}
      </div>

      {/* Indicator Track */}
      <div className="relative h-4 w-full">
        <motion.div
          className="absolute top-0 -translate-x-1/2 flex flex-col items-center"
          initial={false}
          animate={{ left: `${percent}%` }}
          transition={{ type: "spring", stiffness: 280, damping: 28 }}
        >
          <div className="w-2.5 h-2.5 rounded-full bg-zinc-900 dark:bg-white ring-4 ring-white/80 dark:ring-zinc-900/80 shadow-sm -mt-4.5" />
          <span className="mt-1 text-[10px] font-semibold tabular-nums text-zinc-700 dark:text-zinc-200 whitespace-nowrap">
            {formatValue ? formatValue(value) : value.toFixed(1)}
            {unit}
          </span>
        </motion.div>
      </div>

      <div className="flex justify-between text-[10px] text-zinc-500 dark:text-zinc-400">
        {zones.map((zone, idx) => (
          <span key={`lbl-${zone.label}-${idx}`} className="truncate">
            {zone.label}
          </span>
        ))}
      </div>
    </div>
  );
}
