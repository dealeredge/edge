export const styles = {
    container: {
        textAlign: "center",
        margin: "0 auto",
        py: 2,
    },
    iconContainer: {
        display: "flex",
        justifyContent: "center",
        mb: 1,
    },
    successIcon: {
        fontSize: 64,
        color: "success.main",
    },
    messageContainer: {
        textAlign: "center",
    },
    title: {
        fontWeight: 600,
        color: "text.primary",
        mb: 1,
    },
    subtitle: {
        color: "text.secondary",
        lineHeight: 1.6,
    },
    nextStepsContainer: {
        backgroundColor: (theme) => theme.palette.mode === "dark"
            ? "rgba(255, 255, 255, 0.02)"
            : "rgba(0, 0, 0, 0.02)",
        borderRadius: 2,
        p: 3,
        textAlign: "left",
    },
    nextStepsTitle: {
        fontWeight: 600,
        color: "text.primary",
        textAlign: "center",
    },
    stepItem: {
        display: "flex",
        alignItems: "flex-start",
        gap: 2,
    },
    stepIcon: {
        fontSize: 20,
        color: "primary.main",
        mt: 0.25,
    },
    stepNumber: {
        width: 20,
        height: 20,
        borderRadius: "50%",
        backgroundColor: "primary.main",
        color: "primary.contrastText",
        fontSize: 12,
        fontWeight: 600,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        mt: 0.125,
        flexShrink: 0,
    },
    stepText: {
        color: "text.secondary",
        lineHeight: 1.5,
        flex: 1,
    },
    actionsContainer: {
        pt: 1,
    },
    primaryButton: {
        fontWeight: 600,
        textTransform: "none",
    },
    helpText: {
        color: "text.secondary",
        textAlign: "center",
    },
    supportLink: {
        color: "primary.main",
        textDecoration: "none",
        fontWeight: 500,
        "&:hover": {
            textDecoration: "underline",
        },
    },
};
