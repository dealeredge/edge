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
    helpText: {
        mb: 2,
    },
    inputContainer: {
        display: "flex",
        flexDirection: "column",
        gap: 1,
        mb: 1,
        minHeight: 56,
        border: "1px solid #e0e0e0",
        borderRadius: 1,
        px: 1,
        py: 0.5,
    },
    chipsContainer: {
        display: "flex",
        flexWrap: "nowrap",
        overflowX: "auto",
        overflowY: "hidden",
        WebkitOverflowScrolling: "touch",
        alignItems: "center",
        gap: 1,
        minHeight: 36,
        px: 0.5,
        py: 1,
        scrollbarGutter: "stable both-edges",
        "&:focus-visible": {
            outline: "none",
            boxShadow: (theme) => `0 0 0 2px ${theme.palette.primary.main}33`,
            borderRadius: 1,
        },
    },
    chip: {
        m: 0.25,
        flex: "0 0 auto",
    },
    inputField: {
        minWidth: 120,
        width: "100%",
    },
    errorText: {
        mt: 0.5,
    },
    dialogActions: {
        px: 2,
        py: 1.5,
        gap: 1,
        justifyContent: "flex-end",
    },
};
