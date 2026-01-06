import { useCustom } from "@refinedev/core";
export const useNotificationBadge = (enabled = true) => {
    const { data, isLoading, error, refetch } = useCustom({
        url: "/notifications/badge",
        method: "get",
        queryOptions: {
            enabled,
            refetchInterval: 1500, // Refetch every 1.5 seconds for fast updates
            refetchOnWindowFocus: true,
            staleTime: 0, // Always consider data stale for real-time updates
            cacheTime: 0, // Don't cache for immediate updates
            refetchOnMount: true,
            refetchIntervalInBackground: true, // Continue polling even when tab is not active
        },
    });
    return {
        unreadCount: data?.data || 0,
        isLoading,
        error,
        refetch,
    };
};
