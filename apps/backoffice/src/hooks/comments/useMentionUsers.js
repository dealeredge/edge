import { useCustom } from "@refinedev/core";
export const useMentionUsers = ({ firstName, lastName, email, dealershipId, page = 1, limit = 10, enabled = true, debounceDelay = 300, } = {}) => {
    // Build query parameters, filtering out undefined values
    const queryParams = new URLSearchParams();
    // Enhanced search logic for better name matching (Facebook-style)
    if (email !== undefined) {
        const searchTerm = email.trim();
        if (searchTerm === "") {
            // Empty search - return recent/all users (like Facebook when you type @)
            // Don't add any search filters to get all available users
        }
        else if (searchTerm.includes(" ")) {
            // Multi-word search - treat as full name search
            const nameParts = searchTerm.split(" ").filter((part) => part.length > 0);
            if (nameParts.length >= 1) {
                queryParams.append("firstName", nameParts[0]);
            }
            if (nameParts.length >= 2) {
                queryParams.append("lastName", nameParts.slice(1).join(" "));
            }
        }
        else {
            // Single word - search in both firstName and email for maximum coverage
            queryParams.append("firstName", searchTerm);
            queryParams.append("email", searchTerm);
        }
    }
    else {
        // Explicit firstName/lastName parameters
        if (firstName)
            queryParams.append("firstName", firstName);
        if (lastName)
            queryParams.append("lastName", lastName);
    }
    if (dealershipId)
        queryParams.append("dealershipId", dealershipId);
    queryParams.append("page", page.toString());
    queryParams.append("limit", limit.toString());
    const finalQueryString = queryParams.toString();
    const { data, isLoading, error, refetch } = useCustom({
        url: `/users/mentions?${finalQueryString}`,
        method: "get",
        queryOptions: {
            enabled: enabled,
            // Don't refetch on window focus for search/autocomplete
            refetchOnWindowFocus: false,
            // Shorter cache for empty queries (show fresh users), longer for searches
            staleTime: (email?.trim() || "").length === 0 ? 30 * 1000 : 5 * 60 * 1000,
            // Add retry logic for failed requests
            retry: 2,
            // Query key to enable proper caching
            queryKey: [`mention-users`, finalQueryString],
            // Debug logging
            onError: (error) => {
                console.error("Error fetching mention users:", error);
            },
            onSuccess: (data) => {
                console.log("Mention users fetched successfully:", data);
            },
        },
    });
    return {
        users: data?.data?.data || [],
        total: data?.data?.total || 0,
        page: data?.data?.page || page,
        limit: data?.data?.limit || limit,
        isLoading,
        error,
        refetch,
    };
};
