import React, { useState, useEffect } from "react";

import { Box, Typography, Grid, CircularProgress, Alert } from "@mui/material";

import { useNavigation, useCustomMutation } from "@refinedev/core";

import { DonutChart } from "../../components/charts/donut-chart";
import { LineChart } from "../../components/charts/line-chart";
import { ProcessTimelineChart } from "../../components/charts/process-timeline-chart";
import { StackedBarChart } from "../../components/charts/stacked-bar-chart";
import { DateRangeFilter } from "../../components/filters/DateRangeFilter";
import { exportToPDF } from "../../utils/pdfExport";

import { format, subYears } from "date-fns";

// Interfaces matching the backend DTOs
interface ClaimOverviewData {
  overview: Array<{
    type: string;
    amount: number;
    count: number;
    color: string;
  }>;
  totalClaimsSubmitted: number;
  totalApprovedAmount: number;
}

interface StatusBreakdownData {
  breakdown: Array<{
    status: string;
    count: number;
    amount: number;
    color: string;
  }>;
}

interface RejectionAnalysisData {
  data: Array<{
    day: number;
    rejections: number;
    date: string;
  }>;
  maxRejections: number;
}

interface ProcessTimelinesData {
  timelines: Array<{
    stage: string;
    avgDays: number;
    count: number;
    color: string;
  }>;
  overallAvgDays: number;
}

export const AnalyticsDashboard: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [startDate, setStartDate] = useState<string>(() =>
    format(subYears(new Date(), 1), "yyyy-MM-dd")
  );
  const [endDate, setEndDate] = useState<string>(() =>
    format(new Date(), "yyyy-MM-dd")
  );
  const [exportingPDF, setExportingPDF] = useState(false);

  // API data states
  const [claimOverview, setClaimOverview] = useState<ClaimOverviewData | null>(
    null
  );
  const [statusBreakdown, setStatusBreakdown] =
    useState<StatusBreakdownData | null>(null);
  const [rejectionAnalysis, setRejectionAnalysis] =
    useState<RejectionAnalysisData | null>(null);
  const [processTimelines, setProcessTimelines] =
    useState<ProcessTimelinesData | null>(null);

  // Use useCustomMutation hook for manual triggering
  const { mutate: fetchAnalyticsData } = useCustomMutation();

  // Fetch analytics data
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);

      const queryParams = {
        startDate,
        endDate,
      };

      try {
        // Fetch claim overview
        await new Promise((resolve, reject) => {
          fetchAnalyticsData(
            {
              url: `/analytics/overview?${new URLSearchParams(queryParams).toString()}`,
              method: "get",
            },
            {
              onSuccess: (response) => {
                console.log("Claim overview response received:", response);
                console.log("Claim overview data.data:", response?.data);
                setClaimOverview(response?.data);
                resolve(response?.data);
              },
              onError: (error) => {
                console.error("Error fetching claim overview:", error);
                reject(error);
              },
            }
          );
        });

        // Fetch status breakdown
        await new Promise((resolve, reject) => {
          fetchAnalyticsData(
            {
              url: `/analytics/status-breakdown?${new URLSearchParams(queryParams).toString()}`,
              method: "get",
            },
            {
              onSuccess: (response) => {
                console.log("Status breakdown response received:", response);
                setStatusBreakdown(response?.data);
                resolve(response?.data);
              },
              onError: (error) => {
                console.error("Error fetching status breakdown:", error);
                reject(error);
              },
            }
          );
        });

        // Fetch rejection analysis
        await new Promise((resolve, reject) => {
          fetchAnalyticsData(
            {
              url: `/analytics/rejection-analysis?${new URLSearchParams(queryParams).toString()}`,
              method: "get",
            },
            {
              onSuccess: (response) => {
                console.log("Rejection analysis response received:", response);
                setRejectionAnalysis(response?.data);
                resolve(response?.data);
              },
              onError: (error) => {
                console.error("Error fetching rejection analysis:", error);
                reject(error);
              },
            }
          );
        });

        // Fetch process timelines
        await new Promise((resolve, reject) => {
          fetchAnalyticsData(
            {
              url: `/analytics/process-timelines?${new URLSearchParams(queryParams).toString()}`,
              method: "get",
            },
            {
              onSuccess: (response) => {
                console.log("Process timelines response received:", response);
                setProcessTimelines(response?.data);
                resolve(response?.data);
              },
              onError: (error) => {
                console.error("Error fetching process timelines:", error);
                reject(error);
              },
            }
          );
        });
      } catch (error) {
        console.error("Error fetching analytics data:", error);
        setError("Failed to fetch analytics data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [startDate, endDate, fetchAnalyticsData]);

  const handleExportPDF = async () => {
    try {
      setExportingPDF(true);

      await exportToPDF("analytics-dashboard-content", {
        filename: `analytics-report-${startDate}-to-${endDate}.pdf`,
        startDate,
        endDate,
        orientation: "landscape",
      });

      console.log("PDF exported successfully");
    } catch (error) {
      console.error("Failed to export PDF:", error);
      setError("Failed to export PDF. Please try again.");
    } finally {
      setExportingPDF(false);
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "50vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">
          {error?.message || "Failed to fetch analytics data"}
        </Alert>
      </Box>
    );
  }

  return (
    <>
      {/* Date Range Filter */}
      <DateRangeFilter
        startDate={startDate}
        endDate={endDate}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
        onExportPDF={handleExportPDF}
        loading={exportingPDF}
      />
      {/* Charts Grid */}
      <Box id="analytics-dashboard-content" sx={{ pt: 2 }}>
        <Grid container spacing={3}>
          {/* Top Row */}
          <Grid item xs={12} md={6}>
            <DonutChart
              data={claimOverview?.overview || []}
              title="Claim Overview"
              centerValue={(
                claimOverview?.totalClaimsSubmitted || 0
              ).toLocaleString()}
              centerLabel="Number of claims submitted"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <StackedBarChart
              data={statusBreakdown?.breakdown || []}
              title="Claim Status Breakdown"
            />
          </Grid>

          {/* Bottom Row */}
          <Grid item xs={12} md={6}>
            <LineChart
              data={rejectionAnalysis?.data || []}
              title="Rejection Analysis"
              maxRejections={rejectionAnalysis?.maxRejections || 0}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <ProcessTimelineChart
              data={processTimelines?.timelines || []}
              title="Process Timelines"
              overallAvgDays={processTimelines?.overallAvgDays || 0}
            />
          </Grid>
        </Grid>
      </Box>
    </>
  );
};
