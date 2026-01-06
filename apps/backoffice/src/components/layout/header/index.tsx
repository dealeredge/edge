import React from "react";

import Box from "@mui/material/Box";

import type { RefineThemedLayoutV2HeaderProps } from "@refinedev/mui";

import { DesktopHeader, MobileHeader } from "./components";

export const ThemedHeaderV2: React.FC<RefineThemedLayoutV2HeaderProps> = ({
  sticky,
}) => {
  return (
    <>
      {/* Mobile and tablet header (xs to md) */}
      <Box
        sx={{
          display: { xs: "block", md: "none" },
        }}
      >
        <MobileHeader sticky={sticky} />
      </Box>

      {/* Desktop header (md and up) */}
      <Box
        sx={{
          display: { xs: "none", md: "block" },
        }}
      >
        <DesktopHeader sticky={sticky} />
      </Box>
    </>
  );
};
