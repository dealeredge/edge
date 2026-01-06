import { jsx as _jsx } from "react/jsx-runtime";
import Box from "@mui/material/Box";
import { styles } from "./styles";
const Logo = ({ collapsed = false }) => (_jsx(Box, { sx: collapsed ? styles.containerCollapsed : styles.container, children: _jsx("img", { alt: "Logo", src: collapsed ? "/logo-collapsed.png" : "/logo.png", style: collapsed ? styles.imageCollapsed : styles.image }) }));
export default Logo;
