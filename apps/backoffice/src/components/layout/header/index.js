import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import Box from "@mui/material/Box";
import { DesktopHeader, MobileHeader } from "./components";
export const ThemedHeaderV2 = ({ sticky, }) => {
    return (_jsxs(_Fragment, { children: [_jsx(Box, { sx: {
                    display: { xs: "block", md: "none" },
                }, children: _jsx(MobileHeader, { sticky: sticky }) }), _jsx(Box, { sx: {
                    display: { xs: "none", md: "block" },
                }, children: _jsx(DesktopHeader, { sticky: sticky }) })] }));
};
