export const styles = {
    container: {
        position: "fixed",
        bottom: 24,
        right: 24,
        width: {
            xs: 300,
            sm: 400,
        },
        zIndex: 9999,
    },
    notification: {
        display: "flex",
        alignItems: "flex-start",
        gap: 2,
        backgroundColor: "#F5FBF6",
        padding: 2,
        borderRadius: 1,
        boxShadow: "0px 4px 6px -2px rgba(0, 0, 0, 0.05), 0px 10px 15px -3px rgba(0, 0, 0, 0.1)",
        border: "1px solid",
        borderColor: "success.light",
    },
    iconWrapper: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#22C55E",
    },
    content: {
        flex: 1,
        textAlign: "right",
    },
    title: {
        fontWeight: 600,
        color: "text.primary",
        marginBottom: 0.5,
        textAlign: "right",
    },
    message: {
        color: "text.primary",
        textAlign: "right",
    },
    closeButton: {
        padding: 0.5,
        minWidth: "auto",
        color: "text.secondary",
        "&:hover": {
            backgroundColor: "transparent",
            color: "text.primary",
        },
    },
    undoableNotification: {
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-end",
        gap: 2,
        width: "100%",
    },
    undoButton: {
        color: "primary.main",
        fontWeight: "bold",
        textTransform: "none",
    },
    notificationContainer: {
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-end",
        gap: 1.5,
        padding: "4px 0",
    },
    notificationIcon: {
        color: "#fff",
        fontSize: "1.5rem",
    },
    notificationMessage: {
        color: "#fff",
        fontWeight: 500,
        textAlign: "right",
    },
};
// Add these styles to your global CSS or create a new CSS file and import it
const cssStyles = `
  .Toastify__toast-container {
    padding: 4px !important;
    min-width: 400px !important;
  }

  .Toastify__toast {
    padding: 0 !important;
    background: transparent !important;
    box-shadow: none !important;
    margin-bottom: 8px !important;
  }

  .Toastify__toast-body {
    padding: 0 !important;
    margin: 0 !important;
    text-align: right !important;
  }

  .Toastify__toast-icon {
    display: none !important;
  }

  .Toastify__toast-body > div:last-child {
    flex: 1 !important;
    padding: 0 !important;
    text-align: right !important;
  }

  .progress-toast {
    background-color: #fff !important;
    color: rgba(0, 0, 0, 0.87) !important;
    box-shadow: 0px 3px 5px -1px rgba(0,0,0,0.2),
                0px 6px 10px 0px rgba(0,0,0,0.14),
                0px 1px 18px 0px rgba(0,0,0,0.12) !important;
  }

  .Toastify__close-button {
    display: none !important;
  }
`;
// Create and append style element
if (typeof document !== "undefined") {
    const style = document.createElement("style");
    style.textContent = cssStyles;
    document.head.appendChild(style);
}
