import {
  useCustomMutation,
  useInvalidate,
  useNotification,
} from "@refinedev/core";

import { Notification } from "@/types";
import { useQueryClient } from "@tanstack/react-query";

export const useMarkAsRead = () => {
  const invalidate = useInvalidate();
  const queryClient = useQueryClient();
  const { open: openNotification } = useNotification();

  const { mutate, isLoading } = useCustomMutation<Notification>({
    mutationOptions: {
      onMutate: async ({ url }: { url: string }) => {
        // Extract notification ID from URL
        const notificationId = url.split("/")[2];

        // Cancel any outgoing refetches
        await queryClient.cancelQueries({ queryKey: ["notifications"] });

        // Get previous data for potential rollback
        const previousData = queryClient.getQueriesData({
          queryKey: ["notifications"],
        });

        // Optimistically update notification to mark as read
        queryClient.setQueriesData(
          { queryKey: ["notifications"] },
          (oldData: any) => {
            if (!oldData?.data?.data) return oldData;

            return {
              ...oldData,
              data: {
                ...oldData.data,
                data: oldData.data.data.map((notification: any) =>
                  notification.id === notificationId
                    ? { ...notification, isRead: true }
                    : notification
                ),
              },
            };
          }
        );

        // Update badge count optimistically (decrease by 1)
        const badgeQueryKey = ["custom", "get", "/notifications/badge"];
        queryClient.setQueryData(badgeQueryKey, (oldData: any) => ({
          data: Math.max(0, (oldData?.data || 0) - 1),
        }));

        // Force immediate refetch of badge to ensure UI updates
        queryClient.invalidateQueries({ queryKey: badgeQueryKey });

        return { previousData };
      },
      onError: (error: any, variables, context) => {
        // Rollback on error
        if (context?.previousData) {
          context.previousData.forEach(([queryKey, data]) => {
            queryClient.setQueryData(queryKey, data);
          });
        }

        openNotification?.({
          type: "error",
          message: "Failed to mark notification as read",
          description: error?.message || "Please try again later.",
        });
      },
      onSuccess: () => {
        // Invalidate to sync with server state
        invalidate({
          resource: "notifications",
          invalidates: ["list"],
        });

        // Also invalidate badge count
        queryClient.invalidateQueries({
          queryKey: ["custom", "get", "/notifications/badge"],
        });
      },
    },
  });

  const markAsRead = (notificationId: string) => {
    mutate({
      url: `/notifications/${notificationId}/read`,
      method: "post",
      values: {},
    });
  };

  return {
    markAsRead,
    isLoading,
  };
};
