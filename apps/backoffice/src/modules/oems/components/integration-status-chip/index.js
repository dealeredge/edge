import { jsx as _jsx } from "react/jsx-runtime";
import { Chip, Tooltip, tooltipClasses } from "@mui/material";
const integrationStatusConfig = {
    true: {
        label: "Integrated",
        tooltip: "OEM brand is integrated and can sync data",
        sx: {
            backgroundColor: "#E8F5E9",
            color: "#2E7D32",
        },
    },
    false: {
        label: "Not Integrated",
        tooltip: "OEM brand is not integrated and cannot sync data",
        sx: {
            backgroundColor: "#F5F5F5",
            color: "#616161",
        },
    },
};
export const OEMBrandIntegrationStatusChip = ({ value, }) => {
    const config = integrationStatusConfig[value];
    return (_jsx(Tooltip, { title: config.tooltip, arrow: true, sx: {
            [`& .${tooltipClasses.arrow}`]: {
                color: "rgba(97, 97, 97, 0.9)",
            },
            [`& .${tooltipClasses.tooltip}`]: {
                textAlign: "center",
            },
        }, children: _jsx(Chip, { label: config.label, size: "small", sx: {
                fontWeight: 500,
                ...config.sx,
            } }) }));
};
