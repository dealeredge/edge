import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { Notifications } from "@mui/icons-material";
import { Badge, IconButton, Tooltip } from "@mui/material";
import { useNotificationBadge } from "@/hooks/notifications";
import { NotificationPanel } from "../notification-panel";
import { styles } from "./styles";
export const NotificationBell = ({ disabled = false, }) => {
    const [anchorEl, setAnchorEl] = useState(null);
    const { unreadCount, isLoading } = useNotificationBadge(!disabled);
    const isOpen = Boolean(anchorEl);
    const handleClick = (event) => {
        if (!disabled) {
            setAnchorEl(event.currentTarget);
        }
    };
    const handleClose = () => {
        setAnchorEl(null);
    };
    return (_jsxs(_Fragment, { children: [_jsx(Tooltip, { title: "Notifications", children: _jsx(IconButton, { color: "default", onClick: handleClick, disabled: disabled || isLoading, "aria-label": "notifications", "aria-describedby": isOpen ? "notification-panel" : undefined, children: _jsx(Badge, { badgeContent: unreadCount, color: "warning", overlap: "circular", sx: styles.notificationBadge, max: 99, children: _jsx(Notifications, {}) }) }) }), _jsx(NotificationPanel, { anchorEl: anchorEl, open: isOpen, onClose: handleClose })] }));
};
export default NotificationBell;
