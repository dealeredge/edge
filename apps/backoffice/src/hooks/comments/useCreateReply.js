import { useCreate } from "@refinedev/core";
export const useCreateReply = ({ claimId, parentId, onSuccess, onError, }) => {
    const { mutate, isLoading } = useCreate({
        resource: `claims/${claimId}/comments`,
        successNotification: {
            message: "Reply posted successfully",
            type: "success",
        },
        errorNotification: {
            message: "Failed to post reply",
            type: "error",
        },
    });
    const createReply = (content) => {
        mutate({
            values: {
                content,
                parentId,
            },
        }, {
            onSuccess: (data) => {
                if (onSuccess) {
                    onSuccess(data.data);
                }
            },
            onError: (error) => {
                console.error("Error creating reply:", error);
                if (onError) {
                    onError(error);
                }
            },
        });
    };
    return {
        createReply,
        isLoading,
    };
};
