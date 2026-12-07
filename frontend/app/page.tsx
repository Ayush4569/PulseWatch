"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  ShieldCheck,
  Zap,
  ArrowRight,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useAuthContext } from "@/context/auth-context";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/api/client";

export default function LandingPage() {
  const { isAuthenticated, loading, loginAsGuest } = useAuthContext();
  const [guestLoading, setGuestLoading] = useState(false);
  const router = useRouter();

  const handleGuestLaunch = async () => {
    setGuestLoading(true);
    try {
      await loginAsGuest();
      toast.success("Guest session started!", {
        description: "You have 1 free monitor available to test the platform.",
      });
      router.push("/dashboard");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setGuestLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-saas text-foreground selection:bg-[#F97316] selection:text-[#080808] transition-colors duration-200 overflow-x-hidden">
      {/* Header */}
      <header className="mx-auto flex h-16 sm:h-20 max-w-7xl items-center justify-between px-4 sm:px-6 animate-fade-in-up">
        <Link
          href="/"
          className="flex items-center gap-2 sm:gap-2.5 text-lg sm:text-xl font-semibold tracking-tight text-foreground group"
        >
          <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg bg-[#F97316]/12 text-[#F97316] border border-[#F97316]/25 transition-transform group-hover:scale-105">
            <Activity className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
          <span>
            Pulse<span className="text-[#F97316]">Watch</span>
          </span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />

          {/* Desktop/Tablet actions */}
          <div className="hidden sm:flex items-center gap-2">
            {loading ? (
              <div className="h-9 w-28 rounded-xl bg-muted animate-pulse" />
            ) : isAuthenticated ? (
              <Link
                href="/dashboard"
                className="flex items-center gap-1.5 rounded-xl bg-foreground px-4 py-2 text-sm font-semibold text-background hover:opacity-90 transition active:scale-95"
              >
                <span>Go to Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleGuestLaunch}
                  disabled={guestLoading}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground bg-card/80 hover:bg-accent transition px-3.5 py-2 rounded-xl border border-border"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#F97316]" />
                  <span>{guestLoading ? "Starting..." : "Try as Guest"}</span>
                </button>
                <Link
                  href="/login"
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition px-3 py-2"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="rounded-xl bg-foreground px-4 py-2 text-sm font-semibold text-background hover:opacity-90 transition active:scale-95"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 pt-12 sm:pt-20 pb-20 sm:pb-24 text-center">
        {/* Minimal Pill Badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/85 px-4 py-1.5 text-xs sm:text-sm font-medium text-muted-foreground mb-7 sm:mb-9 animate-fade-in-up">
          <span className="h-1.5 w-1.5 rounded-full bg-[#F97316]" />
          <span>Real-time WebSocket Monitoring Platform</span>
        </div>

        {/* Clean Medium-Weight Headline */}
        <h1 className="mx-auto max-w-4xl text-4xl font-medium tracking-tight sm:text-6xl lg:text-[4.25rem] text-foreground leading-[1.12] animate-fade-in-up anim-delay-150">
          <span className="text-muted-foreground font-normal">(</span>
          Uptime + Incident
          <span className="text-muted-foreground font-normal">)</span>{" "}
          monitoring
          <span className="block mt-2 text-2xl sm:text-4xl lg:text-[2.5rem] font-normal text-foreground/90">
            built for{" "}
            <span className="text-[#F97316] dark:text-[#FFE8C8]">
              modern infrastructure
            </span>
          </span>
        </h1>

        {/* Subtitle */}
        <p className="mx-auto mt-6 max-w-2xl text-base sm:text-lg text-muted-foreground leading-relaxed animate-fade-in-up anim-delay-300">
          Monitor HTTP endpoints with precision, stream millisecond response latency via WebSockets, detect outages instantly with automated alerts, and synthesize AI-powered system health summaries.
        </p>

        {/* Clean Call-to-Actions */}
        <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 max-w-xs sm:max-w-none mx-auto animate-fade-in-up anim-delay-400">
          {loading ? (
            <div className="h-11 w-48 rounded-xl bg-muted animate-pulse mx-auto" />
          ) : isAuthenticated ? (
            <Link
              href="/dashboard"
              className="group flex items-center justify-center gap-2 rounded-xl bg-foreground px-6 py-3 text-sm sm:text-base font-semibold text-background hover:opacity-90 active:scale-95 transition"
            >
              <span>Go to Dashboard</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          ) : (
            <>
              <Link
                href="/register"
                className="group flex items-center justify-center gap-2 rounded-xl bg-foreground px-6 py-3 text-sm sm:text-base font-semibold text-background hover:opacity-90 active:scale-95 transition"
              >
                <span>Start monitoring</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <button
                type="button"
                onClick={handleGuestLaunch}
                disabled={guestLoading}
                className="flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-5 py-3 text-sm sm:text-base font-medium text-foreground hover:bg-accent transition active:scale-95"
              >
                <Sparkles className="h-4 w-4 text-[#F97316]" />
                <span>{guestLoading ? "Starting..." : "Try Live as Guest"}</span>
              </button>

              <Link
                href="/login"
                className="flex items-center justify-center rounded-xl border border-border/60 sm:border-transparent px-4 py-2.5 text-sm sm:text-base font-medium text-muted-foreground hover:text-foreground transition"
              >
                Sign In
              </Link>
            </>
          )}
        </div>

        {/* Live Mockup / Interactive Preview Element */}
        <div className="mt-14 sm:mt-16 mx-auto max-w-3xl rounded-2xl border border-border bg-card p-5 sm:p-6 animate-fade-in-up anim-delay-500 text-left">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 border-b border-border pb-4">
            <div className="flex items-center gap-3">
              <div>
                <p className="font-mono text-sm sm:text-base font-medium text-foreground break-all">
                  https://api.pulsewatch.dev/v1/health
                </p>
                <p className="mt-0.5 text-xs sm:text-sm text-muted-foreground">
                  Monitored every 30 seconds · Global HTTP Probe
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#22C55E]/10 border border-[#22C55E]/25 px-3 py-1 text-xs sm:text-sm font-medium text-emerald-700 dark:text-[#22C55E]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#22C55E]" />
                99.98% Uptime
              </span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 text-center sm:text-left">
            <div className="p-3 rounded-xl bg-muted border border-border">
              <span className="text-xs text-muted-foreground uppercase font-medium tracking-wider">Response Time</span>
              <p className="mt-1 text-sm sm:text-base font-semibold text-foreground font-mono">42ms</p>
            </div>
            <div className="p-3 rounded-xl bg-muted border border-border">
              <span className="text-xs text-muted-foreground uppercase font-medium tracking-wider">Checks Run</span>
              <p className="mt-1 text-sm sm:text-base font-semibold text-foreground font-mono">1,420</p>
            </div>
            <div className="p-3 rounded-xl bg-muted border border-border">
              <span className="text-xs text-muted-foreground uppercase font-medium tracking-wider">Active Incidents</span>
              <p className="mt-1 text-sm sm:text-base font-semibold text-[#22C55E]">0 Open</p>
            </div>
            <div className="p-3 rounded-xl bg-muted border border-border">
              <span className="text-xs text-muted-foreground uppercase font-medium tracking-wider">AI Intelligence</span>
              <p className="mt-1 text-sm sm:text-base font-semibold text-[#F97316]">Operational</p>
            </div>
          </div>
        </div>

        {/* Feature Highlights Grid */}
        <div className="mt-16 sm:mt-20 grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 text-left">
          <div className="group rounded-2xl border border-border bg-card p-6 transition-colors duration-200 hover:border-[#F97316]/35">
            <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F97316]/10 text-[#F97316] border border-[#F97316]/25">
              <Zap className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-medium tracking-tight text-foreground">Real-time WebSocket Telemetry</h3>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              Sub-millisecond latency graphs and live ping logs pushed instantly to your dashboard via authenticated WebSocket sockets.
            </p>
          </div>

          <div className="group rounded-2xl border border-border bg-card p-6 transition-colors duration-200 hover:border-[#F97316]/35">
            <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/25">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-medium tracking-tight text-foreground">Autonomous Incident Detection</h3>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              Automatic incident opening upon consecutive health check failures and automated resolution logging once services recover.
            </p>
          </div>

          <div className="group rounded-2xl border border-border bg-card p-6 transition-colors duration-200 hover:border-[#F97316]/35">
            <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F59E0B]/10 text-[#F59E0B] border border-[#F59E0B]/25">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-medium tracking-tight text-foreground">AI Telemetry Intelligence</h3>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              Integrated LLM &amp; telemetry engine analyzes latency spikes, downtime trends, and error patterns to provide actionable reliability insights.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
