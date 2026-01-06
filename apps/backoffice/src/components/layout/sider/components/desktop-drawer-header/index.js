import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import ChevronLeft from "@mui/icons-material/ChevronLeft";
import ChevronRight from "@mui/icons-material/ChevronRight";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Logo from "../../../logo";
import { styles } from "../../styles";
export const DesktopDrawerHeader = ({ isCollapsed, onToggleCollapsed, }) => (_jsxs(Paper, { elevation: 0, sx: {
        ...styles.headerPaper,
        ...(isCollapsed
            ? styles.headerPaperCollapsed
            : styles.headerPaperExpanded),
    }, children: [_jsx(Logo, { collapsed: isCollapsed }), _jsx(IconButton, { size: "small", onClick: onToggleCollapsed, sx: styles.chevronButton, children: isCollapsed ? _jsx(ChevronRight, {}) : _jsx(ChevronLeft, {}) })] }));
