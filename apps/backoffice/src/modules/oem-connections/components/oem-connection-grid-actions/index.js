import { jsx as _jsx } from "react/jsx-runtime";
import { Box } from "@mui/material";
import { OemConnectionActions } from "../oem-connection-actions";
export const OemConnectionGridActions = ({ id, onSuccess, connection, }) => {
    return (_jsx(Box, { sx: { display: "flex", gap: 1, justifyContent: "flex-end" }, children: _jsx(OemConnectionActions, { id: id, onSuccess: onSuccess, connection: connection }) }));
};
