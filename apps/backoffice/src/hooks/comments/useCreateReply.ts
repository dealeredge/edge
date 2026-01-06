import { useCreate } from "@refinedev/core";

import { Comment, CreateCommentRequest } from "@/types";

interface UseCreateReplyParams {
  claimId: string;
  parentId: string;
  onSuccess?: (data: Comment) => void;
  onError?: (error: Error) => void;
}

export const useCreateReply = ({
  claimId,
  parentId,
  onSuccess,
  onError,
}: UseCreateReplyParams) => {
  const { mutate, isLoading } = useCreate<Comment, Error, CreateCommentRequest>(
    {
      resource: `claims/${claimId}/comments`,
      successNotification: {
        message: "Reply posted successfully",
        type: "success",
      },
      errorNotification: {
        message: "Failed to post reply",
        type: "error",
      },
    }
  );

  const createReply = (content: string) => {
    mutate(
      {
        values: {
          content,
          parentId,
        },
      },
      {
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
      }
    );
  };

  return {
    createReply,
    isLoading,
  };
};
