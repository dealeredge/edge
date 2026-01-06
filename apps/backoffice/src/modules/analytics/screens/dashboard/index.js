import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { Box, Grid, CircularProgress, Alert } from "@mui/material";
import { useCustomMutation } from "@refinedev/core";
import { DonutChart } from "../../components/charts/donut-chart";
import { LineChart } from "../../components/charts/line-chart";
import { ProcessTimelineChart } from "../../components/charts/process-timeline-chart";
import { StackedBarChart } from "../../components/charts/stacked-bar-chart";
import { DateRangeFilter } from "../../components/filters/DateRangeFilter";
import { exportToPDF } from "../../utils/pdfExport";
import { format, subYears } from "date-fns";
export const AnalyticsDashboard = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [startDate, setStartDate] = useState(() => format(subYears(new Date(), 1), "yyyy-MM-dd"));
    const [endDate, setEndDate] = useState(() => format(new Date(), "yyyy-MM-dd"));
    const [exportingPDF, setExportingPDF] = useState(false);
    // API data states
    const [claimOverview, setClaimOverview] = useState(null);
    const [statusBreakdown, setStatusBreakdown] = useState(null);
    const [rejectionAnalysis, setRejectionAnalysis] = useState(null);
    const [processTimelines, setProcessTimelines] = useState(null);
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
                    fetchAnalyticsData({
                        url: `/analytics/overview?${new URLSearchParams(queryParams).toString()}`,
                        method: "get",
                    }, {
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
                    });
                });
                // Fetch status breakdown
                await new Promise((resolve, reject) => {
                    fetchAnalyticsData({
                        url: `/analytics/status-breakdown?${new URLSearchParams(queryParams).toString()}`,
                        method: "get",
                    }, {
                        onSuccess: (response) => {
                            console.log("Status breakdown response received:", response);
                            setStatusBreakdown(response?.data);
                            resolve(response?.data);
                        },
                        onError: (error) => {
                            console.error("Error fetching status breakdown:", error);
                            reject(error);
                        },
                    });
                });
                // Fetch rejection analysis
                await new Promise((resolve, reject) => {
                    fetchAnalyticsData({
                        url: `/analytics/rejection-analysis?${new URLSearchParams(queryParams).toString()}`,
                        method: "get",
                    }, {
                        onSuccess: (response) => {
                            console.log("Rejection analysis response received:", response);
                            setRejectionAnalysis(response?.data);
                            resolve(response?.data);
                        },
                        onError: (error) => {
                            console.error("Error fetching rejection analysis:", error);
                            reject(error);
                        },
                    });
                });
                // Fetch process timelines
                await new Promise((resolve, reject) => {
                    fetchAnalyticsData({
                        url: `/analytics/process-timelines?${new URLSearchParams(queryParams).toString()}`,
                        method: "get",
                    }, {
                        onSuccess: (response) => {
                            console.log("Process timelines response received:", response);
                            setProcessTimelines(response?.data);
                            resolve(response?.data);
                        },
                        onError: (error) => {
                            console.error("Error fetching process timelines:", error);
                            reject(error);
                        },
                    });
                });
            }
            catch (error) {
                console.error("Error fetching analytics data:", error);
                setError("Failed to fetch analytics data");
            }
            finally {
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
        }
        catch (error) {
            console.error("Failed to export PDF:", error);
            setError("Failed to export PDF. Please try again.");
        }
        finally {
            setExportingPDF(false);
        }
    };
    if (loading) {
        return (_jsx(Box, { sx: {
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: "50vh",
            }, children: _jsx(CircularProgress, {}) }));
    }
    if (error) {
        return (_jsx(Box, { sx: { p: 3 }, children: _jsx(Alert, { severity: "error", children: error?.message || "Failed to fetch analytics data" }) }));
    }
    return (_jsxs(_Fragment, { children: [_jsx(DateRangeFilter, { startDate: startDate, endDate: endDate, onStartDateChange: setStartDate, onEndDateChange: setEndDate, onExportPDF: handleExportPDF, loading: exportingPDF }), _jsx(Box, { id: "analytics-dashboard-content", sx: { pt: 2 }, children: _jsxs(Grid, { container: true, spacing: 3, children: [_jsx(Grid, { item: true, xs: 12, md: 6, children: _jsx(DonutChart, { data: claimOverview?.overview || [], title: "Claim Overview", centerValue: (claimOverview?.totalClaimsSubmitted || 0).toLocaleString(), centerLabel: "Number of claims submitted" }) }), _jsx(Grid, { item: true, xs: 12, md: 6, children: _jsx(StackedBarChart, { data: statusBreakdown?.breakdown || [], title: "Claim Status Breakdown" }) }), _jsx(Grid, { item: true, xs: 12, md: 6, children: _jsx(LineChart, { data: rejectionAnalysis?.data || [], title: "Rejection Analysis", maxRejections: rejectionAnalysis?.maxRejections || 0 }) }), _jsx(Grid, { item: true, xs: 12, md: 6, children: _jsx(ProcessTimelineChart, { data: processTimelines?.timelines || [], title: "Process Timelines", overallAvgDays: processTimelines?.overallAvgDays || 0 }) })] }) })] }));
};
