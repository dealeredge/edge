import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useContext, useState } from "react";
import { DarkMode, LightMode, Logout, Menu as MenuIcon, Notifications, Person, } from "@mui/icons-material";
import AppBar from "@mui/material/AppBar";
import Avatar from "@mui/material/Avatar";
import Badge from "@mui/material/Badge";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import { useActiveAuthProvider, useGetIdentity, useLogout, useResource, useTranslate, useWarnAboutChange, useGo, } from "@refinedev/core";
import { useThemedLayoutContext } from "@refinedev/mui";
import { ColorModeContext } from "../../../../../contexts/color-mode";
import { useNotificationBadge } from "../../../../../hooks/notifications";
import { stringAvatar, canSeeProfileMenu, canSeeNotifications, isAdmin, } from "../../../../../utils";
import { LogoutConfirmationDialog } from "../../../../dialogs/logout-confirmation-dialog";
import { NotificationBell } from "../../../../notifications";
import { styles } from "./styles";
// Helper function to format role names for display
const formatRoleName = (roleName) => {
    return roleName
        .replace(/_/g, " ")
        .split(" ")
        .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
        .join(" ")
        .replace(/^(Dealer Edge|Dealership)\s+/, "");
};
export const MobileHeader = ({ sticky }) => {
    const { mode, setMode } = useContext(ColorModeContext);
    const { setMobileSiderOpen } = useThemedLayoutContext();
    const authProvider = useActiveAuthProvider();
    const { data: user } = useGetIdentity({
        v3LegacyAuthProviderCompatible: Boolean(authProvider?.isLegacy),
    });
    const { unreadCount } = useNotificationBadge(canSeeNotifications(user?.role));
    const { resource } = useResource();
    const t = useTranslate();
    const { warnWhen, setWarnWhen } = useWarnAboutChange();
    const { mutate: mutateLogout } = useLogout({
        v3LegacyAuthProviderCompatible: Boolean(authProvider?.isLegacy),
    });
    const go = useGo();
    const [anchorEl, setAnchorEl] = useState(null);
    const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
    const open = Boolean(anchorEl);
    const handleMenuClick = (event) => {
        setAnchorEl(event.currentTarget);
    };
    const handleMenuClose = () => {
        setAnchorEl(null);
    };
    const handleHamburgerClick = () => {
        setMobileSiderOpen(true);
    };
    const handleToggleMode = () => {
        setMode();
        handleMenuClose();
    };
    const handleProfileClick = () => {
        handleMenuClose();
        go({ to: "/profile" });
    };
    const handleLogout = () => {
        handleMenuClose();
        if (warnWhen) {
            const confirm = window.confirm(t("warnWhenUnsavedChanges", "Are you sure you want to leave? You have unsaved changes."));
            if (confirm) {
                setWarnWhen(false);
                setLogoutDialogOpen(true);
            }
        }
        else {
            setLogoutDialogOpen(true);
        }
    };
    const handleLogoutConfirm = () => {
        mutateLogout();
        setLogoutDialogOpen(false);
    };
    const handleLogoutCancel = () => {
        setLogoutDialogOpen(false);
    };
    return (_jsxs(AppBar, { position: sticky ? "sticky" : "relative", color: "transparent", elevation: 0, sx: styles.appBar, children: [_jsxs(Toolbar, { children: [_jsx(IconButton, { color: "inherit", "aria-label": "open drawer", edge: "start", onClick: handleHamburgerClick, sx: styles.hamburgerButton, children: _jsx(MenuIcon, {}) }), _jsx(Typography, { variant: "h6", component: "h1", sx: styles.title, children: resource?.name }), canSeeNotifications(user?.role) && _jsx(NotificationBell, {}), _jsxs(Stack, { direction: "row", alignItems: "center", gap: "8px", onClick: handleMenuClick, sx: styles.avatarButton, children: [_jsx(Avatar, { src: user?.avatar, alt: user?.name, sx: styles.avatar, ...stringAvatar(user?.name) }), _jsxs(Stack, { direction: "column", spacing: 0, children: [user?.name && (_jsx(Typography, { variant: "subtitle2", "data-testid": "header-user-name", children: user?.name })), (user?.dealershipName || user?.role) && (_jsx(Typography, { variant: "caption", color: "text.secondary", children: user?.dealershipName && user?.role
                                            ? `${user.dealershipName} • ${formatRoleName(user.role)}`
                                            : user?.dealershipName ||
                                                (user?.role &&
                                                    (isAdmin(user.role)
                                                        ? `DealerEdge • ${formatRoleName(user.role)}`
                                                        : formatRoleName(user.role))) }))] })] }), _jsxs(Menu, { anchorEl: anchorEl, open: open, onClose: handleMenuClose, onClick: handleMenuClose, slotProps: {
                            paper: {
                                sx: styles.menuPaper,
                            },
                        }, transformOrigin: { horizontal: "right", vertical: "top" }, anchorOrigin: { horizontal: "right", vertical: "bottom" }, children: [canSeeProfileMenu(user?.role) && (_jsxs(_Fragment, { children: [_jsxs(MenuItem, { onClick: handleProfileClick, children: [_jsx(ListItemIcon, { children: _jsx(Person, { fontSize: "small" }) }), _jsx(ListItemText, { children: "Profile" })] }), _jsx(Divider, {}), _jsxs(MenuItem, { children: [_jsx(ListItemIcon, { children: _jsx(Badge, { badgeContent: unreadCount, color: "warning", overlap: "circular", children: _jsx(Notifications, { fontSize: "small" }) }) }), _jsx(ListItemText, { children: "Notifications" })] })] })), _jsxs(MenuItem, { onClick: handleToggleMode, children: [_jsx(ListItemIcon, { children: mode === "dark" ? (_jsx(LightMode, { fontSize: "small" })) : (_jsx(DarkMode, { fontSize: "small" })) }), _jsx(ListItemText, { children: mode === "dark" ? "Light Mode" : "Dark Mode" })] }), _jsx(Divider, {}), _jsxs(MenuItem, { onClick: handleLogout, children: [_jsx(ListItemIcon, { children: _jsx(Logout, { fontSize: "small" }) }), _jsx(ListItemText, { children: t("buttons.logout", "Logout") })] })] })] }), _jsx(LogoutConfirmationDialog, { open: logoutDialogOpen, onClose: handleLogoutCancel, onConfirm: handleLogoutConfirm })] }));
};
