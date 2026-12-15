"use client";

import React, { useEffect, useState } from "react";
import { motion, useSpring } from "framer-motion";

export type RingTone = "emerald" | "amber" | "coral" | "indigo" | "cyan";

interface AnimatedRingProps {
  value: number;
  max: number;
  size?: number;
  strokeWidth?: number;
  tone?: RingTone;
  label?: string;
  unit?: string;
  decimals?: number;
  sublabel?: string;
}

const toneGradients: Record<RingTone, { from: string; to: string; track: string }> = {
  emerald: { from: "#10B981", to: "#34D399", track: "rgba(16,185,129,0.14)" },
  amber: { from: "#F59E0B", to: "#FB923C", track: "rgba(245,158,11,0.14)" },
  coral: { from: "#F43F5E", to: "#FB7185", track: "rgba(244,63,94,0.14)" },
  indigo: { from: "#6366F1", to: "#38BDF8", track: "rgba(99,102,241,0.14)" },
  cyan: { from: "#06B6D4", to: "#3B82F6", track: "rgba(6,182,212,0.14)" },
};

export function AnimatedRing({
  value,
  max,
  size = 132,
  strokeWidth = 11,
  tone = "emerald",
  label,
  unit,
  decimals = 1,
  sublabel,
}: AnimatedRingProps) {
  const safeValue = Number.isFinite(value) ? Math.max(0, value) : 0;
  const ratio = Math.min(1, Math.max(0, safeValue / (max || 1)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const gradientId = React.useId();

  const springValue = useSpring(safeValue, { stiffness: 180, damping: 24 });
  const [displayValue, setDisplayValue] = useState<string>(safeValue.toFixed(decimals));

  useEffect(() => {
    springValue.set(safeValue);
    const unsubscribe = springValue.on("change", (latest) => {
      setDisplayValue(latest.toFixed(decimals));
    });
    return () => unsubscribe();
  }, [safeValue, decimals, springValue]);

  const colors = toneGradients[tone];

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={colors.from} />
            <stop offset="100%" stopColor={colors.to} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={colors.track}
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference * (1 - ratio) }}
          transition={{ type: "spring", stiffness: 140, damping: 22 }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
        <div className="flex items-baseline gap-0.5">
          <span className="text-2xl font-semibold tracking-tight tabular-nums text-zinc-900 dark:text-zinc-50">
            {displayValue}
          </span>
          {unit && (
            <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              {unit}
            </span>
          )}
        </div>
        {label && (
          <span className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            {label}
          </span>
        )}
        {sublabel && (
          <span className="text-[10px] text-zinc-400 dark:text-zinc-500">{sublabel}</span>
        )}
      </div>
    </div>
  );
}
