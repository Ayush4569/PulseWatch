"use client";

import React, { useEffect, useState } from "react";
import { X, Globe, Clock, AlertCircle, ChevronDown, Loader2 } from "lucide-react";
import { useUpdateMonitor } from "@/hooks/useMonitorActions";

interface EditMonitorModalProps {
  isOpen: boolean;
  onClose: () => void;
  monitor: {
    id: string;
    url: string;
    interval: number;
  };
}

export function EditMonitorModal({
  isOpen,
  onClose,
  monitor,
}: EditMonitorModalProps) {
  const [url, setUrl] = useState<string>(monitor.url);
  const [interval, setInterval] = useState<number>(monitor.interval);
  const [error, setError] = useState<string | null>(null);

  const updateMutation = useUpdateMonitor();

  useEffect(() => {
    if (isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setUrl(monitor.url);
      setInterval(monitor.interval);
      setError(null);
    }
  }, [isOpen, monitor.url, monitor.interval]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    let trimmedUrl = url.trim();
    if (!trimmedUrl) {
      setError("URL or domain is required.");
      return;
    }

    if (!/^https?:\/\//i.test(trimmedUrl)) {
      trimmedUrl = `https://${trimmedUrl}`;
    }

    try {
      new URL(trimmedUrl);
    } catch {
      setError("Please enter a valid domain or URL (e.g. api.yourdomain.com)");
      return;
    }

    const urlChanged = trimmedUrl !== monitor.url;
    const intervalChanged = interval !== monitor.interval;

    if (!urlChanged && !intervalChanged) {
      onClose();
      return;
    }

    updateMutation.mutate(
      {
        monitorId: monitor.id,
        ...(urlChanged ? { url: trimmedUrl } : {}),
        ...(intervalChanged ? { interval } : {}),
      },
      {
        onSuccess: () => {
          onClose();
        },
        onError: (err) => {
          setError(err instanceof Error ? err.message : "Failed to update monitor");
        },
      }
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Edit Monitor
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              Update the target endpoint URL or check frequency.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition active:scale-95"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div className="flex items-center gap-2 rounded-xl bg-[#EF4444]/10 border border-[#EF4444]/25 p-3 text-sm text-[#EF4444]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-foreground mb-1.5">
              Target URL or Domain <span className="text-[#EF4444]">*</span>
            </label>
            <div className="relative">
              <Globe className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                inputMode="url"
                required
                placeholder="e.g. https://api.yourdomain.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                disabled={updateMutation.isPending}
                className="w-full rounded-xl border border-border bg-background py-2.5 pl-9 pr-3 text-sm text-foreground placeholder-muted-foreground focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 transition disabled:opacity-60"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-foreground mb-1.5">
              Check Interval
            </label>
            <div className="relative">
              <Clock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <select
                value={interval}
                onChange={(e) => setInterval(Number(e.target.value))}
                disabled={updateMutation.isPending}
                className="w-full appearance-none rounded-xl border border-border bg-background py-2.5 pl-9 pr-9 text-sm text-foreground focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 transition cursor-pointer disabled:opacity-60"
              >
                <option value={30}>Every 30 seconds</option>
                <option value={60}>Every 1 minute</option>
                <option value={300}>Every 5 minutes</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              disabled={updateMutation.isPending}
              className="rounded-xl border border-border bg-muted px-4 py-2 text-sm font-medium text-foreground hover:bg-accent transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateMutation.isPending}
              className="inline-flex items-center gap-2 rounded-xl bg-foreground px-4 py-2 text-sm font-semibold text-background transition hover:opacity-90 disabled:opacity-50 active:scale-95"
            >
              {updateMutation.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              <span>{updateMutation.isPending ? "Saving..." : "Save Changes"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

