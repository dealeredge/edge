import { jsx as _jsx } from "react/jsx-runtime";
import { Box } from "@mui/material";
import { UserActions } from "../user-actions";
export const UserGridActions = ({ id, status, onSuccess, userName, }) => {
    return (_jsx(Box, { sx: {
            display: "flex",
            gap: 1,
            alignItems: "center",
            justifyContent: "flex-end",
            height: "100%",
            width: "100%",
        }, children: _jsx(UserActions, { id: id, status: status, onSuccess: onSuccess, userName: userName }) }));
};
