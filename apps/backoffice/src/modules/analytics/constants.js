export var AnalyticsFields;
(function (AnalyticsFields) {
    AnalyticsFields["TYPE"] = "type";
    AnalyticsFields["AMOUNT"] = "amount";
    AnalyticsFields["COUNT"] = "count";
    AnalyticsFields["STATUS"] = "status";
    AnalyticsFields["STAGE"] = "stage";
    AnalyticsFields["AVG_DAYS"] = "avgDays";
    AnalyticsFields["DATE"] = "date";
    AnalyticsFields["REJECTIONS"] = "rejections";
})(AnalyticsFields || (AnalyticsFields = {}));
export const AnalyticsHeaders = {
    [AnalyticsFields.TYPE]: "Type",
    [AnalyticsFields.AMOUNT]: "Amount",
    [AnalyticsFields.COUNT]: "Count",
    [AnalyticsFields.STATUS]: "Status",
    [AnalyticsFields.STAGE]: "Stage",
    [AnalyticsFields.AVG_DAYS]: "Average Days",
    [AnalyticsFields.DATE]: "Date",
    [AnalyticsFields.REJECTIONS]: "Rejections",
};
export const ANALYTICS_ENDPOINTS = {
    OVERVIEW: "/analytics/overview",
    STATUS_BREAKDOWN: "/analytics/status-breakdown",
    REJECTION_ANALYSIS: "/analytics/rejection-analysis",
    PROCESS_TIMELINES: "/analytics/process-timelines",
};
export const DEFAULT_DATE_RANGE = {
    START_DATE: "2024-05-20",
    END_DATE: "2025-05-20",
};
