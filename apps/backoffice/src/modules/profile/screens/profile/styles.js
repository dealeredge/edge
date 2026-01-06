export const styles = {
    container: {
        margin: "0 auto",
    },
    loadingContainer: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: 400,
    },
    pageTitle: {
        marginBottom: 3,
        fontWeight: 600,
        color: "text.primary",
    },
    card: {
        backgroundColor: "background.paper",
        borderRadius: 2,
        boxShadow: "0 2px 4px rgba(0, 0, 0, 0.08)",
        border: "1px solid",
        borderColor: "divider",
        width: "100%",
    },
    cardContent: {
        padding: 3,
        "&:last-child": {
            paddingBottom: 3,
        },
    },
    profileHeader: {
        display: "flex",
        alignItems: { xs: "center", sm: "center" },
        gap: 3,
        marginBottom: 2,
        flexDirection: { xs: "column", sm: "row" },
    },
    avatarSection: {
        position: "relative",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
    },
    avatar: {
        width: 120,
        height: 120,
        fontSize: "2rem",
        fontWeight: 600,
        backgroundColor: "primary.main",
        color: "primary.contrastText",
        border: "4px solid",
        borderColor: "background.paper",
        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
    },
    avatarUploadButton: {
        position: "absolute",
        bottom: 8,
        right: 8,
        backgroundColor: "primary.main",
        color: "white",
        "&:hover": {
            backgroundColor: "primary.dark",
        },
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.2)",
    },
    profileInfo: {
        flex: 1,
        display: "flex",
        flexDirection: "column",
        gap: 2,
        width: { xs: "100%", sm: "auto" },
    },
    userName: {
        fontWeight: 700,
        color: "text.primary",
        marginBottom: 1,
    },
    bioField: {
        "& .MuiInput-underline:before": {
            borderBottom: "1px solid rgba(0, 0, 0, 0.12)",
        },
        "& .MuiInput-underline:hover:before": {
            borderBottom: "1px solid rgba(0, 0, 0, 0.42)",
        },
        "& .MuiInput-underline:after": {
            borderBottom: "2px solid",
            borderColor: "primary.main",
        },
        "& .MuiInputBase-input": {
            fontSize: "1.1rem",
            color: "text.secondary",
            fontStyle: "italic",
        },
    },
    roleInfo: {
        display: "flex",
        alignItems: "center",
        gap: 1,
        flexWrap: "wrap",
    },
    roleField: {
        "& .MuiOutlinedInput-root": {
            backgroundColor: "background.default",
            borderRadius: 1,
            "& fieldset": {
                borderColor: "divider",
            },
            "&:hover fieldset": {
                borderColor: "primary.main",
            },
        },
    },
    companyField: {
        "& .MuiOutlinedInput-root": {
            backgroundColor: "background.default",
            borderRadius: 1,
            "& fieldset": {
                borderColor: "divider",
            },
            "&:hover fieldset": {
                borderColor: "primary.main",
            },
        },
    },
    phoneField: {
        maxWidth: 300,
        "& .MuiOutlinedInput-root": {
            backgroundColor: "background.default",
            borderRadius: 1,
            "& fieldset": {
                borderColor: "divider",
            },
            "&:hover fieldset": {
                borderColor: "primary.main",
            },
        },
    },
    section: {
        marginTop: 3,
        marginBottom: 2,
    },
    sectionTitle: {
        fontWeight: 600,
        color: "text.primary",
        marginBottom: 2,
    },
    textField: {
        "& .MuiOutlinedInput-root": {
            backgroundColor: "background.default",
            borderRadius: 1,
            "& fieldset": {
                borderColor: "divider",
            },
            "&:hover fieldset": {
                borderColor: "primary.main",
            },
            "&.Mui-focused fieldset": {
                borderColor: "primary.main",
            },
        },
    },
    switchLabel: {
        "& .MuiFormControlLabel-label": {
            fontSize: "1rem",
            color: "text.primary",
            fontWeight: 500,
        },
        "& .MuiSwitch-root": {
            marginRight: 1,
        },
        justifyContent: "space-between",
        marginLeft: 0,
        marginRight: 0,
        width: "100%",
    },
    actionButtons: {
        display: "flex",
        justifyContent: "flex-end",
        gap: 2,
        marginTop: 2,
        flexDirection: { xs: "column", sm: "row" },
    },
    cancelButton: {
        borderRadius: 1,
        textTransform: "none",
        fontWeight: 500,
        paddingX: 3,
        paddingY: 1.5,
        borderColor: "divider",
        color: "text.secondary",
        "&:hover": {
            borderColor: "text.secondary",
            backgroundColor: "action.hover",
        },
    },
    saveButton: {
        borderRadius: 1,
        textTransform: "none",
        fontWeight: 600,
        paddingX: 4,
        paddingY: 1.5,
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)",
        "&:hover": {
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)",
        },
        "&:disabled": {
            backgroundColor: "action.disabledBackground",
            color: "action.disabled",
        },
    },
};
