import { jsx as _jsx } from "react/jsx-runtime";
import { Box } from "@mui/material";
import { DealershipActions } from "../dealership-actions/index";
export const DealershipGridActions = ({ id, status, onSuccess, dealershipName, }) => {
    return (_jsx(Box, { sx: { display: "flex", gap: 1, justifyContent: "flex-end" }, children: _jsx(DealershipActions, { id: id, status: status, onSuccess: onSuccess, dealershipName: dealershipName }) }));
};
