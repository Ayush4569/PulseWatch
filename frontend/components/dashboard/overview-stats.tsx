"use client";

import { Activity, ShieldAlert, CheckCircle2, Clock } from "lucide-react";
import { formatLatency, formatUptime } from "../../lib/formatters";
import React from "react";

interface OverviewStatsProps {
  totalMonitors: number;
  avgUptime: number | null;
  activeIncidentsCount: number;
  avgLatencyMs: number | null;
}

export function OverviewStats({
  totalMonitors,
  avgUptime,
  activeIncidentsCount,
  avgLatencyMs,
}: OverviewStatsProps) {
  const stats = [
    {
      title: "Total Monitors",
      value: totalMonitors.toString(),
      description: "Active endpoints tracked",
      icon: Activity,
      color: "text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/20",
      accentBar: "from-blue-500/70 to-sky-400/70",
    },
    {
      title: "Average Uptime",
      value: formatUptime(avgUptime),
      description: "24-hour historical uptime",
      icon: CheckCircle2,
      color: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
      accentBar: "from-emerald-500/70 to-teal-400/70",
    },
    {
      title: "Active Incidents",
      value: activeIncidentsCount.toString(),
      description:
        activeIncidentsCount > 0
          ? "Requires immediate attention"
          : "All systems operational",
      icon: ShieldAlert,
      color:
        activeIncidentsCount > 0
          ? "text-red-600 dark:text-red-400 bg-red-500/10 border-red-500/20"
          : "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
      accentBar:
        activeIncidentsCount > 0
          ? "from-red-500/80 to-rose-400/80"
          : "from-emerald-500/70 to-teal-400/70",
    },
    {
      title: "Avg Response Time",
      value: formatLatency(avgLatencyMs),
      description: "Mean check latency",
      icon: Clock,
      color: "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20",
      accentBar: "from-amber-500/70 to-orange-400/70",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.title}
            className="group relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-border/90 bg-white/90 dark:bg-card backdrop-blur-md p-5 shadow-[0_8px_24px_-10px_rgba(15,23,42,0.08)] dark:shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-10px_rgba(15,23,42,0.12)] dark:hover:shadow-md hover:border-slate-300/80 dark:hover:border-border"
          >
            <div className={`absolute inset-x-0 top-0 h-[3px] bg-linear-to-r ${stat.accentBar} opacity-80 dark:opacity-50`} />
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </span>
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-lg border ${stat.color} transition-transform duration-200 group-hover:scale-110`}
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-2xl font-bold tracking-tight text-foreground">
                {stat.value}
              </span>
              <p className="mt-1 text-xs text-muted-foreground">
                {stat.description}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
