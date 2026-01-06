export const components = {
    MuiDataGrid: {
        defaultProps: {
            containerBackground: "#23272F",
            columnHeaderHeight: 36,
            rowHeight: 56,
        },
    },
    MuiButton: {
        defaultProps: {
            disableElevation: true,
        },
        styleOverrides: {
            root: {
                height: "40px",
                minHeight: "40px",
                boxShadow: "none",
                textTransform: "none", // Ensure button text is never capitalized
                "&:hover": {
                    boxShadow: "none",
                },
                "&:active": {
                    boxShadow: "none",
                },
                "&:focus": {
                    boxShadow: "none",
                },
                "&.Mui-disabled": {
                    boxShadow: "none",
                },
            },
        },
    },
};
