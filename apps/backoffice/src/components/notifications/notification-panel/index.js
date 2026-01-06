import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useCallback, useRef, useEffect } from "react";
import { MarkEmailRead } from "@mui/icons-material";
import { Box, Button, CircularProgress, Divider, List, Popover, Tab, Tabs, Typography, Alert, } from "@mui/material";
import { useInfiniteNotifications, useMarkAllAsRead, } from "@/hooks/notifications";
import { NotificationItem } from "../notification-item";
import { styles } from "./styles";
export const NotificationPanel = ({ anchorEl, open, onClose, }) => {
    const [currentTab, setCurrentTab] = useState("all");
    const scrollContainerRef = useRef(null);
    const { notifications, total, isLoading, isLoadingMore, hasNextPage, loadMore, error, } = useInfiniteNotifications({
        limit: 10,
        filters: currentTab === "unread" ? { isRead: false } : {},
        enabled: open, // Only fetch when panel is open
    });
    // Get counts for tab labels - only fetch when panel is open
    const { total: allNotificationsCount } = useInfiniteNotifications({
        limit: 1, // We only need the total count, not the actual data
        filters: {}, // All notifications
        enabled: open,
    });
    const { total: unreadNotificationsCount } = useInfiniteNotifications({
        limit: 1, // We only need the total count, not the actual data
        filters: { isRead: false }, // Only unread notifications
        enabled: open,
    });
    const { markAllAsRead, isLoading: isMarkingAllAsRead } = useMarkAllAsRead();
    const handleTabChange = (_, newValue) => {
        setCurrentTab(newValue);
    };
    const handleMarkAllAsRead = useCallback(() => {
        markAllAsRead();
    }, [markAllAsRead]);
    // Scroll detection for infinite loading
    const handleScroll = useCallback(() => {
        const container = scrollContainerRef.current;
        if (!container || isLoadingMore || !hasNextPage)
            return;
        const { scrollTop, scrollHeight, clientHeight } = container;
        const scrollThreshold = 50; // Trigger load more when 50px from bottom
        const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
        if (distanceFromBottom < scrollThreshold) {
            loadMore();
        }
    }, [isLoadingMore, hasNextPage, loadMore]);
    // Add scroll listener
    useEffect(() => {
        const container = scrollContainerRef.current;
        if (container) {
            container.addEventListener("scroll", handleScroll);
            return () => container.removeEventListener("scroll", handleScroll);
        }
    }, [handleScroll]);
    // Reset to "All" tab when panel closes
    useEffect(() => {
        if (!open) {
            setCurrentTab("all");
        }
    }, [open]);
    // For "unread" tab, the API should only return unread notifications
    // For "all" tab, we count unread notifications client-side
    const unreadCount = currentTab === "unread"
        ? total
        : notifications.filter((n) => !n.isRead).length;
    const hasUnreadNotifications = unreadCount > 0;
    return (_jsx(Popover, { id: "notification-panel", open: open, anchorEl: anchorEl, onClose: onClose, anchorOrigin: {
            vertical: "bottom",
            horizontal: "right",
        }, transformOrigin: {
            vertical: "top",
            horizontal: "right",
        }, slotProps: {
            paper: {
                sx: styles.paper,
            },
        }, children: _jsxs(Box, { sx: styles.container, children: [_jsxs(Box, { sx: styles.header, children: [_jsx(Typography, { variant: "h6", sx: styles.title, children: "Notifications" }), hasUnreadNotifications && (_jsx(Button, { size: "small", startIcon: _jsx(MarkEmailRead, {}), onClick: handleMarkAllAsRead, disabled: isMarkingAllAsRead, sx: styles.markAllButton, children: isMarkingAllAsRead ? "Marking..." : "Mark all as read" }))] }), _jsx(Divider, {}), _jsx(Box, { sx: styles.tabsContainer, children: _jsxs(Tabs, { value: currentTab, onChange: handleTabChange, sx: styles.tabs, indicatorColor: "primary", children: [_jsx(Tab, { label: `All${allNotificationsCount > 0 ? ` (${allNotificationsCount})` : ""}`, value: "all", sx: styles.tab }), _jsx(Tab, { label: `Unread${unreadNotificationsCount > 0 ? ` (${unreadNotificationsCount})` : ""}`, value: "unread", sx: styles.tab })] }) }), _jsx(Divider, {}), _jsx(Box, { ref: scrollContainerRef, sx: styles.content, children: isLoading ? (_jsxs(Box, { sx: styles.loadingContainer, children: [_jsx(CircularProgress, { size: 24 }), _jsx(Typography, { variant: "body2", color: "text.secondary", sx: { mt: 1 }, children: "Loading notifications..." })] })) : error ? (_jsx(Alert, { severity: "error", sx: styles.errorAlert, children: "Failed to load notifications. Please try again." })) : notifications.length === 0 ? (_jsx(Box, { sx: styles.emptyContainer, children: _jsx(Typography, { variant: "body2", color: "text.secondary", children: currentTab === "unread"
                                ? "No unread notifications"
                                : "No notifications yet" }) })) : (_jsxs(_Fragment, { children: [_jsx(List, { sx: styles.list, children: notifications.map((notification) => (_jsx(NotificationItem, { notification: notification, onPanelClose: onClose }, notification.id))) }), hasNextPage && (_jsxs(_Fragment, { children: [_jsx(Divider, {}), _jsx(Box, { sx: styles.footer, children: _jsx(Button, { fullWidth: true, variant: "text", size: "small", onClick: loadMore, disabled: isLoadingMore, sx: styles.viewAllButton, children: isLoadingMore ? (_jsxs(_Fragment, { children: [_jsx(CircularProgress, { size: 16, sx: { mr: 1 } }), "Loading more..."] })) : (`Load more notifications`) }) })] }))] })) })] }) }));
};
export default NotificationPanel;
