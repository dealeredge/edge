export const styles = {
    container: {
        display: "flex",
        gap: 1,
        justifyContent: "flex-end",
    },
    editButton: {
        color: "text.secondary",
        "&:hover": {
            color: "primary.main",
        },
    },
    deleteButton: {
        color: "error.main",
        "&:hover": {
            color: "error.dark",
        },
    },
};
