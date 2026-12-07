"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Navbar } from "../../../components/layout/navbar";
import { formatTimeAgo } from "../../../lib/formatters";
import { useIncidents } from "@/hooks/useIncidents";
import { getApiErrorMessage } from "@/lib/api/client";
import { IncidentRowSkeleton } from "@/components/dashboard/dashboard-skeletons";
import { GuestBanner } from "@/components/dashboard/guest-banner";
import {
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  Clock,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const PAGE_SIZE = 10;

export default function IncidentsPage() {
  const [activeTab, setActiveTab] = useState<"ACTIVE" | "RESOLVED">("ACTIVE");
  const [activePage, setActivePage] = useState(1);
  const [resolvedPage, setResolvedPage] = useState(1);

  const {
    data: activeData,
    isPending: activePending,
    isFetching: activeFetching,
    error: activeError,
    refetch: refetchActive,
  } = useIncidents({ status: "OPEN", page: activePage, limit: PAGE_SIZE });

  const {
    data: resolvedData,
    isPending: resolvedPending,
    isFetching: resolvedFetching,
    error: resolvedError,
    refetch: refetchResolved,
  } = useIncidents({ status: "RESOLVED", page: resolvedPage, limit: PAGE_SIZE });

  const isCurrentActive = activeTab === "ACTIVE";
  const currentData = isCurrentActive ? activeData : resolvedData;
  const isPending = isCurrentActive ? activePending : resolvedPending;
  const isFetching = isCurrentActive ? activeFetching : resolvedFetching;
  const error = isCurrentActive ? activeError : resolvedError;
  const currentPage = isCurrentActive ? activePage : resolvedPage;
  const setCurrentPage = isCurrentActive ? setActivePage : setResolvedPage;

  const displayedIncidents = currentData?.incidents ?? [];
  const pagination = currentData?.pagination;

  const activeCount = activeData?.pagination.total ?? 0;
  const resolvedCount = resolvedData?.pagination.total ?? 0;

  const handleRefresh = async () => {
    await Promise.all([refetchActive(), refetchResolved()]);
  };

  return (
    <div className="min-h-screen bg-saas-subtle text-foreground transition-colors duration-200">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6 sm:space-y-8 animate-in fade-in duration-300">
        <GuestBanner monitorCount={1} />
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-5">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EF4444]/10 border border-[#EF4444]/25 text-[#EF4444]">
                <ShieldAlert className="h-4.5 w-4.5" />
              </span>
              <span>Incidents Log</span>
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Real-time incident detection and automated recovery tracking powered by health checks.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Refresh Button */}
            <button
              onClick={() => void handleRefresh()}
              disabled={isFetching}
              className="flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-sm font-medium text-foreground transition hover:bg-accent disabled:opacity-50"
              title="Refresh incidents"
            >
              <RefreshCw
                className={`h-4 w-4 text-muted-foreground ${
                  isFetching ? "animate-spin text-[#F97316]" : ""
                }`}
              />
              <span>{isFetching ? "Refreshing..." : "Refresh"}</span>
            </button>

            {/* Tab Switcher */}
            <div className="flex items-center gap-1 rounded-xl border border-border bg-card p-1">
              <button
                onClick={() => {
                  setActiveTab("ACTIVE");
                }}
                className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  activeTab === "ACTIVE"
                    ? "bg-[#EF4444]/12 text-[#EF4444] border border-[#EF4444]/25"
                    : "text-muted-foreground hover:text-foreground border border-transparent"
                }`}
              >
                <AlertTriangle className="h-4 w-4" />
                <span>Active ({activeCount})</span>
              </button>
              <button
                onClick={() => {
                  setActiveTab("RESOLVED");
                }}
                className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  activeTab === "RESOLVED"
                    ? "bg-[#22C55E]/12 text-emerald-700 dark:text-[#22C55E] border border-[#22C55E]/25"
                    : "text-muted-foreground hover:text-foreground border border-transparent"
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Resolved ({resolvedCount})</span>
              </button>
            </div>
          </div>
        </div>

        {/* Content Area */}
        {isPending ? (
          <div className="space-y-3">
            <IncidentRowSkeleton />
            <IncidentRowSkeleton />
            <IncidentRowSkeleton />
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/5 p-6 text-center space-y-3">
            <p className="text-sm font-medium text-red-600 dark:text-red-400">
              {getApiErrorMessage(error) || "Unable to load incidents."}
            </p>
            <button
              onClick={() => void handleRefresh()}
              className="inline-flex items-center gap-2 rounded-lg bg-red-500/10 border border-red-500/20 px-4 py-2 text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/20 transition"
            >
              <RefreshCw className="h-4 w-4" />
              Try again
            </button>
          </div>
        ) : displayedIncidents.length === 0 ? (
          <div className="rounded-xl border border-border bg-card/60 p-12 text-center space-y-3 shadow-xs">
            {isCurrentActive ? (
              <>
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#22C55E]" />
                <h3 className="text-lg font-medium text-foreground">
                  No Active Incidents
                </h3>
                <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                  All endpoints are operating normally. When a monitor experiences 3 consecutive failures, an active incident will trigger here.
                </p>
              </>
            ) : (
              <>
                <Clock className="mx-auto h-10 w-10 text-muted-foreground/60" />
                <h3 className="text-lg font-semibold text-foreground">
                  No Resolved Incidents
                </h3>
                <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                  Past incident recoveries will be archived and viewable here.
                </p>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {displayedIncidents.map((incident) => {
              const isOpen = incident.status === "OPEN";
              return (
                <div
                  key={incident.id}
                  className={`rounded-2xl border p-5 transition-colors ${
                    isOpen
                      ? "border-[#EF4444]/35 bg-[#EF4444]/5"
                      : "border-border bg-card hover:border-[#F97316]/30"
                  }`}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                            isOpen
                              ? "bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/25"
                              : "bg-[#22C55E]/10 text-emerald-700 dark:text-[#22C55E] border-[#22C55E]/25"
                          }`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${
                              isOpen
                                ? "bg-[#EF4444] animate-ping"
                                : "bg-[#22C55E]"
                            }`}
                          />
                          {isOpen ? "ACTIVE INCIDENT" : "RESOLVED"}
                        </span>

                        {incident.monitorUrl && (
                          <span className="font-mono text-sm font-medium text-foreground">
                            {incident.monitorUrl}
                          </span>
                        )}

                        <span className="text-xs text-muted-foreground">
                          (ID: <code className="font-mono text-foreground/80">{incident.monitorId.slice(0, 8)}</code>)
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-foreground mt-1">
                        {incident.failureReason}
                      </h3>

                      <p className="text-sm text-muted-foreground">
                        Started {formatTimeAgo(incident.startedAt)}
                        {incident.resolvedAt &&
                          ` · Resolved ${formatTimeAgo(incident.resolvedAt)}`}
                      </p>
                    </div>

                    <Link
                      href={`/dashboard/monitors/${incident.monitorId}`}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F97316] hover:underline transition shrink-0"
                    >
                      <span>View Monitor</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              );
            })}

            {/* Pagination Controls */}
            {pagination && pagination.totalPages > 1 && (
              <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted-foreground">
                  Showing {(currentPage - 1) * PAGE_SIZE + 1} -{" "}
                  {Math.min(currentPage * PAGE_SIZE, pagination.total)} of{" "}
                  {pagination.total} incidents
                </p>

                <div className="flex items-center gap-3">
                  <button
                    disabled={currentPage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                    className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-3.5 py-2 text-sm font-medium text-foreground transition hover:bg-accent disabled:opacity-40 disabled:cursor-not-allowed shadow-xs"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </button>

                  <span className="text-sm text-muted-foreground">
                    {currentPage} / {pagination.totalPages}
                  </span>

                  <button
                    disabled={currentPage >= pagination.totalPages}
                    onClick={() =>
                      setCurrentPage((p) =>
                        Math.min(p + 1, pagination.totalPages)
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition hover:bg-accent disabled:opacity-40 disabled:cursor-not-allowed shadow-xs"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
