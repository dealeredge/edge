import { useCustom, useInvalidate } from "@refinedev/core";

import { CommentPaginatedResponse } from "@/types";

interface UseCommentsParams {
  claimId: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  enabled?: boolean;
}

export const useComments = ({
  claimId,
  page = 1,
  limit = 10,
  sortBy = "createdAt",
  sortOrder = "desc",
  enabled = true,
}: UseCommentsParams) => {
  const invalidate = useInvalidate();

  // Build query parameters
  const queryParams = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString(),
    sortBy,
    sortOrder,
  });

  const { data, isLoading, error, refetch } =
    useCustom<CommentPaginatedResponse>({
      url: `/claims/${claimId}/comments?${queryParams.toString()}`,
      method: "get",
      queryOptions: {
        enabled: enabled && !!claimId,
        refetchOnWindowFocus: true,
      },
    });

  const invalidateComments = () => {
    invalidate({
      resource: "comments",
      invalidates: ["list"],
    });
  };

  return {
    comments: data?.data?.data || [],
    total: data?.data?.total || 0,
    page: data?.data?.page || page,
    limit: data?.data?.limit || limit,
    isLoading,
    error,
    refetch,
    invalidateComments,
  };
};
