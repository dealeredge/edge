import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import { Box, IconButton, Stack, Typography, Tooltip } from "@mui/material";
import { useNotification } from "@refinedev/core";
export const DealershipContact = ({ value }) => {
    const { open: openNotification } = useNotification();
    if (!value)
        return _jsx(_Fragment, { children: "-" });
    const handleCopyContact = () => {
        const contactInfo = `${value.firstName} ${value.lastName}${value.email ? `\nEmail: ${value.email}` : ""}${value.phoneNumber ? `\nPhone: ${value.phoneNumber}` : ""}`;
        navigator.clipboard.writeText(contactInfo).then(() => {
            openNotification?.({
                type: "success",
                message: "Contact information copied",
                description: "The admin's contact information has been copied to your clipboard",
            });
        });
    };
    return (_jsxs(Box, { sx: {
            width: "100%",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            minWidth: 0, // This prevents flex items from overflowing
        }, children: [_jsx(Typography, { variant: "body2", sx: {
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    flex: 1,
                }, children: `${value.firstName} ${value.lastName}` }), _jsxs(Stack, { direction: "row", spacing: 0.5, sx: {
                    ml: 1,
                    flexShrink: 0, // Prevents the buttons from shrinking
                }, children: [value.email && (_jsx(Tooltip, { title: "Send email to administrator", arrow: true, children: _jsx(IconButton, { size: "small", component: "a", href: `mailto:${value.email}`, target: "_blank", rel: "noopener noreferrer", "aria-label": `Email ${value.firstName} ${value.lastName}`, children: _jsx(EmailIcon, { fontSize: "small", color: "action" }) }) })), value.phoneNumber && (_jsx(Tooltip, { title: "Call administrator", arrow: true, children: _jsx(IconButton, { size: "small", component: "a", href: `tel:${value.phoneNumber}`, target: "_blank", rel: "noopener noreferrer", "aria-label": `Call ${value.firstName} ${value.lastName}`, children: _jsx(PhoneIcon, { fontSize: "small", color: "action" }) }) })), _jsx(Tooltip, { title: "Copy contact information", arrow: true, children: _jsx(IconButton, { size: "small", onClick: handleCopyContact, "aria-label": `Copy contact information for ${value.firstName} ${value.lastName}`, children: _jsx(ContentCopyIcon, { fontSize: "small", color: "action" }) }) })] })] }));
};
