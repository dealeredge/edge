import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useRef } from "react";
// Icons removed as they are not used
import { Box, Typography, Stack, Avatar, CircularProgress, Chip, Collapse, } from "@mui/material";
import { useGetIdentity } from "@refinedev/core";
import { useCommentReplies, useCreateReply, useMentionUsers, } from "@/hooks/comments";
import { isAdmin } from "@/utils/role-utils";
import { CommentInput } from "./CommentInput";
import { differenceInSeconds, formatDistanceToNow } from "date-fns";
// ============== Utilities ==============
const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const timeAgo = formatDistanceToNow(date, { addSuffix: true });
    // Capitalize first letter
    return timeAgo.charAt(0).toUpperCase() + timeAgo.slice(1);
};
function isLessThanOneMinuteAgo(date) {
    const now = new Date();
    const secondsDifference = differenceInSeconds(now, new Date(date));
    return secondsDifference < 60;
}
const renderCommentContent = (content, mentionedUsers) => {
    // Define consistent mention styling
    const mentionStyle = "color: #00A1C0; font-weight: 600; text-decoration: none;";
    let result = content;
    // If we have mentionedUsers data, use it for proper name replacement
    if (mentionedUsers?.length) {
        mentionedUsers.forEach((user) => {
            const displayName = `${user.firstName} ${user.lastName}`;
            // Try to match by display name first (new format)
            const nameRegex = new RegExp(`@${displayName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=\\s|$)`, "gi");
            result = result.replace(nameRegex, `<span style="${mentionStyle}">@${displayName}</span>`);
            // Fallback to email match for backward compatibility
            const emailRegex = new RegExp(`@${user.email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=\\s|$)`, "gi");
            result = result.replace(emailRegex, `<span style="${mentionStyle}">@${displayName}</span>`);
        });
    }
    // Fallback: Style any remaining @ mentions that weren't caught above
    // This handles cases where mentionedUsers data might be missing or incomplete
    const genericMentionRegex = /@([a-zA-Z0-9._-]+(?:\.[a-zA-Z0-9._-]+)*|[a-zA-Z]+(?:\s+[a-zA-Z]+)*)(?=\s|$)/gi;
    result = result.replace(genericMentionRegex, (match) => {
        // Don't replace if it's already styled
        if (result.includes(`>${match}<`)) {
            return match;
        }
        return `<span style="${mentionStyle}">${match}</span>`;
    });
    return _jsx("span", { dangerouslySetInnerHTML: { __html: result } });
};
const ReplyForm = ({ claimId, parentId, onSuccess, onCancel, initialMention, }) => {
    const [replyText, setReplyText] = useState(initialMention || "");
    const [mentionQuery, setMentionQuery] = useState("");
    const [showMentions, setShowMentions] = useState(false);
    const textFieldRef = useRef(null);
    const { data: identity } = useGetIdentity();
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
    const extractMentionQuery = (text, cursorPosition) => {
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
    const handleReplyChange = (value) => {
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
    const handleMentionSelect = (user) => {
        const cursorPosition = textFieldRef.current?.selectionStart ?? replyText.length;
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
    const handleKeyDown = (e) => {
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
    return (_jsx(Box, { onKeyDown: handleKeyDown, children: _jsx(CommentInput, { value: replyText, onChange: handleReplyChange, onSubmit: handleSubmit, creating: creating, mentionUsers: mentionUsers, mentionsLoading: mentionsLoading, showMentions: showMentions, mentionQuery: mentionQuery, onMentionSelect: handleMentionSelect, onEscapeMentions: handleEscapeMentions, textFieldRef: textFieldRef, placeholder: "Add a reply...", avatarSize: 40, minRows: 1, showAvatar: true, avatarLetter: identity?.name?.[0]?.toUpperCase() || "U" }) }));
};
export const ThreadedComment = ({ comment, claimId, onRefresh, }) => {
    const [showReplyForm, setShowReplyForm] = useState(false);
    const [showReplies, setShowReplies] = useState(false);
    const { data: identity } = useGetIdentity();
    const { replies, isLoading: repliesLoading, refetch: refetchReplies, } = useCommentReplies({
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
    return (_jsxs(Box, { sx: { position: "relative" }, children: [_jsxs(Stack, { direction: "row", spacing: 2, alignItems: "flex-start", children: [_jsx(Avatar, { sx: {
                            width: 40,
                            height: 40,
                            fontSize: "14px",
                            fontWeight: 600,
                            bgcolor: "#00A1C0",
                        }, children: comment.user.firstName[0]?.toUpperCase() }), _jsxs(Box, { sx: { flex: 1, minWidth: 0 }, children: [_jsxs(Box, { sx: {
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                }, children: [_jsxs(Box, { children: [_jsxs(Typography, { variant: "subtitle2", fontWeight: 700, sx: {
                                                    color: "text.primary",
                                                    lineHeight: 1.2,
                                                }, children: [`${comment.user.firstName} ${comment.user.lastName}`, isLessThanOneMinuteAgo(comment.createdAt) && (_jsx(Chip, { label: "New", size: "small", sx: {
                                                            backgroundColor: "#00A1C0",
                                                            color: "white",
                                                            height: 16,
                                                            fontSize: "9px",
                                                            fontWeight: 500,
                                                            ml: 1,
                                                            "& .MuiChip-label": { px: 0.5 },
                                                        } }))] }), _jsx(Typography, { variant: "caption", color: "text.secondary", sx: {
                                                    display: "block",
                                                    lineHeight: 1.2,
                                                    mb: 1,
                                                }, children: comment.user.email })] }), _jsx(Typography, { variant: "caption", color: "text.secondary", children: formatTimestamp(comment.createdAt) })] }), _jsx(Typography, { variant: "body2", color: "text.primary", sx: {
                                    fontSize: "14px",
                                    lineHeight: 1.4,
                                    mb: 1.5,
                                    fontWeight: 400,
                                }, children: renderCommentContent(comment.content, comment.mentionedUsers) }), _jsxs(Stack, { direction: "row", spacing: 1, alignItems: "center", children: [!userIsAdmin && (_jsx(Typography, { variant: "caption", color: "text.secondary", onClick: handleShowReplyForm, sx: {
                                            fontSize: "12px",
                                            cursor: "pointer",
                                            fontWeight: 600,
                                            "&:hover": { color: "#00A1C0" },
                                        }, children: "Reply" })), hasReplies && (_jsxs(Typography, { variant: "caption", color: "#00A1C0", onClick: toggleReplies, sx: {
                                            fontSize: "12px",
                                            cursor: "pointer",
                                            fontWeight: 600,
                                            "&:hover": {
                                                textDecoration: "underline",
                                                color: "#00A1C0",
                                            },
                                        }, children: [comment.replyCount, " ", comment.replyCount === 1 ? "reply" : "replies"] }))] })] })] }), showReplyForm && !userIsAdmin && (_jsx(Box, { sx: { mt: 2, pl: 7 }, children: _jsx(ReplyForm, { claimId: claimId, parentId: comment.id, onSuccess: handleReplySuccess, onCancel: () => setShowReplyForm(false), initialMention: isReplyingToSelf
                        ? ""
                        : `@${comment.user.firstName} ${comment.user.lastName} ` }) })), _jsx(Collapse, { in: showReplies, children: showReplies && (_jsx(Box, { sx: { mt: 2 }, children: repliesLoading ? (_jsxs(Box, { sx: { pl: 7, display: "flex", alignItems: "center" }, children: [_jsx(CircularProgress, { size: 16 }), _jsx(Typography, { variant: "caption", sx: { ml: 1, fontSize: "12px" }, children: "Loading replies..." })] })) : (replies?.map((reply) => (_jsx(Box, { sx: {
                            pl: 7,
                            mb: 1,
                        }, children: _jsxs(Stack, { direction: "row", spacing: 2, alignItems: "flex-start", children: [_jsx(Avatar, { sx: {
                                        width: 40,
                                        height: 40,
                                        fontSize: "14px",
                                        fontWeight: 600,
                                        bgcolor: "#00A1C0",
                                    }, children: reply.user.firstName[0]?.toUpperCase() }), _jsxs(Box, { sx: { flex: 1, minWidth: 0 }, children: [_jsxs(Box, { sx: {
                                                display: "flex",
                                                justifyContent: "space-between",
                                                alignItems: "center",
                                            }, children: [_jsxs(Box, { children: [_jsxs(Typography, { variant: "subtitle2", fontWeight: 700, sx: {
                                                                color: "text.primary",
                                                                lineHeight: 1.2,
                                                            }, children: [`${reply.user.firstName} ${reply.user.lastName}`, isLessThanOneMinuteAgo(reply.createdAt) && (_jsx(Chip, { label: "New", size: "small", sx: {
                                                                        backgroundColor: "#00A1C0",
                                                                        color: "white",
                                                                        height: 16,
                                                                        fontSize: "9px",
                                                                        fontWeight: 500,
                                                                        ml: 1,
                                                                        "& .MuiChip-label": { px: 0.5 },
                                                                    } }))] }), _jsx(Typography, { variant: "caption", color: "text.secondary", sx: {
                                                                display: "block",
                                                                lineHeight: 1.2,
                                                                mb: 1,
                                                            }, children: reply.user.email })] }), _jsx(Typography, { variant: "caption", color: "text.secondary", children: formatTimestamp(reply.createdAt) })] }), _jsx(Typography, { variant: "body2", color: "text.primary", sx: {
                                                fontSize: "14px",
                                                mb: 1.5,
                                                lineHeight: 1.4,
                                                fontWeight: 400,
                                            }, children: renderCommentContent(reply.content, reply.mentionedUsers) })] })] }) }, reply.id)))) })) })] }));
};
