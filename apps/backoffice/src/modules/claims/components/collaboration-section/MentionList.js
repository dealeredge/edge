import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { Popper, Paper, List, ListItem, ListItemText, Avatar, Typography, Stack, CircularProgress, } from "@mui/material";
export const MentionList = ({ open, anchorEl, mentionsLoading, mentionUsers, mentionQuery, onSelect, onKeyDown, cursorPosition, }) => {
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [virtualAnchor, setVirtualAnchor] = useState(null);
    // Reset selected index when users change
    useEffect(() => {
        setSelectedIndex(0);
    }, [mentionUsers]);
    // Update virtual anchor when cursor position changes
    useEffect(() => {
        if (cursorPosition) {
            setVirtualAnchor(cursorPosition);
        }
    }, [cursorPosition]);
    // Handle keyboard navigation
    useEffect(() => {
        const handleKeyDown = (event) => {
            if (!open || mentionUsers.length === 0)
                return;
            switch (event.key) {
                case "ArrowDown":
                    event.preventDefault();
                    setSelectedIndex((prev) => prev < mentionUsers.length - 1 ? prev + 1 : 0);
                    break;
                case "ArrowUp":
                    event.preventDefault();
                    setSelectedIndex((prev) => prev > 0 ? prev - 1 : mentionUsers.length - 1);
                    break;
                case "Enter":
                    event.preventDefault();
                    if (mentionUsers[selectedIndex]) {
                        onSelect(mentionUsers[selectedIndex]);
                    }
                    break;
                case "Escape":
                    event.preventDefault();
                    // Let parent handle escape
                    break;
            }
            onKeyDown?.(event);
        };
        if (open) {
            document.addEventListener("keydown", handleKeyDown);
            return () => document.removeEventListener("keydown", handleKeyDown);
        }
    }, [open, mentionUsers, selectedIndex, onSelect, onKeyDown]);
    return (_jsx(Popper, { open: open, anchorEl: virtualAnchor
            ? {
                clientHeight: 0,
                clientWidth: 0,
                getBoundingClientRect: () => ({
                    top: virtualAnchor.y,
                    left: virtualAnchor.x,
                    right: virtualAnchor.x,
                    bottom: virtualAnchor.y,
                    width: 0,
                    height: 0,
                    x: virtualAnchor.x,
                    y: virtualAnchor.y,
                    toJSON: () => { },
                }),
            }
            : anchorEl, placement: "bottom-start", style: { zIndex: 1300 }, children: _jsx(Paper, { elevation: 8, sx: {
                mt: 1,
                maxHeight: 300,
                overflow: "auto",
                minWidth: 280,
                border: "1px solid",
                borderColor: "divider",
            }, children: _jsx(List, { dense: true, disablePadding: true, children: mentionsLoading ? (_jsx(ListItem, { children: _jsx(ListItemText, { primary: _jsxs(Stack, { direction: "row", spacing: 1, alignItems: "center", children: [_jsx(CircularProgress, { size: 16 }), _jsx(Typography, { variant: "caption", children: "Loading users..." })] }) }) })) : mentionUsers.length === 0 && mentionQuery ? (_jsx(ListItem, { children: _jsx(ListItemText, { primary: _jsxs(Typography, { variant: "caption", color: "text.secondary", children: ["No users found matching \"", mentionQuery, "\""] }), secondary: _jsx(Typography, { variant: "caption", color: "text.disabled", sx: { fontSize: "10px" }, children: "Try a different name or contact your administrator" }) }) })) : mentionUsers.length === 0 ? (_jsx(ListItem, { children: _jsx(ListItemText, { primary: _jsx(Typography, { variant: "caption", color: "text.secondary", children: "Start typing to search for users..." }) }) })) : (mentionUsers.map((user, index) => (_jsxs(ListItem, { button: true, selected: index === selectedIndex, onClick: () => onSelect(user), sx: {
                        cursor: "pointer",
                        "&:hover": { backgroundColor: "action.hover" },
                        "&.Mui-selected": {
                            backgroundColor: "primary.main",
                            color: "primary.contrastText",
                            "&:hover": { backgroundColor: "primary.dark" },
                        },
                    }, children: [_jsx(Avatar, { sx: {
                                width: 40,
                                height: 40,
                                fontSize: "14px",
                                fontWeight: 600,
                                bgcolor: index === selectedIndex
                                    ? "primary.contrastText"
                                    : "#00A1C0",
                                color: index === selectedIndex ? "primary.main" : "white",
                                mr: 2, // Add margin right for spacing
                                minWidth: 40, // Ensure minimum width
                                minHeight: 40, // Ensure minimum height
                            }, children: user.firstName[0]?.toUpperCase() }), _jsx(ListItemText, { primary: `${user.firstName} ${user.lastName}`, secondary: user.email, primaryTypographyProps: {
                                variant: "body2",
                                sx: {
                                    color: index === selectedIndex ? "inherit" : "text.primary",
                                },
                            }, secondaryTypographyProps: {
                                variant: "caption",
                                sx: {
                                    color: index === selectedIndex ? "inherit" : "text.secondary",
                                },
                            } })] }, user.id)))) }) }) }));
};
