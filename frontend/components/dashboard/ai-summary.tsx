"use client";

import { useAiSummary } from "@/hooks/useAiSummary";
import {
  Sparkles,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  Info,
  Lightbulb,
  Radio,
  Cpu,
} from "lucide-react";

export function AiDashboardSummary() {
  const { data, isPending, isFetching, error, refetch } = useAiSummary();

  if (isPending) {
    return (
      <div className="rounded-2xl border border-border bg-card p-6 shadow-xs animate-pulse">
        <div className="flex items-center justify-between border-b border-border/60 pb-4">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-muted" />
            <div className="space-y-1.5">
              <div className="h-4 w-36 rounded-md bg-muted" />
              <div className="h-3 w-24 rounded-md bg-muted/60" />
            </div>
          </div>
          <div className="h-6 w-24 rounded-full bg-muted" />
        </div>
        <div className="mt-4 space-y-2">
          <div className="h-5 w-3/4 rounded-md bg-muted" />
          <div className="h-4 w-full rounded-md bg-muted/60" />
          <div className="h-4 w-2/3 rounded-md bg-muted/60" />
        </div>
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="h-16 rounded-xl bg-muted/40" />
          <div className="h-16 rounded-xl bg-muted/40" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <section className="relative h-full flex flex-col justify-center rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F97316]/12 text-[#F97316] border border-[#F97316]/25">
              <Info className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">
                Model is currently busy. Please try refreshing.
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Unable to reach the AI telemetry engine right now.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-muted px-3.5 py-2 text-sm font-medium text-foreground hover:bg-accent transition disabled:opacity-50 shrink-0"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin text-[#F97316]" : ""}`} />
            <span>{isFetching ? "Refreshing..." : "Refresh"}</span>
          </button>
        </div>
      </section>
    );
  }

  const { status, headline, summary, keyFindings, recommendations, aiPowered } =
    data;

  const statusConfig = {
    HEALTHY: {
      label: "System Healthy",
      badgeClass:
        "border-[#22C55E]/25 bg-[#22C55E]/10 text-emerald-700 dark:text-[#22C55E]",
      dotClass: "bg-[#22C55E]",
      icon: CheckCircle2,
    },
    DEGRADED: {
      label: "Performance Degraded",
      badgeClass:
        "border-[#F59E0B]/25 bg-[#F59E0B]/10 text-amber-700 dark:text-[#F59E0B]",
      dotClass: "bg-[#F59E0B]",
      icon: AlertTriangle,
    },
    CRITICAL: {
      label: "Critical Outage",
      badgeClass:
        "border-[#EF4444]/25 bg-[#EF4444]/10 text-red-600 dark:text-[#EF4444]",
      dotClass: "bg-[#EF4444]",
      icon: AlertOctagon,
    },
    INSUFFICIENT_DATA: {
      label: "Awaiting Telemetry",
      badgeClass:
        "border-border bg-muted text-muted-foreground",
      dotClass: "bg-[#A1A1AA]",
      icon: Radio,
    },
  }[status] || {
    label: "Status Active",
    badgeClass: "border-border bg-muted text-muted-foreground",
    dotClass: "bg-muted-foreground",
    icon: Info,
  };

  const StatusIcon = statusConfig.icon;

  return (
    <section className="relative h-full flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card p-5 sm:p-6 transition-colors duration-200">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F97316]/12 text-[#F97316] border border-[#F97316]/25">
            <Sparkles className="h-4.5 w-4.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold text-foreground tracking-tight">
                AI Telemetry Intelligence
              </h2>
            </div>
            <p className="text-xs text-muted-foreground">
              Automated synthesis across active endpoints, latency, and incident reports.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {/* Status Badge */}
          <div
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${statusConfig.badgeClass}`}
          >
            <StatusIcon className="h-3.5 w-3.5 shrink-0" />
            <span>{statusConfig.label}</span>
          </div>

          {/* Refresh Analysis Button */}
          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="flex items-center gap-1.5 rounded-xl border border-border bg-muted px-3 py-1.5 text-sm font-medium text-foreground transition hover:bg-accent disabled:opacity-50 active:scale-95"
            title="Re-run AI telemetry analysis"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 text-muted-foreground ${
                isFetching ? "animate-spin text-[#F97316]" : ""
              }`}
            />
            <span className="hidden sm:inline">
              {isFetching ? "Analyzing..." : "Refresh"}
            </span>
          </button>
        </div>
      </div>

      {/* Main Analysis Body */}
      <div className="mt-4 space-y-2.5">
        <h3 className="text-lg font-medium text-foreground leading-snug tracking-tight">
          {headline}
        </h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {summary}
        </p>
      </div>

      {/* Key Findings Grid */}
      {keyFindings && keyFindings.length > 0 && (
        <div className="mt-5 space-y-2">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Key Telemetry Findings
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {keyFindings.map((finding, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 rounded-xl border border-border bg-muted p-3 text-sm text-foreground transition-colors hover:border-[#F97316]/30"
              >
                <div className="mt-1.5 flex h-2 w-2 shrink-0 rounded-full bg-[#F97316]" />
                <span className="leading-snug">{finding}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations Box */}
      {recommendations && recommendations.length > 0 && (
        <div className="mt-5 rounded-xl border border-[#F97316]/20 bg-[#F97316]/8 p-4">
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#F97316]/15 text-[#F97316]">
              <Lightbulb className="h-3.5 w-3.5" />
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#F97316] dark:text-[#FFE8C8]">
                Actionable Recommendations
              </p>
              <ul className="space-y-1 text-sm text-muted-foreground">
                {recommendations.map((rec, idx) => (
                  <li key={idx} className="leading-relaxed">
                    • {rec}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
