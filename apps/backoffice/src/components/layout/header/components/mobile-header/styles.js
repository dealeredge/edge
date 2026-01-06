export const styles = {
    appBar: {
        mt: 2.3,
    },
    hamburgerButton: {
        mr: 2,
        color: "text.primary",
    },
    title: {
        flexGrow: 1,
        textTransform: "capitalize",
        fontSize: {
            xs: "1.1rem",
            sm: "1.25rem",
        },
        fontWeight: 500,
    },
    avatarButton: {
        p: 0.5,
    },
    avatar: {
        width: {
            xs: 32,
            sm: 36,
        },
        height: {
            xs: 32,
            sm: 36,
        },
        bgcolor: (theme) => theme.palette.mode === "dark"
            ? "rgba(255, 255, 255, 1)"
            : "rgba(38, 50, 56, 1)",
    },
    menuPaper: {
        mt: 1.5,
        minWidth: 200,
        "& .MuiMenuItem-root": {
            borderRadius: "6px",
            margin: "2px 6px",
            py: 1.5,
        },
        "& .MuiListItemIcon-root": {
            minWidth: "36px",
        },
    },
};
