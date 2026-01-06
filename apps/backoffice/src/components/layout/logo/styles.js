export const styles = {
    container: {
        alignItems: "center",
        display: "flex",
        justifyContent: "center",
        height: 51,
        width: 200,
        transition: "width 200ms cubic-bezier(0.4, 0, 0.6, 1)",
    },
    containerCollapsed: {
        alignItems: "center",
        display: "flex",
        justifyContent: "center",
        height: 51,
        width: 56,
        transition: "width 200ms cubic-bezier(0.4, 0, 0.6, 1)",
    },
    image: {
        maxHeight: 51,
        maxWidth: "100%",
        objectFit: "contain",
        transition: "all 200ms cubic-bezier(0.4, 0, 0.6, 1)",
    },
    imageCollapsed: {
        maxHeight: 40,
        maxWidth: "100%",
        objectFit: "contain",
        transition: "all 200ms cubic-bezier(0.4, 0, 0.6, 1)",
    },
};
