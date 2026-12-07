"use client";

import Link from "next/link";
import { Sparkles, ArrowRight, ShieldAlert } from "lucide-react";
import { useAuthContext } from "@/context/auth-context";

interface GuestBannerProps {
  monitorCount: number;
}

export function GuestBanner({ monitorCount }: GuestBannerProps) {
  const { user } = useAuthContext();

  if (!user?.isGuest) return null;

  return (
    <aside
      aria-label="Guest session notification"
      className="relative overflow-hidden rounded-2xl border border-[#F97316]/25 bg-[#F97316]/8 p-4 transition-all animate-in fade-in slide-in-from-top-2 duration-300"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F97316]/15 text-[#F97316] border border-[#F97316]/25">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-wide uppercase text-[#F97316] dark:text-[#FFE8C8]">
                Guest Mode
              </span>
              <span className="inline-flex items-center rounded-full bg-[#F97316]/15 px-2.5 py-0.5 text-xs font-medium text-[#F97316] dark:text-[#FFE8C8] border border-[#F97316]/25">
                {monitorCount}/1 Monitor Used
              </span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              You are using a temporary guest session. Your live checks and latency data will be lost when your browser clears cookies. Create a free account to keep your monitors permanently.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 sm:self-center w-full sm:w-auto">
          <Link
            href="/register"
            className="group inline-flex items-center justify-center gap-1.5 rounded-xl bg-foreground px-4 py-2 text-sm font-semibold text-background transition hover:opacity-90 active:scale-95 w-full sm:w-auto"
          >
            <span>Save Monitor & Sign Up</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </aside>
  );
}
