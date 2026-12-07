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
      color: "text-[#F97316] bg-[#F97316]/10 border-[#F97316]/25",
    },
    {
      title: "Average Uptime",
      value: formatUptime(avgUptime),
      description: "24-hour historical uptime",
      icon: CheckCircle2,
      color: "text-[#22C55E] bg-[#22C55E]/10 border-[#22C55E]/25",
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
          ? "text-[#EF4444] bg-[#EF4444]/10 border-[#EF4444]/25"
          : "text-[#22C55E] bg-[#22C55E]/10 border-[#22C55E]/25",
    },
    {
      title: "Avg Response Time",
      value: formatLatency(avgLatencyMs),
      description: "Mean check latency",
      icon: Clock,
      color: "text-[#F59E0B] bg-[#F59E0B]/10 border-[#F59E0B]/25",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.title}
            className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 transition-colors duration-200 hover:border-[#F97316]/30"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </span>
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-lg border ${stat.color}`}
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-2xl font-semibold tracking-tight text-foreground font-mono">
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
