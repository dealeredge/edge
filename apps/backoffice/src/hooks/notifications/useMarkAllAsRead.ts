import {
  useCustomMutation,
  useInvalidate,
  useNotification,
} from "@refinedev/core";

import { useQueryClient } from "@tanstack/react-query";

export const useMarkAllAsRead = () => {
  const invalidate = useInvalidate();
  const queryClient = useQueryClient();
  const { open: openNotification } = useNotification();

  const { mutate, isLoading, error } = useCustomMutation<{ count: number }>({
    mutationOptions: {
      onMutate: async () => {
        // Cancel any outgoing refetches (so they don't overwrite our optimistic update)
        await queryClient.cancelQueries({ queryKey: ["notifications"] });

        // Get previous data for potential rollback
        const previousNotifications = queryClient.getQueriesData({
          queryKey: ["notifications"],
        });

        // Optimistically update notifications to mark all as read
        queryClient.setQueriesData(
          { queryKey: ["notifications"] },
          (oldData: any) => {
            if (!oldData?.data?.data) return oldData;

            return {
              ...oldData,
              data: {
                ...oldData.data,
                data: oldData.data.data.map((notification: any) => ({
                  ...notification,
                  isRead: true,
                })),
              },
            };
          }
        );

        // Optimistically update notification badge count to 0
        queryClient.setQueryData(["custom", "get", "/notifications/badge"], {
          data: 0,
        });

        return { previousNotifications };
      },
      onError: (error: any, variables, context) => {
        // Rollback on error
        if (context?.previousNotifications) {
          context.previousNotifications.forEach(([queryKey, data]) => {
            queryClient.setQueryData(queryKey, data);
          });
        }

        openNotification?.({
          type: "error",
          message: "Failed to mark all notifications as read",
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

  const markAllAsRead = async () => {
    return mutate({
      url: "/notifications/mark-all-read",
      method: "post",
    });
  };

  return {
    markAllAsRead,
    isLoading,
    error,
  };
};
