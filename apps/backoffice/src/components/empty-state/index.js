import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from "react";
import { Box, Typography, Button } from "@mui/material";
import { styles } from "./styles";
export const EmptyState = ({ icon, title, description, containerSx = {}, iconSx = {}, titleSx = {}, descriptionSx = {}, actionTitle, onAction, actionButtonSx = {}, }) => (_jsxs(Box, { sx: { ...styles.container, ...containerSx }, children: [React.cloneElement(icon, {
            sx: { ...styles.icon, ...iconSx },
        }), _jsx(Typography, { variant: "h6", sx: { ...styles.title, ...titleSx }, children: title }), _jsx(Typography, { variant: "body2", sx: { ...styles.description, ...descriptionSx }, children: description }), actionTitle && onAction && (_jsx(Button, { variant: "contained", color: "primary", sx: { ...styles.actionButton, ...actionButtonSx }, onClick: onAction, children: actionTitle }))] }));
