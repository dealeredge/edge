import { useCustomMutation, useInvalidate, useGetIdentity, } from "@refinedev/core";
export const useCreateComment = ({ claimId, onSuccess, onError, onOptimisticUpdate, }) => {
    const invalidate = useInvalidate();
    const { data: identity } = useGetIdentity();
    const { mutate, isLoading, error } = useCustomMutation();
    const createComment = (content) => {
        // Create optimistic comment to show immediately
        if (identity && onOptimisticUpdate) {
            const optimisticComment = {
                id: `temp-${Date.now()}`, // Temporary ID
                content,
                mentions: [], // Will be populated by server
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                createdBy: identity.id,
                userId: identity.id,
                claimId,
                user: {
                    id: identity.id,
                    firstName: identity.name.split(" ")[0] || "",
                    lastName: identity.name.split(" ").slice(1).join(" ") || "",
                    email: identity.email || "",
                },
                mentionedUsers: [], // Will be populated by server
            };
            onOptimisticUpdate(optimisticComment);
        }
        mutate({
            url: `/claims/${claimId}/comments`,
            method: "post",
            values: { content },
        }, {
            onSuccess: (data) => {
                // Invalidate comments list to refresh the UI with server data
                invalidate({
                    resource: "comments",
                    invalidates: ["list"],
                });
                // Invalidate notifications to update notification count
                invalidate({
                    resource: "notifications",
                    invalidates: ["list"],
                });
                onSuccess?.(data.data);
            },
            onError: (error) => {
                // On error, we should also invalidate to remove the optimistic comment
                invalidate({
                    resource: "comments",
                    invalidates: ["list"],
                });
                onError?.(error);
            },
        });
    };
    return {
        createComment,
        isLoading,
        error,
    };
};
