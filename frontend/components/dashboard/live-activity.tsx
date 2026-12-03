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
      <div className="h-full min-h-[240px] flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 dark:border-border bg-white/90 dark:bg-card backdrop-blur-md p-6 text-center shadow-[0_8px_30px_-10px_rgba(15,23,42,0.07)] dark:shadow-sm">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400">
          <Radio className="h-6 w-6 animate-pulse" />
        </div>
        <p className="mt-3 text-base font-bold text-slate-900 dark:text-foreground">Live Check Stream</p>
        <p className="mt-1 max-w-xs text-sm text-slate-500 dark:text-muted-foreground leading-relaxed">
          Waiting for live WebSocket health check events...
        </p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col rounded-2xl border border-slate-200/80 dark:border-border/90 bg-white/90 dark:bg-card p-5 shadow-[0_8px_30px_-10px_rgba(15,23,42,0.07)] dark:shadow-sm backdrop-blur-md">
      <div className="flex items-center justify-between border-b border-slate-200/70 dark:border-border pb-3.5">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
          </span>
          <h3 className="text-sm font-bold text-slate-900 dark:text-foreground uppercase tracking-wider">
            Live Check Stream
          </h3>
        </div>
        <span className="rounded-full bg-slate-100 dark:bg-muted px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:text-muted-foreground">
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
              className={`flex items-center justify-between rounded-lg p-2.5 text-sm transition-all animate-in fade-in slide-in-from-top-1 duration-150 ${
                check.success
                  ? "bg-accent/40 hover:bg-accent text-foreground"
                  : "bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-300"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {check.success ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500 dark:text-emerald-400" />
                ) : (
                  <XCircle className="h-4 w-4 shrink-0 text-red-500" />
                )}
                <span className="font-semibold text-foreground truncate max-w-[200px] sm:max-w-[260px]">
                  {url}
                </span>
                <span className="text-muted-foreground">·</span>
                <span
                  className={
                    check.success
                      ? "text-emerald-600 dark:text-emerald-400 font-mono font-medium"
                      : "text-red-500 font-medium"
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
