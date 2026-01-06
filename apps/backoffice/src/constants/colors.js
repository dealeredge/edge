/**
 * Unified color system for consistent styling across the application
 * These colors should be used for claims status, analytics charts, and all related components
 */
export const STATUS_COLORS = {
    PENDING: {
        main: "#6b7280", // Grey
        bg: "#f9fafb", // Light grey background
    },
    REJECTION_RISK: {
        main: "#f59e0b", // Amber
        bg: "#fef3c7", // Light amber background
    },
    READY_TO_SEND: {
        main: "#059669", // Emerald green
        bg: "#d1fae5", // Light emerald background
    },
    IN_PROGRESS: {
        main: "#3b82f6", // Blue
        bg: "#dbeafe", // Light blue background
    },
    APPROVED: {
        main: "#16a34a", // Success green
        bg: "#dcfce7", // Light success background
    },
    REJECTED: {
        main: "#dc2626", // Red
        bg: "#fee2e2", // Light red background
    },
};
/**
 * Analytics chart colors that match the status colors
 */
export const ANALYTICS_COLORS = {
    SUBMITTED: STATUS_COLORS.IN_PROGRESS.main, // Blue
    APPROVED: STATUS_COLORS.APPROVED.main, // Green
    REJECTED: STATUS_COLORS.REJECTED.main, // Red
    PENDING: STATUS_COLORS.PENDING.main, // Orange
};
/**
 * Get status color configuration (legacy support)
 * @deprecated Use STATUS_COLORS directly instead
 */
export const getStatusColorConfig = (status) => {
    const config = {
        PENDING: {
            color: STATUS_COLORS.PENDING.main,
            bg: STATUS_COLORS.PENDING.bg,
        },
        REJECTION_RISK: {
            color: STATUS_COLORS.REJECTION_RISK.main,
            bg: STATUS_COLORS.REJECTION_RISK.bg,
        },
        READY_TO_SEND: {
            color: STATUS_COLORS.READY_TO_SEND.main,
            bg: STATUS_COLORS.READY_TO_SEND.bg,
        },
        IN_PROGRESS: {
            color: STATUS_COLORS.IN_PROGRESS.main,
            bg: STATUS_COLORS.IN_PROGRESS.bg,
        },
        APPROVED: {
            color: STATUS_COLORS.APPROVED.main,
            bg: STATUS_COLORS.APPROVED.bg,
        },
        REJECTED: {
            color: STATUS_COLORS.REJECTED.main,
            bg: STATUS_COLORS.REJECTED.bg,
        },
    };
    return (config[status] || { color: "#666", bg: "#f5f5f5" });
};
