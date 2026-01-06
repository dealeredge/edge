export const styles = {
    dialog: {
        borderRadius: 1,
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.12)",
    },
    dialogTitle: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        pb: 1.5,
        px: 2,
    },
    titleContainer: {
        display: "flex",
        alignItems: "center",
        gap: 1.5,
    },
    titleIcon: {
        color: "error.main",
        fontSize: "1.5rem",
    },
    closeButton: {
        color: "text.secondary",
        "&:hover": {
            color: "text.primary",
        },
    },
    dialogContent: {
        px: 2,
        py: 2,
    },
    message: {
        mb: 1.5,
        color: "text.primary",
    },
    submessage: {
        color: "text.secondary",
    },
    dialogActions: {
        px: 2,
        py: 1.5,
        gap: 1,
        justifyContent: "flex-end",
    },
};
