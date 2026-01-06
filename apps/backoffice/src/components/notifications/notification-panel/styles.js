export const styles = {
    paper: {
        width: 380,
        maxHeight: 600,
        overflow: "hidden",
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.12)",
        borderRadius: 2,
    },
    container: {
        display: "flex",
        flexDirection: "column",
        height: "100%",
    },
    header: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        p: 2,
        pb: 1.5,
    },
    title: {
        fontSize: "1.1rem",
        fontWeight: 600,
    },
    markAllButton: {
        fontSize: "0.75rem",
        textTransform: "none",
        minWidth: "auto",
    },
    tabsContainer: {
        px: 2,
    },
    tabs: {
        minHeight: "36px",
        "& .MuiTabs-indicator": {
            height: 2,
        },
    },
    tab: {
        minHeight: "36px",
        fontSize: "0.875rem",
        textTransform: "none",
        fontWeight: 500,
        px: 2,
    },
    content: {
        flex: 1,
        overflow: "auto",
        maxHeight: 400,
    },
    loadingContainer: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        py: 4,
    },
    errorAlert: {
        m: 2,
        fontSize: "0.875rem",
    },
    emptyContainer: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        py: 4,
        px: 2,
    },
    list: {
        py: 0,
    },
    footer: {
        p: 1.5,
        pt: 1,
    },
    viewAllButton: {
        fontSize: "0.875rem",
        textTransform: "none",
        color: "primary.main",
    },
};
