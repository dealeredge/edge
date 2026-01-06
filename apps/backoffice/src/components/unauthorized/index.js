import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Box, Button, Typography } from "@mui/material";
import { useTranslate } from "@refinedev/core";
import { useNavigate } from "react-router";
export const Unauthorized = () => {
    const translate = useTranslate();
    const navigate = useNavigate();
    return (_jsxs(Box, { sx: {
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "100vh",
            gap: 2,
        }, children: [_jsx(Typography, { variant: "h4", component: "h1", children: translate("pages.unauthorized.title", "Unauthorized Access") }), _jsx(Typography, { variant: "body1", color: "text.secondary", children: translate("pages.unauthorized.message", "You don't have permission to access this page.") }), _jsx(Button, { variant: "contained", onClick: () => navigate("/"), sx: { mt: 2 }, children: translate("pages.unauthorized.back", "Back to Home") })] }));
};
