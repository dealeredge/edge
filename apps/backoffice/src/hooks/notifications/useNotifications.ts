import { useCustom, useInvalidate } from "@refinedev/core";

import {
  Notification,
  NotificationFilters,
  NotificationPaginatedResponse,
} from "@/types";

interface UseNotificationsParams {
  page?: number;
  limit?: number;
  filters?: NotificationFilters;
  enabled?: boolean;
}

export const useNotifications = ({
  page = 0,
  limit = 20,
  filters = {},
  enabled = true,
}: UseNotificationsParams = {}) => {
  const invalidate = useInvalidate();

  // Build query parameters
  const queryParams = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString(),
  });

  // Add filters explicitly to handle boolean values properly
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined) {
      queryParams.append(key, String(value));
    }
  });

  const { data, isLoading, error, refetch } =
    useCustom<NotificationPaginatedResponse>({
      url: `/notifications?${queryParams.toString()}`,
      method: "get",
      queryOptions: {
        enabled,
        refetchInterval: 30000, // Refetch every 30 seconds for real-time updates
        refetchOnWindowFocus: true,
        // Add query key to prevent caching issues when filters change
        queryKey: ["notifications", page, limit, JSON.stringify(filters)],
      },
    });

  const invalidateNotifications = () => {
    invalidate({
      resource: "notifications",
      invalidates: ["list"],
    });
  };

  return {
    notifications: data?.data?.data || [],
    total: data?.data?.total || 0,
    totalPages: data?.data?.totalPages || 0,
    currentPage: page,
    isLoading,
    error,
    refetch,
    invalidateNotifications,
  };
};
