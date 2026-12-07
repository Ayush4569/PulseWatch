"use client";

import { MonitorCheckEvent } from "../../lib/types";
import { formatLatency, formatTimeAgo } from "../../lib/formatters";
import { CheckCircle2, XCircle, Radio } from "lucide-react";

interface LiveActivityProps {
  checks: MonitorCheckEvent[];
  getMonitorUrl?: (monitorId: string) => string;
}

export function LiveActivity({ checks, getMonitorUrl }: LiveActivityProps) {
  if (checks.length === 0) {
    return (
      <div className="h-full min-h-[240px] flex flex-col items-center justify-center rounded-2xl border border-border bg-card p-6 text-center">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F97316]/10 border border-[#F97316]/25 text-[#F97316]">
          <Radio className="h-5 w-5 animate-pulse" />
        </div>
        <p className="mt-3 text-base font-medium text-foreground">Live Check Stream</p>
        <p className="mt-1 max-w-xs text-sm text-muted-foreground leading-relaxed">
          Waiting for live WebSocket health check events...
        </p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between border-b border-border pb-3.5">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#22C55E] opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#22C55E]" />
          </span>
          <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">
            Live Check Stream
          </h3>
        </div>
        <span className="rounded-full bg-muted border border-border px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
          {checks.length} events
        </span>
      </div>

      <div className="mt-3.5 flex-1 min-h-0 max-h-[360px] lg:max-h-none overflow-y-auto space-y-2 pr-1 scrollbar-thin">
        {checks.slice(0, 15).map((check) => {
          const url = getMonitorUrl
            ? getMonitorUrl(check.monitorId)
            : "";
          if (!url) return null;
          return (
            <div
              key={`${check.monitorId}-${check.checkedAt}`}
              className={`flex items-center justify-between rounded-xl border p-2.5 text-sm transition-colors animate-in fade-in duration-150 ${
                check.success
                  ? "border-border bg-muted hover:bg-accent text-foreground"
                  : "bg-[#EF4444]/10 border-[#EF4444]/25 text-red-600 dark:text-[#EF4444]"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {check.success ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#22C55E]" />
                ) : (
                  <XCircle className="h-4 w-4 shrink-0 text-[#EF4444]" />
                )}
                <span className="font-medium text-foreground truncate max-w-[170px] sm:max-w-[220px]">
                  {url}
                </span>
                <span className="text-muted-foreground">·</span>
                <span
                  className={
                    check.success
                      ? "text-emerald-700 dark:text-[#22C55E] font-mono font-medium"
                      : "text-[#EF4444] font-medium"
                  }
                >
                  {check.success
                    ? formatLatency(check.latencyMs)
                    : check.errorMessage || "Failed"}
                </span>
              </div>

              <span className="text-xs text-muted-foreground shrink-0 ml-2">
                {formatTimeAgo(check.checkedAt)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
