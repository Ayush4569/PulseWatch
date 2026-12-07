"use client";

import { useState } from "react";
import Link from "next/link";
import { Monitor } from "../../lib/types";
import {
  formatLatency,
  formatUptime,
  formatTimeAgo,
  getDomainFromUrl,
} from "../../lib/formatters";
import {
  ExternalLink,
  ShieldAlert,
  ArrowRight,
  Clock,
  Zap,
  Pause,
  Play,
  Pencil,
  Trash2,
  Loader2,
} from "lucide-react";
import { useToggleMonitor, useDeleteMonitor } from "@/hooks/useMonitorActions";
import { EditMonitorModal } from "@/components/dashboard/edit-monitor-modal";

interface MonitorCardProps {
  monitor: Monitor;
}

export function MonitorCard({ monitor }: MonitorCardProps) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const toggleMutation = useToggleMonitor();
  const deleteMutation = useDeleteMonitor();

  const isPaused = monitor.isActive === false;
  const isDown =
    !isPaused && (monitor.lastStatus === "DOWN" || monitor.hasActiveIncident);
  const isWaiting =
    !isPaused && (!monitor.lastStatus || monitor.lastStatus === "WAITING");
  const isDegraded = !isPaused && monitor.lastStatus === "DEGRADED";

  let statusBadge = {
    label: "Operational",
    bgColor: "bg-[#22C55E]/10 text-emerald-700 dark:text-[#22C55E] border-[#22C55E]/25",
    dotColor: "bg-[#22C55E]",
  };

  if (isPaused) {
    statusBadge = {
      label: "Paused",
      bgColor: "bg-muted text-muted-foreground border-border",
      dotColor: "bg-[#A1A1AA]",
    };
  } else if (isDown) {
    statusBadge = {
      label: "Incident / Down",
      bgColor: "bg-[#EF4444]/10 text-red-600 dark:text-[#EF4444] border-[#EF4444]/25",
      dotColor: "bg-[#EF4444] animate-ping",
    };
  } else if (isDegraded) {
    statusBadge = {
      label: "Degraded",
      bgColor: "bg-[#F59E0B]/10 text-amber-700 dark:text-[#F59E0B] border-[#F59E0B]/25",
      dotColor: "bg-[#F59E0B]",
    };
  } else if (isWaiting) {
    statusBadge = {
      label: "Waiting Checks",
      bgColor: "bg-muted text-muted-foreground border-border",
      dotColor: "bg-[#A1A1AA]",
    };
  }

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleMutation.mutate({
      monitorId: monitor.id,
      isActive: isPaused,
    });
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    deleteMutation.mutate(monitor.id);
  };

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border bg-card p-5 transition-colors duration-200 ${
        isDown
          ? "border-[#EF4444]/35 bg-[#EF4444]/5"
          : isPaused
          ? "border-border opacity-75"
          : "border-border hover:border-[#F97316]/35"
      }`}
    >
      {/* Active Incident Warning Banner */}
      {isDown && (
        <div className="mb-4 flex items-center justify-between rounded-xl bg-[#EF4444]/10 border border-[#EF4444]/25 px-3 py-2 text-xs sm:text-sm text-red-600 dark:text-[#EF4444]">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-[#EF4444]" />
            <span className="font-semibold">Active Incident</span>
          </div>
          {monitor.lastErrorMessage && (
            <span className="truncate max-w-[200px] text-xs opacity-90">
              {monitor.lastErrorMessage}
            </span>
          )}
        </div>
      )}

      {/* Delete Confirmation Overlay */}
      {showDeleteConfirm && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-background/95 p-4 text-center backdrop-blur-sm animate-in fade-in duration-150">
          <p className="text-sm font-semibold text-foreground">
            Delete this monitor and all history?
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            This action cannot be undone.
          </p>
          <div className="mt-4 flex items-center gap-2">
            <button
              onClick={() => setShowDeleteConfirm(false)}
              disabled={deleteMutation.isPending}
              className="rounded-md border border-border px-3.5 py-1.5 text-sm text-foreground hover:bg-muted transition"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              className="flex items-center gap-1.5 rounded-md bg-red-600 px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-red-500 transition disabled:opacity-50"
            >
              {deleteMutation.isPending && (
                <Loader2 className="h-3 w-3 animate-spin" />
              )}
              <span>Delete</span>
            </button>
          </div>
        </div>
      )}

      {/* Card Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-foreground text-base truncate group-hover:text-[#F97316] transition-colors">
              {getDomainFromUrl(monitor.url)}
            </h3>
            <a
              href={monitor.url}
              target="_blank"
              rel="noreferrer"
              className="text-muted-foreground hover:text-foreground transition"
              title="Open link in new tab"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
          <p className="text-sm text-muted-foreground truncate mt-0.5">
            {monitor.url}
          </p>
        </div>

        {/* Status Badge & Actions */}
        <div className="flex items-center gap-2">
          <div
            className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${statusBadge.bgColor}`}
          >
            <span className={`h-2 w-2 rounded-full ${statusBadge.dotColor}`} />
            <span>{statusBadge.label}</span>
          </div>

          {/* Quick Pause / Resume Button */}
          <button
            onClick={handleToggle}
            disabled={toggleMutation.isPending}
            className="rounded-lg border border-border bg-card p-1.5 text-muted-foreground hover:text-foreground hover:bg-accent transition disabled:opacity-50 active:scale-95"
            title={isPaused ? "Resume monitor" : "Pause monitor"}
          >
            {toggleMutation.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#F97316]" />
            ) : isPaused ? (
              <Play className="h-3.5 w-3.5 text-[#22C55E]" />
            ) : (
              <Pause className="h-3.5 w-3.5" />
            )}
          </button>

          {/* Quick Edit Button */}
          <button
            onClick={() => setShowEditModal(true)}
            className="rounded-lg border border-border bg-card p-1.5 text-muted-foreground hover:border-[#F97316]/35 hover:bg-[#F97316]/10 hover:text-[#F97316] transition active:scale-95"
            title="Edit monitor"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>

          {/* Quick Delete Button */}
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="rounded-lg border border-border bg-card p-1.5 text-muted-foreground hover:border-[#EF4444]/30 hover:bg-[#EF4444]/10 hover:text-[#EF4444] transition active:scale-95"
            title="Delete monitor"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Metrics Row Container */}
      <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-muted border border-border p-2.5 text-center">
        <div className="px-1">
          <span className="block text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Uptime
          </span>
          <span className="mt-0.5 block text-sm font-semibold font-mono text-foreground">
            {formatUptime(monitor.uptime)}
          </span>
        </div>

        <div className="px-1 border-x border-border">
          <span className="block text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Latency
          </span>
          <span className="mt-0.5 block text-sm font-semibold font-mono text-foreground">
            {formatLatency(monitor.lastLatencyMs)}
          </span>
        </div>

        <div className="px-1">
          <span className="block text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Interval
          </span>
          <span className="mt-0.5 flex items-center justify-center gap-1 text-sm font-semibold font-mono text-foreground">
            <Clock className="h-3.5 w-3.5 text-muted-foreground" />
            {monitor.interval}s
          </span>
        </div>
      </div>

      {/* Card Footer */}
      <div className="mt-4 flex items-center justify-between text-sm">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Zap className="h-3.5 w-3.5 text-[#F97316]" />
          <span>
            {monitor.lastCheckedAt
              ? `Checked ${formatTimeAgo(monitor.lastCheckedAt)}`
              : "Awaiting first execution"}
          </span>
        </div>

        <Link
          href={`/dashboard/monitors/${monitor.id}`}
          className="flex items-center gap-1 font-medium text-[#F97316] hover:underline transition"
        >
          <span>Details</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <EditMonitorModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        monitor={{
          id: monitor.id,
          url: monitor.url,
          interval: monitor.interval,
        }}
      />
    </div>
  );
}
