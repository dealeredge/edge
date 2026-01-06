import React, { useState, useRef } from "react";

// Icons removed as they are not used
import {
  Box,
  Typography,
  Stack,
  Avatar,
  CircularProgress,
  Chip,
  Collapse,
} from "@mui/material";

import { useGetIdentity } from "@refinedev/core";

import {
  useCommentReplies,
  useCreateReply,
  useMentionUsers,
} from "@/hooks/comments";

import { isAdmin } from "@/utils/role-utils";

import { UserIdentity } from "@/types/users";

import { CommentInput } from "./CommentInput";

import { Comment, MentionUser } from "@/types";
import { differenceInSeconds, formatDistanceToNow } from "date-fns";

// ============== Utilities ==============
const formatTimestamp = (timestamp: string) => {
  const date = new Date(timestamp);
  const timeAgo = formatDistanceToNow(date, { addSuffix: true });
  // Capitalize first letter
  return timeAgo.charAt(0).toUpperCase() + timeAgo.slice(1);
};

function isLessThanOneMinuteAgo(date: string) {
  const now = new Date();
  const secondsDifference = differenceInSeconds(now, new Date(date));
  return secondsDifference < 60;
}

const renderCommentContent = (
  content: string,
  mentionedUsers: MentionUser[]
) => {
  // Define consistent mention styling
  const mentionStyle =
    "color: #00A1C0; font-weight: 600; text-decoration: none;";

  let result = content;

  // If we have mentionedUsers data, use it for proper name replacement
  if (mentionedUsers?.length) {
    mentionedUsers.forEach((user) => {
      const displayName = `${user.firstName} ${user.lastName}`;

      // Try to match by display name first (new format)
      const nameRegex = new RegExp(
        `@${displayName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=\\s|$)`,
        "gi"
      );
      result = result.replace(
        nameRegex,
        `<span style="${mentionStyle}">@${displayName}</span>`
      );

      // Fallback to email match for backward compatibility
      const emailRegex = new RegExp(
        `@${user.email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=\\s|$)`,
        "gi"
      );
      result = result.replace(
        emailRegex,
        `<span style="${mentionStyle}">@${displayName}</span>`
      );
    });
  }

  // Fallback: Style any remaining @ mentions that weren't caught above
  // This handles cases where mentionedUsers data might be missing or incomplete
  const genericMentionRegex =
    /@([a-zA-Z0-9._-]+(?:\.[a-zA-Z0-9._-]+)*|[a-zA-Z]+(?:\s+[a-zA-Z]+)*)(?=\s|$)/gi;
  result = result.replace(genericMentionRegex, (match) => {
    // Don't replace if it's already styled
    if (result.includes(`>${match}<`)) {
      return match;
    }
    return `<span style="${mentionStyle}">${match}</span>`;
  });

  return <span dangerouslySetInnerHTML={{ __html: result }} />;
};

// ============== ReplyForm Component ==============
interface ReplyFormProps {
  claimId: string;
  parentId: string;
  onSuccess: () => void;
  onCancel: () => void;
  initialMention?: string;
}

const ReplyForm: React.FC<ReplyFormProps> = ({
  claimId,
  parentId,
  onSuccess,
  onCancel,
  initialMention,
}) => {
  const [replyText, setReplyText] = useState(initialMention || "");
  const [mentionQuery, setMentionQuery] = useState("");
  const [showMentions, setShowMentions] = useState(false);
  const textFieldRef = useRef<HTMLInputElement>(null);
  const { data: identity } = useGetIdentity<UserIdentity>();

  const { createReply, isLoading: creating } = useCreateReply({
    claimId,
    parentId,
    onSuccess: () => {
      setReplyText("");
      setMentionQuery("");
      setShowMentions(false);
      onSuccess();
    },
  });

  // Extract current mention query from cursor position - Facebook-style
  const extractMentionQuery = (
    text: string,
    cursorPosition?: number
  ): { query: string; shouldShow: boolean } => {
    const position = cursorPosition ?? text.length;
    const beforeCursor = text.substring(0, position);

    // Find the last @ symbol before cursor
    const lastAtIndex = beforeCursor.lastIndexOf("@");
    if (lastAtIndex === -1) {
      return { query: "", shouldShow: false };
    }

    // Check if @ is at start or preceded by whitespace (valid mention start)
    const charBeforeAt = lastAtIndex > 0 ? beforeCursor[lastAtIndex - 1] : " ";
    if (charBeforeAt !== " " && lastAtIndex !== 0) {
      return { query: "", shouldShow: false };
    }

    // Get text after the @ symbol
    const afterAt = beforeCursor.substring(lastAtIndex + 1);

    // Check if we've moved past the end of a completed mention
    // If there's a space after the @ mention that's followed by text, and cursor is past that space
    const textAfterAt = text.substring(lastAtIndex + 1);
    const spaceAfterMentionIndex = textAfterAt.indexOf(" ");

    if (spaceAfterMentionIndex !== -1) {
      const absoluteSpaceIndex = lastAtIndex + 1 + spaceAfterMentionIndex;
      // If cursor is after the space following a mention, don't show mentions
      if (position > absoluteSpaceIndex) {
        return { query: "", shouldShow: false };
      }
      // Only include text up to the space in the query
      const queryUpToSpace = textAfterAt.substring(0, spaceAfterMentionIndex);
      return { query: queryUpToSpace, shouldShow: true };
    }

    // Allow letters, numbers, spaces for names, but limit to reasonable patterns
    // Facebook allows full names, so we should too
    if (!/^[a-zA-Z0-9\s]*$/.test(afterAt)) {
      return { query: "", shouldShow: false };
    }

    // Limit to reasonable name length (Facebook-style)
    if (afterAt.length > 50) {
      return { query: "", shouldShow: false };
    }

    // Show immediately after @ even with empty query (like Facebook)
    return { query: afterAt, shouldShow: true };
  };

  // Handle reply text changes
  const handleReplyChange = (value: string) => {
    setReplyText(value);

    if (isAdmin(identity?.role)) {
      setShowMentions(false);
      setMentionQuery("");
      return;
    }

    const cursorPosition = textFieldRef.current?.selectionStart ?? value.length;
    const { query, shouldShow } = extractMentionQuery(value, cursorPosition);

    setMentionQuery(query);
    // Show mentions immediately after @ is typed, even with empty query (like Facebook)
    setShowMentions(shouldShow);
  };

  const { users: mentionUsers, isLoading: mentionsLoading } = useMentionUsers({
    email: mentionQuery || "", // Use empty string to get all users when no query
    enabled: showMentions, // Enable immediately when @ is typed
    limit: 8, // Show more users like Facebook
  });

  // Handle mention selection
  const handleMentionSelect = (user: MentionUser) => {
    const cursorPosition =
      textFieldRef.current?.selectionStart ?? replyText.length;
    const beforeCursor = replyText.substring(0, cursorPosition);
    const afterCursor = replyText.substring(cursorPosition);

    // Find the last @ symbol before cursor
    const lastAtIndex = beforeCursor.lastIndexOf("@");
    if (lastAtIndex !== -1) {
      const beforeAt = beforeCursor.substring(0, lastAtIndex);
      const displayName = `${user.firstName} ${user.lastName}`;
      const newReply = `${beforeAt}@${displayName} ${afterCursor}`;
      setReplyText(newReply);

      // Reset mention states
      setMentionQuery("");
      setShowMentions(false);

      // Set cursor position after the mention
      setTimeout(() => {
        const newPosition = lastAtIndex + displayName.length + 2; // +2 for @ and space
        textFieldRef.current?.setSelectionRange(newPosition, newPosition);
        textFieldRef.current?.focus();
      }, 0);
    }
  };

  const handleSubmit = () => {
    if (replyText.trim()) {
      createReply(replyText.trim());
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      onCancel();
    }
  };

  // Handle escape from mentions
  const handleEscapeMentions = () => {
    setShowMentions(false);
    setMentionQuery("");
    textFieldRef.current?.focus();
  };

  return (
    <Box onKeyDown={handleKeyDown}>
      <CommentInput
        value={replyText}
        onChange={handleReplyChange}
        onSubmit={handleSubmit}
        creating={creating}
        mentionUsers={mentionUsers}
        mentionsLoading={mentionsLoading}
        showMentions={showMentions}
        mentionQuery={mentionQuery}
        onMentionSelect={handleMentionSelect}
        onEscapeMentions={handleEscapeMentions}
        textFieldRef={textFieldRef}
        placeholder="Add a reply..."
        avatarSize={40}
        minRows={1}
        showAvatar={true}
        avatarLetter={identity?.name?.[0]?.toUpperCase() || "U"}
      />
    </Box>
  );
};

// ============== ThreadedComment Component ==============
interface ThreadedCommentProps {
  comment: Comment;
  claimId: string;
  onRefresh?: () => void;
}

export const ThreadedComment: React.FC<ThreadedCommentProps> = ({
  comment,
  claimId,
  onRefresh,
}) => {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [showReplies, setShowReplies] = useState(false);
  const { data: identity } = useGetIdentity<UserIdentity>();

  const {
    replies,
    isLoading: repliesLoading,
    refetch: refetchReplies,
  } = useCommentReplies({
    parentId: comment.id,
    enabled: showReplies,
  });

  const userIsAdmin = isAdmin(identity?.role);
  const hasReplies = comment.replyCount > 0;

  const handleReplySuccess = () => {
    setShowReplyForm(false);
    setShowReplies(true); // Auto-expand replies when a new reply is added
    refetchReplies();
    onRefresh?.();
  };

  const handleShowReplyForm = () => {
    const newShowReplyForm = !showReplyForm;
    setShowReplyForm(newShowReplyForm);

    // When opening reply form, also expand replies so user can see context
    if (newShowReplyForm && hasReplies) {
      setShowReplies(true);
    }
  };

  // Check if current user is replying to their own comment
  const isReplyingToSelf = identity?.id === comment.user.id;

  const toggleReplies = () => {
    setShowReplies(!showReplies);
  };

  return (
    <Box sx={{ position: "relative" }}>
      <Stack direction="row" spacing={2} alignItems="flex-start">
        <Avatar
          sx={{
            width: 40,
            height: 40,
            fontSize: "14px",
            fontWeight: 600,
            bgcolor: "#00A1C0",
          }}
        >
          {comment.user.firstName[0]?.toUpperCase()}
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          {/* User name and time with space-between */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Box>
              <Typography
                variant="subtitle2"
                fontWeight={700}
                sx={{
                  color: "text.primary",
                  lineHeight: 1.2,
                }}
              >
                {`${comment.user.firstName} ${comment.user.lastName}`}
                {isLessThanOneMinuteAgo(comment.createdAt) && (
                  <Chip
                    label="New"
                    size="small"
                    sx={{
                      backgroundColor: "#00A1C0",
                      color: "white",
                      height: 16,
                      fontSize: "9px",
                      fontWeight: 500,
                      ml: 1,
                      "& .MuiChip-label": { px: 0.5 },
                    }}
                  />
                )}
              </Typography>

              {/* User Title/Role - Smaller, muted */}
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{
                  display: "block",
                  lineHeight: 1.2,
                  mb: 1,
                }}
              >
                {comment.user.email}
              </Typography>
            </Box>

            <Typography variant="caption" color="text.secondary">
              {formatTimestamp(comment.createdAt)}
            </Typography>
          </Box>

          {/* Comment Content */}
          <Typography
            variant="body2"
            color="text.primary"
            sx={{
              fontSize: "14px",
              lineHeight: 1.4,
              mb: 1.5,
              fontWeight: 400,
            }}
          >
            {renderCommentContent(comment.content, comment.mentionedUsers)}
          </Typography>

          {/* Actions - LinkedIn Style (left aligned, separate from time) */}
          <Stack direction="row" spacing={1} alignItems="center">
            {!userIsAdmin && (
              <Typography
                variant="caption"
                color="text.secondary"
                onClick={handleShowReplyForm}
                sx={{
                  fontSize: "12px",
                  cursor: "pointer",
                  fontWeight: 600,
                  "&:hover": { color: "#00A1C0" },
                }}
              >
                Reply
              </Typography>
            )}
            {hasReplies && (
              <Typography
                variant="caption"
                color="#00A1C0"
                onClick={toggleReplies}
                sx={{
                  fontSize: "12px",
                  cursor: "pointer",
                  fontWeight: 600,
                  "&:hover": {
                    textDecoration: "underline",
                    color: "#00A1C0",
                  },
                }}
              >
                {comment.replyCount}{" "}
                {comment.replyCount === 1 ? "reply" : "replies"}
              </Typography>
            )}
          </Stack>
        </Box>
      </Stack>

      {/* Reply Form */}
      {showReplyForm && !userIsAdmin && (
        <Box sx={{ mt: 2, pl: 7 }}>
          <ReplyForm
            claimId={claimId}
            parentId={comment.id}
            onSuccess={handleReplySuccess}
            onCancel={() => setShowReplyForm(false)}
            initialMention={
              isReplyingToSelf
                ? ""
                : `@${comment.user.firstName} ${comment.user.lastName} `
            }
          />
        </Box>
      )}

      {/* Replies - LinkedIn Style with proper indentation */}
      <Collapse in={showReplies}>
        {showReplies && (
          <Box sx={{ mt: 2 }}>
            {repliesLoading ? (
              <Box sx={{ pl: 7, display: "flex", alignItems: "center" }}>
                <CircularProgress size={16} />
                <Typography variant="caption" sx={{ ml: 1, fontSize: "12px" }}>
                  Loading replies...
                </Typography>
              </Box>
            ) : (
              replies?.map((reply) => (
                <Box
                  key={reply.id}
                  sx={{
                    pl: 7,
                    mb: 1,
                  }}
                >
                  <Stack direction="row" spacing={2} alignItems="flex-start">
                    <Avatar
                      sx={{
                        width: 40,
                        height: 40,
                        fontSize: "14px",
                        fontWeight: 600,
                        bgcolor: "#00A1C0",
                      }}
                    >
                      {reply.user.firstName[0]?.toUpperCase()}
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      {/* Reply user name and time with space-between */}
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <Box>
                          <Typography
                            variant="subtitle2"
                            fontWeight={700}
                            sx={{
                              color: "text.primary",
                              lineHeight: 1.2,
                            }}
                          >
                            {`${reply.user.firstName} ${reply.user.lastName}`}
                            {isLessThanOneMinuteAgo(reply.createdAt) && (
                              <Chip
                                label="New"
                                size="small"
                                sx={{
                                  backgroundColor: "#00A1C0",
                                  color: "white",
                                  height: 16,
                                  fontSize: "9px",
                                  fontWeight: 500,
                                  ml: 1,
                                  "& .MuiChip-label": { px: 0.5 },
                                }}
                              />
                            )}
                          </Typography>

                          {/* Reply User Title */}
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{
                              display: "block",
                              lineHeight: 1.2,
                              mb: 1,
                            }}
                          >
                            {reply.user.email}
                          </Typography>
                        </Box>

                        <Typography variant="caption" color="text.secondary">
                          {formatTimestamp(reply.createdAt)}
                        </Typography>
                      </Box>

                      {/* Reply Content */}
                      <Typography
                        variant="body2"
                        color="text.primary"
                        sx={{
                          fontSize: "14px",
                          mb: 1.5,
                          lineHeight: 1.4,
                          fontWeight: 400,
                        }}
                      >
                        {renderCommentContent(
                          reply.content,
                          reply.mentionedUsers
                        )}
                      </Typography>
                    </Box>
                  </Stack>
                </Box>
              ))
            )}
          </Box>
        )}
      </Collapse>
    </Box>
  );
};
