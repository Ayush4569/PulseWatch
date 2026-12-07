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
    <div className="min-h-screen bg-saas-subtle text-foreground transition-colors duration-200">
      <Navbar onOpenCreateModal={handleOpenCreateModal} />

      <main className="mx-auto max-w-7xl space-y-6 sm:space-y-8 px-4 py-6 sm:py-8 sm:px-6 lg:px-8 animate-in fade-in duration-200">
        {/* Guest Banner (Rendered when guest session is active) */}
        <GuestBanner monitorCount={monitors.length} />

        {/* Header */}
        <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F97316]/12 border border-[#F97316]/25 text-[#F97316]">
                <Radio className="h-4.5 w-4.5" />
              </div>
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
                Monitoring Overview
              </h1>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                  aggregatedStats.activeIncidentsCount > 0
                    ? "border-[#EF4444]/25 bg-[#EF4444]/10 text-red-600 dark:text-[#EF4444]"
                    : "border-[#22C55E]/25 bg-[#22C55E]/10 text-emerald-700 dark:text-[#22C55E]"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    aggregatedStats.activeIncidentsCount > 0
                      ? "bg-[#EF4444] animate-ping"
                      : "bg-[#22C55E]"
                  }`}
                />
                {aggregatedStats.activeIncidentsCount > 0
                  ? `${aggregatedStats.activeIncidentsCount} Active Incident${
                      aggregatedStats.activeIncidentsCount === 1 ? "" : "s"
                    }`
                  : "All Systems Operational"}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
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
              className="flex items-center gap-1.5 rounded-xl border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition hover:bg-accent disabled:opacity-50 active:scale-95"
              title="Refresh all metrics and AI summary"
            >
              <RefreshCw
                className={`h-4 w-4 text-muted-foreground ${
                  isFetching ? "animate-spin text-[#F97316]" : ""
                }`}
              />
              <span>{isFetching ? "Refreshing..." : "Refresh"}</span>
            </button>

            <button
              type="button"
              onClick={handleOpenCreateModal}
              className="flex items-center gap-1.5 rounded-xl bg-foreground px-4 py-2 text-sm font-semibold text-background transition hover:opacity-90 active:scale-95"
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
              <h2 className="text-base font-semibold tracking-tight text-foreground">
                Monitored Endpoints
              </h2>
              <span className="rounded-full border border-border bg-card px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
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
