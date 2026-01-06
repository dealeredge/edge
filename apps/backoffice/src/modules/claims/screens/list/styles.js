export const styles = {
    searchBox: {
        mb: 2,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
    },
    searchField: {
        "& .MuiOutlinedInput-root": {
            backgroundColor: "background.paper",
            borderRadius: 1,
        },
    },
    filterInput: {
        "& .MuiOutlinedInput-root": {
            backgroundColor: "background.paper",
            borderRadius: 1,
        },
    },
    newDealershipButton: {
        borderRadius: 1,
        textTransform: "none",
    },
    dataGrid: {
        backgroundColor: "background.paper",
        boxShadow: "none",
        width: "100%",
        "& .MuiDataGrid-root": {
            border: "none",
            outline: "none",
            WebkitFontSmoothing: "auto",
            "& .MuiDataGrid-withBorderColor": {
                borderColor: "transparent",
            },
        },
        "& .MuiDataGrid-cell": {
            borderBottom: "1px solid rgba(224, 224, 224, 0.4)",
            padding: "12px 16px",
            display: "flex",
            alignItems: "center",
        },
        "& .MuiDataGrid-columnHeaders": {
            borderBottom: "1px solid rgba(224, 224, 224, 0.4)",
            backgroundColor: "background.paper",
            "& .MuiDataGrid-columnHeader": {
                padding: "12px 16px",
                "&:focus": {
                    outline: "none",
                },
                "&:focus-within": {
                    outline: "none",
                },
            },
        },
        "& .MuiDataGrid-row": {
            "&:hover": {
                backgroundColor: "action.hover",
            },
        },
        "& .MuiDataGrid-footerContainer": {
            borderTop: "1px solid rgba(224, 224, 224, 0.4)",
        },
    },
    actionButton: {
        textTransform: "none",
        minWidth: "60px",
    },
    avatarStack: {
        display: "flex",
        alignItems: "center",
        "& .MuiAvatar-root": {
            border: "2px solid #fff",
            marginLeft: "-8px",
            backgroundColor: "primary.light",
        },
    },
};
