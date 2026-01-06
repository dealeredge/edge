export const styles = {
    dialog: {
        borderRadius: 1,
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.12)",
        height: "70vh",
        maxHeight: "800px",
        display: "flex",
        flexDirection: "column",
    },
    dialogTitle: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        pb: 1.5,
        px: 2,
        flexShrink: 0,
    },
    closeButton: {
        color: "text.secondary",
        "&:hover": {
            color: "text.primary",
        },
    },
    dialogContent: {
        px: 0,
        py: 0,
        flex: 1,
        overflow: "auto",
        display: "flex",
        flexDirection: "column",
    },
    dialogActions: {
        px: 2,
        py: 1.5,
        gap: 1,
        justifyContent: "flex-end",
        flexShrink: 0,
    },
};
