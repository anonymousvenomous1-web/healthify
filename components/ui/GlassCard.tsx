"use client";

import React from "react";
import { motion, type HTMLMotionProps } from "framer-motion";

interface GlassCardProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
  glare?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
}

const paddingMap = {
  none: "",
  sm: "p-4",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-8",
};

export function GlassCard({
  children,
  className = "",
  interactive = false,
  glare = true,
  padding = "md",
  ...props
}: GlassCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      whileHover={
        interactive
          ? {
              y: -3,
              scale: 1.006,
              transition: { type: "spring", stiffness: 380, damping: 26 },
            }
          : undefined
      }
      className={`group relative overflow-hidden rounded-3xl bg-white/65 dark:bg-zinc-900/65 backdrop-blur-2xl border border-white/50 dark:border-white/10 shadow-[0_18px_45px_-15px_rgba(15,23,42,0.08)] dark:shadow-[0_22px_55px_-15px_rgba(0,0,0,0.55)] ${paddingMap[padding]} ${className}`}
      {...props}
    >
      {glare && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-3xl bg-gradient-to-br from-white/55 via-transparent to-transparent dark:from-white/[0.07] opacity-80 transition-opacity duration-300 group-hover:opacity-100"
        />
      )}
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
