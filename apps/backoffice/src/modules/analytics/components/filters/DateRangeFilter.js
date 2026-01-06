import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { GetApp as GetAppIcon } from "@mui/icons-material";
import { Box, TextField, Button } from "@mui/material";
import { format, parseISO } from "date-fns";
export const DateRangeFilter = ({ startDate, endDate, onStartDateChange, onEndDateChange, onExportPDF, loading = false, }) => {
    const formatDateForInput = (dateString) => {
        if (!dateString)
            return "";
        try {
            const date = parseISO(dateString);
            return format(date, "yyyy-MM-dd");
        }
        catch {
            return "";
        }
    };
    return (_jsxs(Box, { sx: {
            display: "flex",
            alignItems: "center",
            gap: 2,
            flexWrap: "wrap",
        }, children: [_jsx(Box, { sx: { display: "flex", alignItems: "center", gap: 1 }, children: _jsx(TextField, { type: "date", label: "From", value: formatDateForInput(startDate), onChange: (e) => onStartDateChange(e.target.value), size: "small", sx: {
                        width: 150,
                        "& .MuiOutlinedInput-root": {
                            backgroundColor: "background.paper",
                            borderRadius: 1,
                        },
                        "& .MuiSvgIcon-root": {
                            color: "text.primary",
                        },
                    }, InputLabelProps: { shrink: true } }) }), _jsx(Box, { sx: { display: "flex", alignItems: "center", gap: 1 }, children: _jsx(TextField, { type: "date", label: "To", value: formatDateForInput(endDate), onChange: (e) => onEndDateChange(e.target.value), size: "small", sx: {
                        width: 150,
                        "& .MuiOutlinedInput-root": {
                            backgroundColor: "background.paper",
                            borderRadius: 1,
                        },
                        "& .MuiSvgIcon-root": {
                            color: "text.primary",
                        },
                    }, InputLabelProps: { shrink: true } }) }), _jsx(Box, { sx: { ml: "auto" }, children: _jsx(Button, { variant: "contained", color: "primary", startIcon: _jsx(GetAppIcon, {}), onClick: onExportPDF, disabled: loading, sx: { borderRadius: 1, textTransform: "none" }, children: "Download PDF" }) })] }));
};
