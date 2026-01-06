import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Box, Typography, Card, CardContent } from "@mui/material";
import ReactECharts from "echarts-for-react";
// Transform data for better display
const transformDataForDisplay = (data) => {
    return data.map((item) => ({
        ...item,
        shortStage: item.stage
            .replace("RO open to claim submission", "RO open to claim submis...")
            .replace("Submission to OEM response", "Submission to OEM respo...")
            .replace("Resolve rejected claims", "Resolve rejected claims"),
    }));
};
export const ProcessTimelineChart = ({ data, title, overallAvgDays, }) => {
    const hasData = data && data.length > 0;
    const chartData = hasData ? transformDataForDisplay(data) : [];
    const option = hasData
        ? {
            tooltip: {
                trigger: "axis",
                backgroundColor: "rgba(255, 255, 255, 0.95)",
                borderColor: "#ccc",
                borderWidth: 1,
                textStyle: {
                    color: "#333",
                    fontSize: 12,
                },
                axisPointer: {
                    type: "shadow",
                    shadowStyle: {
                        color: "rgba(0, 0, 0, 0.1)",
                    },
                },
                formatter: (params) => {
                    const point = params[0];
                    const dataPoint = data[point.dataIndex];
                    return `
          <div style="padding: 10px; min-width: 200px;">
            <div style="font-weight: bold; margin-bottom: 6px; color: #333; font-size: 13px;">${dataPoint.stage}</div>
            <div style="margin-bottom: 4px;">
              <span style="color: #666;">Average: </span>
              <span style="color: #333; font-weight: 600;">${point.value} days</span>
            </div>
            <div>
              <span style="color: #666;">Claims: </span>
              <span style="color: #333; font-weight: 600;">${dataPoint.count}</span>
            </div>
          </div>
        `;
                },
            },
            grid: {
                left: "3%",
                right: "4%",
                bottom: "25%",
                top: "10%",
                containLabel: true,
            },
            xAxis: {
                type: "category",
                data: chartData.map((item) => item.shortStage),
                axisLabel: {
                    rotate: -45,
                    fontSize: 10,
                    color: "#666",
                    margin: 8,
                },
                axisLine: {
                    lineStyle: {
                        color: "#e0e0e0",
                    },
                },
                axisTick: {
                    lineStyle: {
                        color: "#e0e0e0",
                    },
                },
            },
            yAxis: {
                type: "value",
                name: "Days",
                nameRotate: 90,
                nameLocation: "middle",
                nameGap: 45,
                nameTextStyle: {
                    color: "#666",
                    fontSize: 12,
                },
                axisLabel: {
                    fontSize: 11,
                    color: "#666",
                },
                axisLine: {
                    show: false,
                },
                axisTick: {
                    show: false,
                },
                splitLine: {
                    lineStyle: {
                        color: "#f0f0f0",
                        type: "dashed",
                    },
                },
            },
            series: [
                {
                    name: "Average Days",
                    type: "bar",
                    data: chartData.map((item, index) => ({
                        value: item.avgDays,
                        itemStyle: {
                            color: item.color || ["#f97316", "#1e40af", "#10b981"][index % 3],
                            borderRadius: [4, 4, 0, 0],
                        },
                    })),
                    emphasis: {
                        itemStyle: {
                            shadowBlur: 10,
                            shadowColor: "rgba(0, 0, 0, 0.3)",
                        },
                    },
                    barWidth: "60%",
                },
            ],
        }
        : {
            title: {
                text: "No data available",
                left: "center",
                top: "middle",
                textStyle: {
                    color: "#999",
                    fontSize: 16,
                },
            },
            xAxis: {
                type: "category",
                data: [],
                axisLabel: {
                    fontSize: 10,
                },
            },
            yAxis: {
                type: "value",
                axisLabel: {
                    fontSize: 12,
                },
            },
            series: [],
        };
    return (_jsx(Card, { variant: "outlined", sx: { height: "100%" }, children: _jsxs(CardContent, { children: [_jsx(Typography, { variant: "h6", gutterBottom: true, color: "text.secondary", children: title }), _jsxs(Box, { sx: { height: 300, position: "relative" }, children: [_jsx(ReactECharts, { option: option, style: { height: "100%", width: "100%" }, opts: { renderer: "canvas" } }), hasData && overallAvgDays && (_jsxs(Box, { sx: {
                                position: "absolute",
                                top: 40,
                                right: 30,
                                backgroundColor: "rgba(255, 255, 255, 0.95)",
                                padding: "8px 12px",
                                borderRadius: "6px",
                                border: "1px solid #e0e0e0",
                                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
                                minWidth: "160px",
                                "&::after": {
                                    content: '""',
                                    position: "absolute",
                                    bottom: "-6px",
                                    left: "20px",
                                    width: 0,
                                    height: 0,
                                    borderLeft: "6px solid transparent",
                                    borderRight: "6px solid transparent",
                                    borderTop: "6px solid rgba(255, 255, 255, 0.95)",
                                },
                            }, children: [_jsxs(Typography, { variant: "body2", sx: {
                                        fontWeight: 600,
                                        color: "#333",
                                        fontSize: "0.8rem",
                                        mb: 0.5,
                                    }, children: ["Average time ", overallAvgDays, " days"] }), _jsx(Typography, { variant: "caption", sx: {
                                        color: "#666",
                                        fontSize: "0.7rem",
                                        lineHeight: 1.2,
                                    }, children: "Submission to OEM response" })] }))] })] }) }));
};
