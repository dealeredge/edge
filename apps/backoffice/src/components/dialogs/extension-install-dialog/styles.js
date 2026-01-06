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
    dialogActions: {
        px: 2,
        py: 1.5,
        gap: 1,
        justifyContent: "flex-end",
    },
    titleIcon: {
        display: "flex",
        alignItems: "center",
        gap: 1.5,
    },
    statusContainer: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 2,
        py: 2,
    },
    browserChip: {
        mb: 2,
    },
    checkingContainer: {
        display: "flex",
        alignItems: "center",
        gap: 2,
        mb: 2,
    },
};
