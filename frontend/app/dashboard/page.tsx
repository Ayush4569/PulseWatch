"use client";

import { useMemo, useState } from "react";
import { Navbar } from "@/components/layout/navbar";
import { OverviewStats } from "@/components/dashboard/overview-stats";
import { CreateMonitorModal } from "@/components/dashboard/create-monitor-modal";
import { LiveActivity } from "@/components/dashboard/live-activity";
import type { CreateMonitor, Monitor } from "@/lib/types";
import { Plus, Radio, RefreshCw } from "lucide-react";
import { useMonitors } from "@/hooks/useListMonitors";
import { MonitorList } from "@/components/dashboard/monitor-list";
import { useSocket } from "@/socket/socket-provider";
import { queryClient } from "@/lib/query-client";
import { DashboardPageSkeleton } from "@/components/dashboard/dashboard-skeletons";
import { useAuthContext } from "@/context/auth-context";
import { GuestBanner } from "@/components/dashboard/guest-banner";
import { GuestLimitModal } from "@/components/dashboard/guest-limit-modal";
import { AiDashboardSummary } from "@/components/dashboard/ai-summary";

export default function DashboardPage() {
  const { user } = useAuthContext();
  const { liveChecks } = useSocket();

  const {
    data: monitors = [],
    isPending,
    isFetching,
    error,
    refetch,
  } = useMonitors();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isGuestLimitModalOpen, setIsGuestLimitModalOpen] = useState(false);

  const handleOpenCreateModal = () => {
    if (user?.isGuest && monitors.length >= 1) {
      setIsGuestLimitModalOpen(true);
    } else {
      setIsCreateModalOpen(true);
    }
  };

  const aggregatedStats = useMemo(() => {
    const uptimeValues = monitors
      .map((monitor) => monitor.uptime)
      .filter(
        (uptime): uptime is number =>
          uptime != null && Number.isFinite(uptime)
      );

    const latencyValues = monitors
      .map((monitor) => monitor.lastLatencyMs)
      .filter(
        (latency): latency is number =>
          latency != null && Number.isFinite(latency)
      );

    return {
      total: monitors.length,
      avgUptime:
        uptimeValues.length > 0
          ? uptimeValues.reduce((sum, value) => sum + value, 0) /
            uptimeValues.length
          : null,
      avgLatencyMs:
        latencyValues.length > 0
          ? latencyValues.reduce((sum, value) => sum + value, 0) /
            latencyValues.length
          : null,
      activeIncidentsCount: monitors.filter(
        (monitor) => monitor.hasActiveIncident
      ).length,
    };
  }, [monitors]);

  // Build a lookup map of active monitors and filter out checks of deleted monitors
  const activeMonitorMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const monitor of monitors) {
      map.set(monitor.id, monitor.url);
    }
    return map;
  }, [monitors]);

  const activeLiveChecks = useMemo(() => {
    return liveChecks.filter((check) => activeMonitorMap.has(check.monitorId));
  }, [liveChecks, activeMonitorMap]);

  const handleMonitorCreated = (created: CreateMonitor) => {
    const monitor: Monitor = {
      ...created,
      isActive: true,
      lastStatus: "WAITING",
      lastLatencyMs: null,
      lastCheckedAt: null,
      lastErrorMessage: null,
      hasActiveIncident: false,
      uptime: null,
    };

    queryClient.setQueryData<Monitor[]>(
      ["monitors"],
      (previous = []) => [
        monitor,
        ...previous.filter((item) => item.id !== monitor.id),
      ]
    );

    // Refresh AI summary when a new monitor is added
    queryClient.invalidateQueries({ queryKey: ["ai-dashboard-summary"] });

    setIsCreateModalOpen(false);
  };

  if (isPending) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navbar onOpenCreateModal={handleOpenCreateModal} />
        <DashboardPageSkeleton />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-saas text-foreground transition-colors duration-200">
      <Navbar onOpenCreateModal={handleOpenCreateModal} />

      <main className="mx-auto max-w-7xl space-y-6 sm:space-y-8 px-4 py-6 sm:py-8 sm:px-6 lg:px-8 animate-in fade-in duration-200">
        {/* Guest Banner (Rendered when guest session is active) */}
        <GuestBanner monitorCount={monitors.length} />

        {/* Header */}
        <div className="flex flex-col gap-4 border-b border-slate-200/70 dark:border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white dark:bg-emerald-500/10 border border-slate-200/80 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-400 shadow-xs">
                <Radio className="h-5 w-5" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
                Monitoring Overview
              </h1>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold shadow-2xs ${
                  aggregatedStats.activeIncidentsCount > 0
                    ? "border-red-200 bg-red-50/90 text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400"
                    : "border-emerald-200 bg-white/90 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    aggregatedStats.activeIncidentsCount > 0
                      ? "bg-red-500 animate-ping"
                      : "bg-emerald-500"
                  }`}
                />
                {aggregatedStats.activeIncidentsCount > 0
                  ? `${aggregatedStats.activeIncidentsCount} Active Incident${
                      aggregatedStats.activeIncidentsCount === 1 ? "" : "s"
                    }`
                  : "All Systems Operational"}
              </span>
            </div>
            <p className="text-sm text-slate-600 dark:text-muted-foreground">
              Live uptime, latency, and incident metrics across your web infrastructure.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                void refetch();
                queryClient.invalidateQueries({ queryKey: ["ai-dashboard-summary"] });
              }}
              disabled={isFetching}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-border bg-white dark:bg-card px-4 py-2 text-sm font-medium text-slate-700 dark:text-foreground transition hover:bg-slate-50 hover:border-slate-300 dark:hover:bg-accent disabled:opacity-50 shadow-2xs active:scale-95"
              title="Refresh all metrics and AI summary"
            >
              <RefreshCw
                className={`h-4 w-4 text-slate-500 dark:text-muted-foreground ${
                  isFetching ? "animate-spin" : ""
                }`}
              />
              <span>{isFetching ? "Refreshing..." : "Refresh"}</span>
            </button>

            <button
              type="button"
              onClick={handleOpenCreateModal}
              className="flex items-center gap-1.5 rounded-lg bg-emerald-600 dark:bg-emerald-500 px-4 py-2 text-sm font-semibold text-white dark:text-neutral-950 transition hover:bg-emerald-500 dark:hover:bg-emerald-400 shadow-xs active:scale-95"
            >
              <Plus className="h-4 w-4" />
              <span>New Monitor</span>
            </button>
          </div>
        </div>

        {/* Overview KPI Row */}
        <OverviewStats
          totalMonitors={aggregatedStats.total}
          avgUptime={aggregatedStats.avgUptime}
          activeIncidentsCount={aggregatedStats.activeIncidentsCount}
          avgLatencyMs={aggregatedStats.avgLatencyMs}
        />

        {/* Bento Intelligence & Live Telemetry Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 flex flex-col">
            <AiDashboardSummary />
          </div>

          <div className="lg:col-span-5 min-h-[280px] lg:relative flex flex-col">
            <div className="lg:absolute lg:inset-0 flex flex-col">
              <LiveActivity
                checks={activeLiveChecks}
                getMonitorUrl={(id) => activeMonitorMap.get(id) || ""}
              />
            </div>
          </div>
        </div>

        {/* Monitored Endpoints Grid */}
        <section className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-foreground">
                Monitored Endpoints
              </h2>
              <span className="rounded-full border border-slate-200/80 dark:border-border bg-white/90 dark:bg-muted px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:text-muted-foreground shadow-2xs">
                {monitors.length} total
              </span>
            </div>
          </div>

          <MonitorList
            monitors={monitors}
            isPending={isPending}
            error={error}
            onRetry={() => void refetch()}
            onCreateMonitor={handleOpenCreateModal}
            columns="dashboard"
          />
        </section>
      </main>

      <CreateMonitorModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onMonitorCreated={handleMonitorCreated}
        onGuestLimitReached={() => setIsGuestLimitModalOpen(true)}
      />

      <GuestLimitModal
        isOpen={isGuestLimitModalOpen}
        onClose={() => setIsGuestLimitModalOpen(false)}
      />
    </div>
  );
}
