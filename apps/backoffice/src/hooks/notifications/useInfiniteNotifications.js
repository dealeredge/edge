import { useInvalidate, useApiUrl } from "@refinedev/core";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
// Use the same fetcher approach as the data provider
const fetcher = async (url, options) => {
    const TOKEN_KEY = "dealeredge-session-token";
    const response = await fetch(url, {
        ...options,
        credentials: "include",
        headers: {
            ...options?.headers,
            Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY)}`,
            "Content-Type": "application/json",
        },
    });
    const data = await response.json().catch(() => ({}));
    if (response.status < 200 || response.status > 299) {
        throw {
            message: data.message || "An error occurred",
            statusCode: response.status,
        };
    }
    return data;
};
export const useInfiniteNotifications = ({ limit = 20, filters = {}, enabled = true, } = {}) => {
    const queryClient = useQueryClient();
    const invalidate = useInvalidate();
    const apiUrl = useApiUrl();
    // Create unique query keys for "all" vs "unread" to prevent cache conflicts
    const filterType = filters.isRead === false ? "unread" : "all";
    const queryKey = [
        "notifications",
        "infinite",
        filterType,
        limit,
        JSON.stringify(filters),
    ];
    const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage, error, refetch, } = useInfiniteQuery({
        queryKey,
        queryFn: async ({ pageParam = 0 }) => {
            // Build query parameters
            const queryParams = new URLSearchParams({
                page: pageParam.toString(),
                limit: limit.toString(),
            });
            // Add filters explicitly to handle boolean values properly
            Object.entries(filters).forEach(([key, value]) => {
                if (value !== undefined) {
                    queryParams.append(key, String(value));
                }
            });
            const url = `${apiUrl}/notifications?${queryParams.toString()}`;
            const result = await fetcher(url);
            return result;
        },
        getNextPageParam: (lastPage) => {
            const nextPage = lastPage.page + 1;
            // Calculate totalPages since API might not return it
            const calculatedTotalPages = Math.ceil(lastPage.total / limit);
            const totalPages = lastPage.totalPages || calculatedTotalPages;
            const hasMore = nextPage < totalPages;
            return hasMore ? nextPage : undefined;
        },
        enabled,
        // Only refetch when window gains focus, not on intervals
        // The badge endpoint handles real-time notifications count
        refetchOnWindowFocus: true,
        staleTime: 5 * 60 * 1000, // Consider data fresh for 5 minutes
    });
    // Flatten all pages into a single array of notifications
    const notifications = data?.pages.flatMap((page) => page.data) || [];
    // Get total count from the first page (it should be consistent across pages)
    const total = data?.pages[0]?.total || 0;
    const apiTotalPages = data?.pages[0]?.totalPages;
    const calculatedTotalPages = total > 0 ? Math.ceil(total / limit) : 0;
    const totalPages = apiTotalPages || calculatedTotalPages;
    const invalidateNotifications = () => {
        // Invalidate both infinite and regular notification queries
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
        invalidate({
            resource: "notifications",
            invalidates: ["list"],
        });
    };
    const loadMore = () => {
        if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
        }
    };
    return {
        notifications,
        total,
        totalPages,
        isLoading: isLoading && !isFetchingNextPage, // Initial loading
        isLoadingMore: isFetchingNextPage, // Loading more pages
        hasNextPage,
        loadMore,
        error,
        refetch,
        invalidateNotifications,
    };
};
