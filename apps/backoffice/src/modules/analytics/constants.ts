export enum AnalyticsFields {
  TYPE = "type",
  AMOUNT = "amount",
  COUNT = "count",
  STATUS = "status",
  STAGE = "stage",
  AVG_DAYS = "avgDays",
  DATE = "date",
  REJECTIONS = "rejections",
}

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
} as const;

export const DEFAULT_DATE_RANGE = {
  START_DATE: "2024-05-20",
  END_DATE: "2025-05-20",
} as const;
