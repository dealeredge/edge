import React from "react";

import Box from "@mui/material/Box";

import { styles } from "./styles";

interface LogoProps {
  collapsed?: boolean;
}

const Logo: React.FC<LogoProps> = ({ collapsed = false }) => (
  <Box sx={collapsed ? styles.containerCollapsed : styles.container}>
    <img
      alt="Logo"
      src={collapsed ? "/logo-collapsed.png" : "/logo.png"}
      style={collapsed ? styles.imageCollapsed : styles.image}
    />
  </Box>
);

export default Logo;
