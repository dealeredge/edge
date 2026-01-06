export const styles = {
    drawerPlaceholder: {
        display: {
            xs: "none",
            md: "block",
        },
        transition: "width 0.3s ease",
    },
    navigation: {
        position: "fixed",
        zIndex: 1101,
        display: "flex",
    },
    temporaryDrawer: {
        display: {
            xs: "block",
            md: "none",
        },
        "& .MuiDrawer-paper": {
            backgroundColor: "#263238",
            color: "white",
        },
    },
    permanentDrawer: {
        display: { xs: "none", md: "block" },
        "& .MuiDrawer-paper": {
            overflow: "visible",
            transition: "width 200ms cubic-bezier(0.4, 0, 0.6, 1) 0ms",
            backgroundColor: "#263238",
            color: "white",
        },
    },
    headerPaper: {
        width: "100%",
        borderRadius: 0,
        position: "relative",
        backgroundColor: "#263238",
        padding: "24px 41px 24px 13px",
        display: "flex",
    },
    headerPaperCollapsed: {
        justifyContent: "center",
        paddingLeft: 0,
        paddingRight: 0,
    },
    headerPaperExpanded: {
        justifyContent: "center",
        paddingLeft: "16px",
        paddingRight: "8px",
    },
    chevronButton: {
        position: "absolute",
        right: -15,
        top: "50%",
        transform: "translateY(-50%)",
        backgroundColor: "primary.main",
        color: "primary.contrastText",
        borderRadius: "50%",
        width: 28,
        height: 28,
        zIndex: 9999,
        boxShadow: (theme) => theme.shadows[4],
        "&:hover": {
            backgroundColor: "primary.dark",
        },
    },
    drawerContent: {
        flexGrow: 1,
        overflowX: "hidden",
        overflowY: "auto",
        backgroundColor: "#263238",
    },
    menuList: {
        flexGrow: 1,
        backgroundColor: "#263238",
    },
    mobileDrawerBox: {
        height: 64,
        display: "flex",
        alignItems: "center",
        paddingLeft: "16px",
        fontSize: "14px",
        backgroundColor: "#263238",
        color: "white",
    },
    menuItemButton: {
        justifyContent: "center",
        color: "white",
        borderRadius: "8px",
        margin: "4px 12px",
        minHeight: 48,
        "&:hover": {
            backgroundColor: "rgba(255, 255, 255, 0.08)",
        },
        "&.Mui-selected": {
            backgroundColor: "rgba(255, 255, 255, 0.12)",
            color: "primary.main",
            "&:hover": {
                backgroundColor: "rgba(255, 255, 255, 0.16)",
            },
        },
    },
    menuItemButtonNested: {
        pl: 4,
        borderRadius: "8px",
        margin: "4px 12px",
        minHeight: 48,
    },
    menuItemButtonRegular: {
        pl: 2,
        borderRadius: "8px",
        margin: "4px 12px",
        minHeight: 48,
    },
    menuItemButtonWithChildren: {
        pl: 2,
        borderRadius: "8px",
        margin: "4px 12px",
        minHeight: 48,
    },
    menuItemIcon: {
        justifyContent: "center",
        minWidth: "24px",
        transition: "margin-right 0.3s",
        color: "white",
    },
    menuItemIconCollapsed: {
        marginRight: "0px",
    },
    menuItemIconExpanded: {
        marginRight: "12px",
    },
    menuItemText: {
        noWrap: true,
        fontSize: "14px",
        color: "white",
    },
    expandIcon: {
        color: "rgba(255, 255, 255, 0.7)",
    },
    selectedMenuItem: {
        color: "primary.main",
        backgroundColor: "rgba(255, 255, 255, 0.12)",
        borderRadius: "8px",
        margin: "4px 12px",
        "&:hover": {
            backgroundColor: "rgba(255, 255, 255, 0.16)",
        },
        "&.Mui-selected": {
            backgroundColor: "rgba(255, 255, 255, 0.12)",
            color: "primary.main",
            "&:hover": {
                backgroundColor: "rgba(255, 255, 255, 0.16)",
            },
        },
    },
    defaultMenuItem: {
        color: "white",
    },
    dashboardButton: {
        pl: 2,
        py: 1,
        justifyContent: "center",
        color: "white",
        borderRadius: "8px",
        margin: "4px 12px",
        minHeight: 48,
        "&:hover": {
            backgroundColor: "rgba(255, 255, 255, 0.08)",
        },
        "&.Mui-selected": {
            backgroundColor: "rgba(255, 255, 255, 0.12)",
            color: "primary.main",
            "&:hover": {
                backgroundColor: "rgba(255, 255, 255, 0.16)",
            },
        },
    },
    dashboardIcon: {
        justifyContent: "center",
        minWidth: "24px",
        transition: "margin-right 0.3s",
        color: "white",
        fontSize: "14px",
    },
    nestedMenuItem: {
        py: 1.25,
    },
    regularMenuItem: {
        py: 1,
    },
    // Footer styles
    footerContainer: {
        mt: "auto",
        backgroundColor: "#263238",
    },
    footerDivider: {
        borderColor: "rgba(255, 255, 255, 0.12)",
        mx: 2,
        my: 1,
    },
};
