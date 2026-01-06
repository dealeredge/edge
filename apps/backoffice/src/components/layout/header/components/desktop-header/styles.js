import { badgeClasses } from "@mui/material/Badge";
export const styles = {
    appBar: {
        mt: 2.3,
    },
    title: {
        textTransform: "capitalize",
    },
    notificationBadge: {
        [`& .${badgeClasses.badge}`]: {
            top: 0,
            right: -4,
        },
    },
    userSection: {
        cursor: "pointer",
        borderRadius: "8px",
        padding: "4px 8px",
        "&:hover": {
            backgroundColor: "action.hover",
        },
    },
    avatar: {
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
        },
    },
};
