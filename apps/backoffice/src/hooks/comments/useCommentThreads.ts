import { useCustom } from "@refinedev/core";

import { CommentPaginatedResponse, CommentFilters } from "@/types";

interface UseCommentThreadsParams extends CommentFilters {
  claimId: string;
  enabled?: boolean;
}

export const useCommentThreads = ({
  claimId,
  page = 1,
  limit = 10,
  sortBy = "createdAt",
  sortOrder = "desc",
  enabled = true,
}: UseCommentThreadsParams) => {
  // Build query parameters
  const queryParams = new URLSearchParams();
  queryParams.append("page", page.toString());
  queryParams.append("limit", limit.toString());
  queryParams.append("sortBy", sortBy);
  queryParams.append("sortOrder", sortOrder);

  const { data, isLoading, error, refetch } =
    useCustom<CommentPaginatedResponse>({
      url: `/claims/${claimId}/comments/threads?${queryParams.toString()}`,
      method: "get",
      queryOptions: {
        enabled: enabled && !!claimId,
        // Cache threads for 1 minute
        staleTime: 1 * 60 * 1000,
        // Add retry logic for failed requests
        retry: 2,
        onError: (error) => {
          console.error("Error fetching comment threads:", error);
        },
      },
    });

  return {
    threads: data?.data?.data || [],
    total: data?.data?.total || 0,
    page: data?.data?.page || page,
    limit: data?.data?.limit || limit,
    isLoading,
    error,
    refetch,
  };
};
