export const styles = {
    form: {
        p: 2,
        gap: 3,
        display: "flex",
        flexDirection: "column",
    },
    field: {
        margin: 0,
        "& .MuiOutlinedInput-root": {
            borderRadius: 1,
        },
    },
    select: {
        "& .MuiOutlinedInput-root": {
            borderRadius: 1,
        },
    },
    actions: {
        mt: 2,
        display: "flex",
        justifyContent: "flex-end",
        gap: 2,
    },
    submitButton: {
        minWidth: 140,
        borderRadius: 1,
        textTransform: "none",
        fontWeight: 600,
        py: 1.5,
    },
    cancelButton: {
        borderRadius: 1,
        textTransform: "none",
        fontWeight: 600,
        py: 1.5,
    },
};
