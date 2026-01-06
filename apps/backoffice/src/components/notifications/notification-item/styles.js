export const styles = {
    listItem: {
        cursor: "pointer",
        borderRadius: 1,
        mb: 0.5,
        transition: "all 0.2s ease-in-out",
        "&:hover": {
            bgcolor: "action.hover",
        },
        alignItems: "flex-start",
        py: 1.5,
        px: 2,
    },
    unreadItem: {
        bgcolor: "primary.50",
        "&:hover": {
            bgcolor: "primary.100",
        },
    },
    readItem: {
        bgcolor: "transparent",
    },
    iconContainer: {
        mt: 0.5,
        minWidth: "auto",
        mr: 2,
    },
    headerContainer: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        mb: 0.5,
    },
    title: {
        fontWeight: 500,
        fontSize: "0.9rem",
        flex: 1,
    },
    unreadTitle: {
        fontWeight: 600,
    },
    newChip: {
        height: "20px",
        fontSize: "0.7rem",
        fontWeight: 600,
        ml: 1,
    },
    description: {
        fontSize: "0.8rem",
        lineHeight: 1.4,
        mb: 0.5,
        display: "-webkit-box",
        WebkitLineClamp: 2,
        WebkitBoxOrient: "vertical",
        overflow: "hidden",
    },
    timestamp: {
        fontSize: "0.7rem",
        opacity: 0.8,
    },
    moreButton: {
        mt: 0.5,
        opacity: 0.6,
        "&:hover": {
            opacity: 1,
        },
    },
};
