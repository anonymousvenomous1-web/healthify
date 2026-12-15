"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

interface SpringDrawerProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function SpringDrawer({
  open,
  onClose,
  title,
  subtitle,
  children,
}: SpringDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-zinc-950/30 dark:bg-black/55 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: "100%", opacity: 0.6 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0.6 }}
            transition={{ type: "spring", stiffness: 310, damping: 32 }}
            className="relative z-10 w-full max-w-xl h-full overflow-y-auto bg-white/85 dark:bg-zinc-900/90 backdrop-blur-3xl border-l border-white/40 dark:border-white/10 shadow-2xl p-6 sm:p-8 flex flex-col"
            role="dialog"
            aria-modal="true"
            aria-label={title ?? "Details"}
          >
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-zinc-200/70 dark:border-zinc-800/80">
              <div className="space-y-1">
                {subtitle && (
                  <p className="text-xs font-medium uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    {subtitle}
                  </p>
                )}
                {title && (
                  <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 leading-snug">
                    {title}
                  </h2>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="shrink-0 rounded-full p-2 bg-zinc-100/80 dark:bg-zinc-800/80 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300 transition-colors"
                aria-label="Close drawer"
              >
                <X className="w-4 h-4 stroke-[1.75]" />
              </button>
            </div>
            <div className="flex-1 pt-6">{children}</div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
