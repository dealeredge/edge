import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Box, Typography } from "@mui/material";
export const Documentation = ({ claim }) => {
    return (_jsxs(Box, { children: [_jsxs(Box, { sx: { mb: 3 }, children: [_jsx(Typography, { variant: "body2", color: "text.secondary", gutterBottom: true, children: "Customer Concern" }), _jsx(Typography, { variant: "body1", sx: { fontWeight: 500 }, children: claim.customerConcern ||
                            "It is a long established fact that a reader will be distracted" })] }), _jsxs(Box, { sx: { mb: 3 }, children: [_jsx(Typography, { variant: "body2", color: "text.secondary", gutterBottom: true, children: "Cause" }), _jsx(Typography, { variant: "body1", sx: { fontWeight: 500 }, children: claim.cause ||
                            "It is a long established fact that a reader will be distracted" })] }), _jsxs(Box, { children: [_jsx(Typography, { variant: "body2", color: "text.secondary", gutterBottom: true, children: "Correction" }), _jsx(Typography, { variant: "body1", sx: { fontWeight: 500 }, children: claim.correction ||
                            "It is a long established fact that a reader will be distracted" })] })] }));
};
