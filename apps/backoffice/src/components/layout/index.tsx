import React from "react";

import type { BoxProps } from "@mui/material";
import Box from "@mui/material/Box";

import { ThemedLayoutContextProvider } from "@refinedev/mui";
import type { RefineThemedLayoutV2Props } from "@refinedev/mui";

import { ThemedHeaderV2 as DefaultHeader } from "./header";
import { ThemedSiderV2 as DefaultSider } from "./sider";

interface ExtendedRefineThemedLayoutV2Props extends RefineThemedLayoutV2Props {
  /**
   * Additional properties for the children box.
   * This type includes all properties of BoxProps, including 'sx'.
   */
  childrenBoxProps?: BoxProps;

  /**
   * Additional properties for the container box.
   * This type includes all properties of BoxProps, including 'sx'.
   */
  containerBoxProps?: BoxProps;
}

/**
 * ThemedLayoutV2 is a component that provides a themed layout for the application.
 * It includes a header, a sider, and a main content area.
 *
 * @param {ExtendedRefineThemedLayoutV2Props} props - The auto injected props for the component.
 * @returns {React.FC<ExtendedRefineThemedLayoutV2Props>} The themed layout component.
 */
export const ThemedLayoutV2: React.FC<ExtendedRefineThemedLayoutV2Props> = ({
  Sider,
  Header,
  Title,
  Footer,
  OffLayoutArea,
  children,
  initialSiderCollapsed,
  onSiderCollapsed,
  childrenBoxProps = {},
  containerBoxProps = {},
}) => {
  const SiderToRender = Sider ?? DefaultSider;
  const HeaderToRender = Header ?? DefaultHeader;

  const { sx: childrenSx, ...restChildrenProps } = childrenBoxProps;
  const { sx: containerSx, ...restContainerProps } = containerBoxProps;

  return (
    <ThemedLayoutContextProvider
      initialSiderCollapsed={initialSiderCollapsed}
      onSiderCollapsed={onSiderCollapsed}
    >
      <Box sx={{ ...styles.container, ...containerSx }} {...restContainerProps}>
        <SiderToRender Title={Title} />
        <Box sx={styles.contentWrapper}>
          <HeaderToRender />
          <Box
            component="main"
            sx={{ ...styles.mainContent, ...childrenSx }}
            {...restChildrenProps}
          >
            {children}
          </Box>
          {Footer && <Footer />}
        </Box>
        {OffLayoutArea && <OffLayoutArea />}
      </Box>
    </ThemedLayoutContextProvider>
  );
};

const styles = {
  container: {
    display: "flex",
    flexDirection: "row" as const,
    minHeight: "100vh",
  },
  contentWrapper: {
    display: "flex",
    flexDirection: "column" as const,
    flex: 1,
    minWidth: "1px",
    minHeight: "1px",
  },
  mainContent: {
    p: { xs: 1, md: 2, lg: 3 },
    flexGrow: 1,
    bgcolor: (theme: any) => theme.palette.background.default,
  },
};
