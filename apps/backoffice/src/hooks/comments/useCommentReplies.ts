import { useCustom } from "@refinedev/core";

import { CommentPaginatedResponse, CommentFilters } from "@/types";

interface UseCommentRepliesParams extends CommentFilters {
  parentId: string;
  enabled?: boolean;
}

export const useCommentReplies = ({
  parentId,
  page = 1,
  limit = 10,
  sortBy = "createdAt",
  sortOrder = "asc",
  enabled = true,
}: UseCommentRepliesParams) => {
  // Build query parameters
  const queryParams = new URLSearchParams();
  queryParams.append("page", page.toString());
  queryParams.append("limit", limit.toString());
  queryParams.append("sortBy", sortBy);
  queryParams.append("sortOrder", sortOrder);

  const { data, isLoading, error, refetch } =
    useCustom<CommentPaginatedResponse>({
      url: `/comments/${parentId}/replies?${queryParams.toString()}`,
      method: "get",
      queryOptions: {
        enabled: enabled && !!parentId,
        // Cache replies for 2 minutes
        staleTime: 2 * 60 * 1000,
        // Add retry logic for failed requests
        retry: 2,
        onError: (error) => {
          console.error("Error fetching comment replies:", error);
        },
      },
    });

  return {
    replies: data?.data?.data || [],
    total: data?.data?.total || 0,
    page: data?.data?.page || page,
    limit: data?.data?.limit || limit,
    isLoading,
    error,
    refetch,
  };
};
