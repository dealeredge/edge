import { jsx as _jsx } from "react/jsx-runtime";
import { Box } from "@mui/material";
import { OEMBrandActions } from "../oem-brand-actions";
export const OEMBrandGridActions = ({ id, isIntegrated, onSuccess, oemBrandName, oemBrandData, }) => {
    return (_jsx(Box, { sx: { display: "flex", gap: 1, justifyContent: "flex-end" }, children: _jsx(OEMBrandActions, { id: id, isIntegrated: isIntegrated, onSuccess: onSuccess, oemBrandName: oemBrandName, oemBrandData: oemBrandData }) }));
};
