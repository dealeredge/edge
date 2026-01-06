import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Box from "@mui/material/Box";
import { ThemedLayoutContextProvider } from "@refinedev/mui";
import { ThemedHeaderV2 as DefaultHeader } from "./header";
import { ThemedSiderV2 as DefaultSider } from "./sider";
/**
 * ThemedLayoutV2 is a component that provides a themed layout for the application.
 * It includes a header, a sider, and a main content area.
 *
 * @param {ExtendedRefineThemedLayoutV2Props} props - The auto injected props for the component.
 * @returns {React.FC<ExtendedRefineThemedLayoutV2Props>} The themed layout component.
 */
export const ThemedLayoutV2 = ({ Sider, Header, Title, Footer, OffLayoutArea, children, initialSiderCollapsed, onSiderCollapsed, childrenBoxProps = {}, containerBoxProps = {}, }) => {
    const SiderToRender = Sider ?? DefaultSider;
    const HeaderToRender = Header ?? DefaultHeader;
    const { sx: childrenSx, ...restChildrenProps } = childrenBoxProps;
    const { sx: containerSx, ...restContainerProps } = containerBoxProps;
    return (_jsx(ThemedLayoutContextProvider, { initialSiderCollapsed: initialSiderCollapsed, onSiderCollapsed: onSiderCollapsed, children: _jsxs(Box, { sx: { ...styles.container, ...containerSx }, ...restContainerProps, children: [_jsx(SiderToRender, { Title: Title }), _jsxs(Box, { sx: styles.contentWrapper, children: [_jsx(HeaderToRender, {}), _jsx(Box, { component: "main", sx: { ...styles.mainContent, ...childrenSx }, ...restChildrenProps, children: children }), Footer && _jsx(Footer, {})] }), OffLayoutArea && _jsx(OffLayoutArea, {})] }) }));
};
const styles = {
    container: {
        display: "flex",
        flexDirection: "row",
        minHeight: "100vh",
    },
    contentWrapper: {
        display: "flex",
        flexDirection: "column",
        flex: 1,
        minWidth: "1px",
        minHeight: "1px",
    },
    mainContent: {
        p: { xs: 1, md: 2, lg: 3 },
        flexGrow: 1,
        bgcolor: (theme) => theme.palette.background.default,
    },
};
