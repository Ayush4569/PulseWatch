import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteMonitorApi, toggleMonitorStatusApi, updateMonitorApi } from "@/lib/api/monitor";
import type { Monitor, MonitorAnalytics } from "@/lib/types";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/api/client";

export const useToggleMonitor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      monitorId,
      isActive,
    }: {
      monitorId: string;
      isActive: boolean;
    }) => {
      const response = await toggleMonitorStatusApi(monitorId, isActive);
      if (!response.success) {
        throw new Error(response.message || "Failed to update monitor status");
      }
      return { monitorId, isActive };
    },
    onMutate: async ({ monitorId, isActive }) => {
      await queryClient.cancelQueries({ queryKey: ["monitors"] });
      await queryClient.cancelQueries({ queryKey: ["monitor", monitorId, "details"] });

      const previousMonitors = queryClient.getQueryData<Monitor[]>(["monitors"]);
      const previousDetails = queryClient.getQueryData<Monitor>(["monitor", monitorId, "details"]);

      queryClient.setQueryData<Monitor[]>(["monitors"], (old = []) =>
        old.map((m) => (m.id === monitorId ? { ...m, isActive } : m))
      );

      if (previousDetails) {
        queryClient.setQueryData<Monitor>(["monitor", monitorId, "details"], {
          ...previousDetails,
          isActive,
        });
      }

      return { previousMonitors, previousDetails };
    },
    onError: (err, variables, context) => {
      if (context?.previousMonitors) {
        queryClient.setQueryData(["monitors"], context.previousMonitors);
      }
      if (context?.previousDetails) {
        queryClient.setQueryData(
          ["monitor", variables.monitorId, "details"],
          context.previousDetails
        );
      }
      toast.error("Failed to change monitor status", {
        description: getApiErrorMessage(err),
      });
    },
    onSuccess: ({ monitorId, isActive }) => {
      toast.success(isActive ? "Monitor resumed" : "Monitor paused");
      void queryClient.invalidateQueries({ queryKey: ["monitors"] });
      void queryClient.invalidateQueries({
        queryKey: ["monitor", monitorId, "details"],
      });
    },
  });
};

export const useDeleteMonitor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (monitorId: string) => {
      const response = await deleteMonitorApi(monitorId);
      if (!response.success) {
        throw new Error(response.message || "Failed to delete monitor");
      }
      return monitorId;
    },
    onMutate: async (monitorId) => {
      await queryClient.cancelQueries({ queryKey: ["monitors"] });
      await queryClient.cancelQueries({ queryKey: ["monitor", monitorId, "details"] });

      const previousMonitors = queryClient.getQueryData<Monitor[]>(["monitors"]);

      queryClient.setQueryData<Monitor[]>(["monitors"], (old = []) =>
        old.filter((m) => m.id !== monitorId)
      );

      // Immediately notify SocketProvider to purge live checks for this monitor
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("monitor:deleted", { detail: { monitorId } })
        );
      }

      return { previousMonitors };
    },
    onError: (err, _variables, context) => {
      if (context?.previousMonitors) {
        queryClient.setQueryData(["monitors"], context.previousMonitors);
      }
      toast.error("Failed to delete monitor", {
        description: getApiErrorMessage(err),
      });
    },
    onSuccess: (monitorId) => {
      toast.success("Monitor deleted successfully");
      void queryClient.invalidateQueries({ queryKey: ["monitors"] });
      void queryClient.invalidateQueries({ queryKey: ["incidents"] });
      queryClient.removeQueries({ queryKey: ["monitor", monitorId] });
    },
  });
};

export const useUpdateMonitor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      monitorId,
      url,
      interval,
    }: {
      monitorId: string;
      url?: string;
      interval?: number;
    }) => {
      const response = await updateMonitorApi(monitorId, { url, interval });
      if (!response.success || !response.data) {
        throw new Error(response.message || "Failed to update monitor");
      }
      return response.data;
    },
    onMutate: async ({ monitorId, url, interval }) => {
      await queryClient.cancelQueries({ queryKey: ["monitors"] });
      await queryClient.cancelQueries({ queryKey: ["monitor", monitorId, "details"] });
      await queryClient.cancelQueries({ queryKey: ["monitor", monitorId, "analytics"] });

      const previousMonitors = queryClient.getQueryData<Monitor[]>(["monitors"]);
      const previousDetails = queryClient.getQueryData<Monitor>(["monitor", monitorId, "details"]);
      const previousAnalytics = queryClient.getQueryData<MonitorAnalytics>([
        "monitor",
        monitorId,
        "analytics",
      ]);

      const isUrlUpdate = url !== undefined;

      queryClient.setQueryData<Monitor[]>(["monitors"], (old = []) =>
        old.map((m) =>
          m.id === monitorId
            ? {
                ...m,
                ...(isUrlUpdate
                  ? {
                      url,
                      lastStatus: "WAITING",
                      lastLatencyMs: null,
                      lastCheckedAt: null,
                      lastErrorMessage: null,
                      hasActiveIncident: false,
                      uptime: null,
                    }
                  : {}),
                ...(interval !== undefined ? { interval } : {}),
              }
            : m
        )
      );

      if (previousDetails) {
        queryClient.setQueryData<Monitor>(["monitor", monitorId, "details"], {
          ...previousDetails,
          ...(url !== undefined ? { url } : {}),
          ...(interval !== undefined ? { interval } : {}),
        });
      }

      if (previousAnalytics) {
        queryClient.setQueryData<MonitorAnalytics>(
          ["monitor", monitorId, "analytics"],
          {
            ...previousAnalytics,
            ...(isUrlUpdate
              ? {
                  url,
                  totalChecks: 0,
                  successfulChecks: 0,
                  failedChecks: 0,
                  avgLatency: null,
                  minLatency: null,
                  maxLatency: null,
                  uptime: null,
                }
              : {}),
            ...(interval !== undefined ? { interval } : {}),
          }
        );
      }

      if (isUrlUpdate && typeof window !== "undefined") {
        // Purge stale live WebSocket checks for the previous URL
        window.dispatchEvent(
          new CustomEvent("monitor:deleted", { detail: { monitorId } })
        );
      }

      return { previousMonitors, previousDetails, previousAnalytics };
    },
    onError: (err, variables, context) => {
      if (context?.previousMonitors) {
        queryClient.setQueryData(["monitors"], context.previousMonitors);
      }
      if (context?.previousDetails) {
        queryClient.setQueryData(
          ["monitor", variables.monitorId, "details"],
          context.previousDetails
        );
      }
      if (context?.previousAnalytics) {
        queryClient.setQueryData(
          ["monitor", variables.monitorId, "analytics"],
          context.previousAnalytics
        );
      }
      toast.error("Failed to update monitor", {
        description: getApiErrorMessage(err),
      });
    },
    onSuccess: (updatedMonitor, variables) => {
      toast.success("Monitor updated successfully", {
        description: `Tracking ${updatedMonitor.url} every ${updatedMonitor.interval}s`,
      });
      void queryClient.invalidateQueries({ queryKey: ["monitors"] });
      void queryClient.invalidateQueries({
        queryKey: ["monitor", updatedMonitor.id, "details"],
      });
      void queryClient.invalidateQueries({
        queryKey: ["monitor", updatedMonitor.id, "analytics"],
      });
      if (variables.url !== undefined) {
        void queryClient.invalidateQueries({
          queryKey: ["monitor", updatedMonitor.id, "checks"],
        });
        void queryClient.invalidateQueries({
          queryKey: ["monitor", updatedMonitor.id, "chart"],
        });
        void queryClient.invalidateQueries({
          queryKey: ["incidents"],
        });
      }
      void queryClient.invalidateQueries({
        queryKey: ["ai-dashboard-summary"],
      });
    },
  });
};
