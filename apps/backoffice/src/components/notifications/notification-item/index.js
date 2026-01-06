import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { Comment, Flag, Info, Notifications as NotificationIcon, Update, Settings, } from "@mui/icons-material";
import { Box, Chip, ListItem, ListItemIcon, ListItemText, Menu, MenuItem, Typography, } from "@mui/material";
import { useMarkAsRead, useNotificationBadge } from "@/hooks/notifications";
import { styles } from "./styles";
import { NotificationType } from "@/types";
import { useNavigate } from "react-router";
const getNotificationIcon = (type) => {
    const iconMap = {
        [NotificationType.NEW_COMMENT]: _jsx(Comment, { color: "primary" }),
        [NotificationType.STATUS_UPDATE]: _jsx(Update, { color: "primary" }),
        [NotificationType.MAINTENANCE]: _jsx(Settings, { color: "primary" }),
        [NotificationType.AUDIT_FLAG]: _jsx(Flag, { color: "primary" }),
        [NotificationType.COMMENT_MENTION]: _jsx(NotificationIcon, { color: "primary" }),
    };
    return iconMap[type] || _jsx(Info, { color: "primary" });
};
const formatRelativeTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInMinutes < 1)
        return "Just now";
    if (diffInMinutes < 60)
        return `${diffInMinutes}m ago`;
    if (diffInHours < 24)
        return `${diffInHours}h ago`;
    if (diffInDays < 7)
        return `${diffInDays}d ago`;
    return date.toLocaleDateString();
};
export const NotificationItem = ({ notification, onDelete, onPanelClose, }) => {
    const [anchorEl, setAnchorEl] = useState(null);
    const { markAsRead, isLoading } = useMarkAsRead();
    const { refetch: refetchBadge } = useNotificationBadge();
    const navigate = useNavigate();
    const isMenuOpen = Boolean(anchorEl);
    const isNew = !notification.isRead;
    const handleMenuClose = () => {
        setAnchorEl(null);
    };
    const handleMarkAsRead = () => {
        if (!notification.isRead) {
            markAsRead(notification.id);
            // Force immediate badge refresh as backup
            setTimeout(() => refetchBadge(), 200);
            setTimeout(() => refetchBadge(), 1000);
        }
        handleMenuClose();
    };
    const handleDelete = () => {
        onDelete?.(notification.id);
        handleMenuClose();
    };
    const handleNotificationClick = () => {
        if (!notification.isRead && !isLoading) {
            markAsRead(notification.id);
            // Force immediate badge refresh as backup
            setTimeout(() => refetchBadge(), 200);
            setTimeout(() => refetchBadge(), 1000);
        }
        // Handle navigation based on notification action
        if (notification.action) {
            switch (notification.action.type) {
                case "navigate":
                    if (notification.action.route) {
                        navigate(notification.action.route, {
                            state: notification.action.params,
                        });
                    }
                    break;
                case "external":
                    if (notification.action.url) {
                        window.open(notification.action.url, "_blank");
                    }
                    break;
                // 'modal' type could be handled here if needed in the future
            }
        }
        onPanelClose?.();
    };
    return (_jsxs(ListItem, { onClick: handleNotificationClick, sx: {
            ...styles.listItem,
            ...(isNew ? styles.unreadItem : styles.readItem),
        }, children: [_jsx(ListItemIcon, { sx: styles.iconContainer, children: getNotificationIcon(notification.type) }), _jsx(ListItemText, { primary: _jsxs(Box, { sx: styles.headerContainer, children: [_jsx(Typography, { variant: "subtitle2", sx: {
                                ...styles.title,
                                ...(isNew ? styles.unreadTitle : {}),
                            }, children: notification.title }), isNew && (_jsx(Chip, { label: "New", size: "small", color: "warning", sx: styles.newChip }))] }), secondary: _jsxs(Box, { children: [_jsx(Typography, { variant: "body2", color: "text.secondary", sx: styles.description, children: notification.description }), _jsx(Typography, { variant: "caption", color: "text.secondary", sx: styles.timestamp, children: formatRelativeTime(notification.createdAt) })] }) }), _jsxs(Menu, { anchorEl: anchorEl, open: isMenuOpen, onClose: handleMenuClose, anchorOrigin: {
                    vertical: "bottom",
                    horizontal: "right",
                }, transformOrigin: {
                    vertical: "top",
                    horizontal: "right",
                }, children: [!notification.isRead && (_jsx(MenuItem, { onClick: handleMarkAsRead, disabled: isLoading, children: "Mark as read" })), onDelete && _jsx(MenuItem, { onClick: handleDelete, children: "Delete" })] })] }));
};
export default NotificationItem;
