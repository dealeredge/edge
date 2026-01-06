import { jsx as _jsx } from "react/jsx-runtime";
import { Typography } from "@mui/material";
import { styles } from "./styles";
import { format } from "date-fns";
export const CreatedAt = ({ value }) => {
    if (!value)
        return null;
    return (_jsx(Typography, { variant: "body2", sx: styles.container, children: format(new Date(value), "MM/dd/yyyy") }));
};
