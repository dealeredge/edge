import { jsx as _jsx } from "react/jsx-runtime";
import { Box } from "@mui/material";
import { DMSActions } from "../dms-actions";
export const DMSGridActions = ({ id, isIntegrated, onSuccess, dmsName, }) => {
    return (_jsx(Box, { sx: { display: "flex", gap: 1, justifyContent: "flex-end" }, children: _jsx(DMSActions, { id: id, isIntegrated: isIntegrated, onSuccess: onSuccess, dmsName: dmsName }) }));
};
