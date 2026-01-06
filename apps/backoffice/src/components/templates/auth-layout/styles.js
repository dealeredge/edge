export const styles = {
    container: {
        minHeight: "100vh",
        backgroundColor: "background.default",
        display: "flex",
    },
    leftPanel: {
        backgroundColor: (theme) => theme.palette.mode === "dark" ? theme.palette.grey[900] : "#263238",
        color: (theme) => theme.palette.mode === "dark" ? theme.palette.common.white : "white",
        flex: { xs: 0, md: "0 0 50%" },
        display: { xs: "none", md: "flex" },
        minHeight: "100vh",
        padding: 6,
    },
    leftPanelContent: {
        maxWidth: 400,
    },
    leftPanelContainer: {
        height: "100%",
        width: "100%",
        justifyContent: "space-between",
    },
    logoContainer: {
        padding: { xs: 2, md: 3 },
        "& svg, & img": {
            height: { xs: 40, md: 50 },
            width: "auto",
        },
    },
    carouselContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "flex-start",
        textAlign: "left",
        width: "100%",
        padding: { xs: 2, md: 3 },
    },
    carouselIcon: {
        marginBottom: "4px",
    },
    carouselIconSvg: {
        fontSize: 48,
        color: "rgba(255, 255, 255, 0.9)",
    },
    carouselTitle: {
        fontWeight: 700,
        color: "inherit",
        fontSize: "34px",
        lineHeight: 1.2,
        width: "100%",
        marginBottom: "4px",
    },
    carouselSubtitle: {
        fontSize: "16px",
        lineHeight: 1.6,
        color: "rgba(255, 255, 255, 0.85)",
        textAlign: "left",
        width: "100%",
    },
    dotsContainer: {
        justifyContent: "flex-start",
        padding: { xs: 2, md: 3 },
    },
    dot: {
        width: 12,
        height: 12,
        borderRadius: "50%",
        backgroundColor: "rgba(255, 255, 255, 0.3)",
        cursor: "pointer",
        transition: "all 0.3s ease",
        "&:hover": {
            backgroundColor: "rgba(255, 255, 255, 0.5)",
        },
    },
    activeDot: {
        backgroundColor: "rgba(255, 255, 255, 0.9)",
        "&:hover": {
            backgroundColor: "rgba(255, 255, 255, 1)",
        },
    },
    dotActive: {
        width: 12,
        height: 12,
        borderRadius: "50%",
        backgroundColor: "rgba(255, 255, 255, 0.9)",
        cursor: "pointer",
        transition: "all 0.3s ease",
        "&:hover": {
            backgroundColor: "rgba(255, 255, 255, 1)",
        },
    },
    leftPanelTitle: {
        fontWeight: 700,
        fontSize: { md: "2.5rem" },
        color: "inherit",
    },
    leftPanelSubtitle: {
        fontWeight: 600,
        lineHeight: 1.3,
        fontSize: { md: "1.5rem" },
        color: (theme) => theme.palette.mode === "dark"
            ? "rgba(255, 255, 255, 0.85)"
            : "rgba(255, 255, 255, 0.9)",
    },
    leftPanelDescription: {
        fontSize: "1.1rem",
        opacity: 0.85,
        lineHeight: 1.6,
        color: (theme) => theme.palette.mode === "dark"
            ? "rgba(255, 255, 255, 0.7)"
            : "rgba(255, 255, 255, 0.8)",
    },
    rightPanel: {
        flex: { xs: 1, md: "0 0 50%" },
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        paddingLeft: 10.5,
        paddingRight: 10.5,
        paddingTop: { xs: 2, md: 4 },
        paddingBottom: { xs: 2, md: 4 },
        minHeight: "100vh",
        backgroundColor: "background.default",
    },
    mobileHeader: {
        display: { xs: "block", md: "none" },
        textAlign: "center",
    },
    mobileHeaderTitle: {
        fontWeight: 700,
        color: "primary.main",
    },
    mobileHeaderDescription: {
        color: "text.secondary",
    },
    contentWrapper: {
        width: "100%",
        alignItems: "center",
        justifyContent: "center",
        flex: 1,
    },
    pageHeader: {
        textAlign: "left",
        marginBottom: 3,
    },
    title: {
        textAlign: "left",
        fontSize: "24px !important",
        fontWeight: 700,
        color: "primary.dark",
    },
    subtitle: {
        textAlign: "left",
        color: "text.secondary",
        fontSize: "16px",
        lineHeight: 1.5,
    },
    form: {
        width: "100%",
    },
    formCard: {
        borderRadius: 2,
        boxShadow: (theme) => theme.palette.mode === "dark"
            ? "0 4px 20px rgba(0, 0, 0, 0.3)"
            : "0 4px 20px rgba(0, 0, 0, 0.1)",
        backgroundColor: "background.paper",
        width: "100%",
    },
    cardContent: {
        padding: { xs: 3, md: 4 },
        "&:last-child": {
            paddingBottom: { xs: 3, md: 4 },
        },
    },
    submitButton: {
        fontSize: "1rem",
        fontWeight: 600,
        textTransform: "none",
        marginTop: 2,
    },
    authLink: {
        fontSize: "14px",
        fontWeight: 500,
        textDecoration: "none",
        color: "primary.main",
        "&:hover": {
            textDecoration: "underline",
            opacity: 0.8,
        },
    },
    divider: {
        marginY: 3,
        borderColor: "divider",
        opacity: (theme) => (theme.palette.mode === "dark" ? 0.3 : 1),
    },
    sectionTitle: {
        fontSize: "1.125rem",
        fontWeight: 600,
        color: "text.primary",
        marginBottom: 0.5,
    },
    sectionDescription: {
        fontSize: "0.875rem",
        color: "text.secondary",
        lineHeight: 1.5,
        marginBottom: 2,
    },
    linkContainer: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        marginTop: 2,
    },
    // Estilos específicos para validación y errores
    errorText: {
        color: "error.main",
        fontSize: "0.75rem",
        marginTop: 0.5,
    },
    // Estilos para campos de input en dark mode
    textField: {
        "& .MuiOutlinedInput-root": {
            backgroundColor: (theme) => theme.palette.mode === "dark"
                ? "rgba(255, 255, 255, 0.05)"
                : "transparent",
            "& fieldset": {
                borderColor: (theme) => theme.palette.mode === "dark"
                    ? "rgba(255, 255, 255, 0.23)"
                    : "rgba(0, 0, 0, 0.23)",
            },
            "&:hover fieldset": {
                borderColor: (theme) => theme.palette.mode === "dark"
                    ? "rgba(255, 255, 255, 0.4)"
                    : "rgba(0, 0, 0, 0.87)",
            },
            "&.Mui-focused fieldset": {
                borderColor: "primary.main",
            },
        },
        "& .MuiInputLabel-root": {
            color: "text.secondary",
            "&.Mui-focused": {
                color: "primary.main",
            },
        },
        "& .MuiFormHelperText-root": {
            color: (theme) => theme.palette.mode === "dark"
                ? "rgba(255, 255, 255, 0.7)"
                : "rgba(0, 0, 0, 0.6)",
            "&.Mui-error": {
                color: "error.main",
            },
        },
    },
};
