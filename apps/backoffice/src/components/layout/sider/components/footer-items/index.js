import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Article, Help, Security } from "@mui/icons-material";
import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Tooltip from "@mui/material/Tooltip";
import { styles } from "../../styles";
import { getIconStyles } from "../../utils";
import { VersionIndicator } from "../version-indicator";
export const FooterItems = ({ isCollapsed, supportEmail = import.meta.env.VITE_SUPPORT_EMAIL || "support@dealeredge.io", termsUrl = import.meta.env.VITE_TERMS_URL || "https://dealeredge.io/terms", privacyUrl = import.meta.env.VITE_PRIVACY_URL ||
    "https://dealeredge.io/privacy", }) => (_jsxs(Box, { sx: styles.footerContainer, children: [_jsx(Divider, { sx: styles.footerDivider }), _jsxs(List, { disablePadding: true, children: [_jsx(Tooltip, { title: "Support", placement: "right", disableHoverListener: !isCollapsed, arrow: true, children: _jsxs(ListItemButton, { component: "a", href: `mailto:${supportEmail}`, sx: [
                            styles.menuItemButton,
                            styles.menuItemButtonRegular,
                            styles.defaultMenuItem,
                        ], children: [_jsx(ListItemIcon, { sx: getIconStyles(isCollapsed), children: _jsx(Help, {}) }), _jsx(ListItemText, { primary: "Support", slotProps: {
                                    primary: styles.menuItemText,
                                } })] }) }), _jsx(Tooltip, { title: "Terms & Conditions", placement: "right", disableHoverListener: !isCollapsed, arrow: true, children: _jsxs(ListItemButton, { component: "a", href: termsUrl, target: "_blank", rel: "noopener noreferrer", sx: [
                            styles.menuItemButton,
                            styles.menuItemButtonRegular,
                            styles.defaultMenuItem,
                        ], children: [_jsx(ListItemIcon, { sx: getIconStyles(isCollapsed), children: _jsx(Article, {}) }), _jsx(ListItemText, { primary: "Terms & conditions", slotProps: {
                                    primary: styles.menuItemText,
                                } })] }) }), _jsx(Tooltip, { title: "Privacy Policy", placement: "right", disableHoverListener: !isCollapsed, arrow: true, children: _jsxs(ListItemButton, { component: "a", href: privacyUrl, target: "_blank", rel: "noopener noreferrer", sx: [
                            styles.menuItemButton,
                            styles.menuItemButtonRegular,
                            styles.defaultMenuItem,
                        ], children: [_jsx(ListItemIcon, { sx: getIconStyles(isCollapsed), children: _jsx(Security, {}) }), _jsx(ListItemText, { primary: "Privacy policy", slotProps: {
                                    primary: styles.menuItemText,
                                } })] }) })] }), _jsx(Divider, { sx: styles.footerDivider }), _jsx(List, { disablePadding: true, children: _jsx(VersionIndicator, { isCollapsed: isCollapsed }) })] }));
