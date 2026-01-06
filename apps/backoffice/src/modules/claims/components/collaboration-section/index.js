import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useRef, useEffect } from "react";
// SendIcon removed as it's not used
import { Box, Typography, Stack, Skeleton, Alert, Button, CircularProgress, } from "@mui/material";
import { useGetIdentity } from "@refinedev/core";
import { useCommentThreads, useCreateComment, useMentionUsers, } from "@/hooks/comments";
import { isAdmin } from "@/utils/role-utils";
import { CommentInput } from "./CommentInput";
// differenceInSeconds removed as it's not used in this file
import { ThreadedComment } from "./ThreadedComment";
// Utilities moved to ThreadedComment.tsx where they are actually used
// ============== ThreadedCommentsList Component ==============
const ThreadedCommentsList = ({ commentsLoading, threads, claimId, onRefresh, hasMore, onLoadMore, isLoadingMore, }) => {
    if (commentsLoading) {
        return (_jsx(_Fragment, { children: Array.from({ length: 3 }).map((_, idx) => (_jsxs(Stack, { direction: "row", spacing: 2, sx: { mb: 3 }, children: [_jsx(Skeleton, { variant: "circular", width: 40, height: 40 }), _jsxs(Box, { sx: { flex: 1 }, children: [_jsx(Skeleton, { variant: "text", width: "30%", height: 20, sx: { mb: 0.5 } }), _jsx(Skeleton, { variant: "text", width: "20%", height: 14, sx: { mb: 1 } }), _jsx(Skeleton, { variant: "text", width: "80%", height: 16, sx: { mb: 1 } }), _jsx(Skeleton, { variant: "text", width: "25%", height: 12 })] })] }, idx))) }));
    }
    if (!threads.length) {
        return (_jsx(Box, { sx: { textAlign: "center", py: 4 }, children: _jsx(Typography, { variant: "body2", color: "text.secondary", children: "No comments yet. Be the first to start the conversation!" }) }));
    }
    return (_jsxs(_Fragment, { children: [threads.map((thread, idx) => (_jsxs(Box, { children: [_jsx(ThreadedComment, { comment: thread, claimId: claimId, onRefresh: onRefresh }), idx < threads.length - 1 && _jsx(Box, { sx: { mb: 2 } })] }, thread.id))), hasMore && onLoadMore && (_jsx(Box, { sx: { textAlign: "center", mt: 3 }, children: _jsx(Button, { onClick: onLoadMore, disabled: isLoadingMore, variant: "outlined", sx: {
                        borderColor: "#00A1C0",
                        color: "#00A1C0",
                        "&:hover": {
                            borderColor: "#00A1C0",
                            backgroundColor: "rgba(0, 161, 192, 0.1)",
                        },
                    }, children: isLoadingMore ? (_jsxs(Stack, { direction: "row", spacing: 1, alignItems: "center", children: [_jsx(CircularProgress, { size: 16, sx: { color: "#00A1C0" } }), _jsx(Typography, { variant: "body2", children: "Loading more..." })] })) : ("Load More Comments") }) }))] }));
};
// ============== Custom Hook for Collaboration Visibility ==============
export const useCollaborationVisibility = (claimId) => {
    const { data: identity } = useGetIdentity();
    const { threads, isLoading: commentsLoading, error, } = useCommentThreads({ claimId });
    const userIsAdmin = isAdmin(identity?.role);
    const hasComments = threads && threads.length > 0;
    // Show collaboration section for all users
    const shouldShowCollaboration = true;
    return {
        shouldShowCollaboration,
        userIsAdmin,
        hasComments,
        commentsLoading,
        error,
    };
};
// ============== Main CollaborationSection ==============
export const CollaborationSection = ({ claimId, claim, }) => {
    const [comment, setComment] = useState("");
    const [mentionQuery, setMentionQuery] = useState("");
    const [debouncedMentionQuery, setDebouncedMentionQuery] = useState("");
    const [showMentions, setShowMentions] = useState(false);
    const [page, setPage] = useState(1);
    const [allThreads, setAllThreads] = useState([]);
    const [hasMore, setHasMore] = useState(true);
    const textFieldRef = useRef(null);
    const { data: identity } = useGetIdentity();
    // Debounce mention query for better API performance
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedMentionQuery(mentionQuery);
        }, 200); // Short delay for responsive feel
        return () => clearTimeout(timer);
    }, [mentionQuery]);
    const { threads, total, isLoading: commentsLoading, error, refetch, } = useCommentThreads({ claimId, page, limit: 10 });
    // Handle pagination and accumulate threads
    useEffect(() => {
        if (threads && threads.length > 0) {
            if (page === 1) {
                // First page or refresh - replace all threads
                setAllThreads(threads);
            }
            else {
                // Subsequent pages - append to existing threads, avoid duplicates
                setAllThreads((prev) => {
                    const existingIds = new Set(prev.map((thread) => thread.id));
                    const newThreads = threads.filter((thread) => !existingIds.has(thread.id));
                    return [...prev, ...newThreads];
                });
            }
            // Check if there are more pages
            setHasMore(allThreads.length + threads.length < total);
        }
    }, [threads, total, page, allThreads.length]);
    // Auto-sync comments every 5 seconds - only refresh first page
    useEffect(() => {
        const interval = setInterval(() => {
            if (page === 1) {
                refetch();
            }
        }, 5000);
        return () => clearInterval(interval);
    }, [refetch, page]);
    const { createComment, isLoading: creating } = useCreateComment({
        claimId,
        onSuccess: () => {
            setComment("");
            setMentionQuery("");
            setShowMentions(false);
            // Reset to first page and refetch
            setPage(1);
            setAllThreads([]);
            refetch();
        },
    });
    // Load more comments function
    const loadMoreComments = () => {
        if (!commentsLoading && hasMore) {
            setPage((prev) => prev + 1);
        }
    };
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
    // Handle comment text changes
    const handleCommentChange = (value) => {
        setComment(value);
        const cursorPosition = textFieldRef.current?.selectionStart ?? value.length;
        const { query, shouldShow } = extractMentionQuery(value, cursorPosition);
        setMentionQuery(query);
        // Show mentions immediately after @ is typed, even with empty query (like Facebook)
        setShowMentions(shouldShow);
    };
    const { users: mentionUsers, isLoading: mentionsLoading } = useMentionUsers({
        email: debouncedMentionQuery || "", // Use debounced query for API calls
        enabled: showMentions, // Enable immediately when @ is typed
        limit: 8, // Show more users like Facebook
        dealershipId: isAdmin(identity?.role) && claim?.dealership?.id
            ? claim.dealership.id
            : undefined, // For admin users, search within specific dealership
    });
    const userIsAdmin = isAdmin(identity?.role);
    const hasComments = allThreads && allThreads.length > 0;
    // Handle mention selection
    const handleMentionSelect = (user) => {
        const cursorPosition = textFieldRef.current?.selectionStart ?? comment.length;
        const beforeCursor = comment.substring(0, cursorPosition);
        const afterCursor = comment.substring(cursorPosition);
        // Find the last @ symbol before cursor
        const lastAtIndex = beforeCursor.lastIndexOf("@");
        if (lastAtIndex !== -1) {
            const beforeAt = beforeCursor.substring(0, lastAtIndex);
            const displayName = `${user.firstName} ${user.lastName}`;
            const newComment = `${beforeAt}@${displayName} ${afterCursor}`;
            setComment(newComment);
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
    // Handle escape from mentions
    const handleEscapeMentions = () => {
        setShowMentions(false);
        setMentionQuery("");
        textFieldRef.current?.focus();
    };
    if (error) {
        return (_jsxs(Box, { children: [_jsx(Typography, { variant: "h6", mb: 3, fontWeight: 600, children: "Collaboration" }), _jsx(Alert, { severity: "error", action: _jsx(Button, { onClick: () => refetch(), children: "Retry" }), children: "Failed to load comments." })] }));
    }
    return (_jsxs(Box, { children: [_jsx(Typography, { variant: "h6", mb: 3, fontWeight: 600, children: "Collaboration" }), _jsx(CommentInput, { value: comment, onChange: handleCommentChange, onSubmit: () => comment.trim() && createComment(comment.trim()), creating: creating, mentionUsers: mentionUsers, mentionsLoading: mentionsLoading, showMentions: showMentions, mentionQuery: mentionQuery, onMentionSelect: handleMentionSelect, onEscapeMentions: handleEscapeMentions, textFieldRef: textFieldRef, avatarLetter: identity?.name?.[0]?.toUpperCase() || "U", placeholder: "Add a comment. Use @ to mention someone" }), hasComments && _jsx(Box, { sx: { my: 3 } }), _jsx(ThreadedCommentsList, { commentsLoading: commentsLoading, threads: allThreads, claimId: claimId, onRefresh: () => {
                    setPage(1);
                    setAllThreads([]);
                    refetch();
                }, hasMore: hasMore, onLoadMore: loadMoreComments, isLoadingMore: commentsLoading && page > 1 })] }));
};
