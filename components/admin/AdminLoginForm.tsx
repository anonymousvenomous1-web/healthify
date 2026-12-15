"use client";

import React, { useActionState } from "react";
import Link from "next/link";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { loginAdminAction } from "@/app/admin/actions";

export function AdminLoginForm() {
  const [state, formAction, isPending] = useActionState(loginAdminAction, undefined);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 stroke-[1.75]" />
          <span>Back to Healthify Lab</span>
        </Link>

        <GlassCard padding="lg" className="space-y-6">
          <div className="space-y-2 text-center">
            <div className="mx-auto w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center text-white shadow-md">
              <ShieldCheck className="w-5 h-5 stroke-[1.75]" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Healthify Clinical CMS
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Sign in with your administrator credentials to curate peer-reviewed protocols.
            </p>
          </div>

          <form action={formAction} className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Admin Email
              </span>
              <input
                name="email"
                type="email"
                required
                defaultValue="admin@healthify.app"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white/75 dark:bg-zinc-800/75 border border-zinc-200/70 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Password
              </span>
              <input
                name="password"
                type="password"
                required
                placeholder="••••••••••••"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white/75 dark:bg-zinc-800/75 border border-zinc-200/70 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              />
            </label>

            {state?.error && (
              <p className="text-xs font-medium text-rose-600 dark:text-rose-400 bg-rose-500/10 px-3 py-2 rounded-xl">
                {state.error}
              </p>
            )}

            <button
              type="submit"
              disabled={isPending}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
            >
              <Lock className="w-4 h-4 stroke-[1.75]" />
              <span>{isPending ? "Signing in..." : "Sign In to CMS"}</span>
            </button>
          </form>
        </GlassCard>
      </div>
    </div>
  );
}
