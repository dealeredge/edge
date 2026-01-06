import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Box, Typography, Card, CardContent } from "@mui/material";
import ReactECharts from "echarts-for-react";
// Transform data for stacked display
const transformDataForStacking = (data) => {
    const categories = [
        "Awaiting OEM response",
        "Pending user resubmission",
        "Flagged for audit",
        "Multiple submission attempts",
    ];
    return categories.map((category, index) => {
        const item = data.find((d) => d.status === category);
        return {
            name: category.split(" ").slice(0, 2).join(" "), // Shorten labels
            amount: item?.amount || 0,
            count: item?.count || 0,
            color: item?.color || "#6b7280",
            fullName: category,
            status: item?.status || category,
        };
    });
};
export const StackedBarChart = ({ data, title, }) => {
    const hasData = data && data.length > 0;
    const chartData = hasData ? transformDataForStacking(data) : [];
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
                    const dataIndex = params[0].dataIndex;
                    const item = chartData[dataIndex];
                    const amountData = params.find((p) => p.seriesName === "Amount");
                    const countData = params.find((p) => p.seriesName === "Count");
                    return `
          <div style="padding: 10px; min-width: 180px;">
            <div style="font-weight: bold; margin-bottom: 8px; color: #333; font-size: 13px;">${item.status}</div>
            <div style="margin-bottom: 4px;">
              <span style="display: inline-block; width: 10px; height: 10px; background-color: #f59e0b; border-radius: 50%; margin-right: 6px;"></span>
              <span style="color: #666;">Amount: </span>
              <span style="color: #333; font-weight: 600;">$${item.amount.toLocaleString()}</span>
            </div>
            <div>
              <span style="display: inline-block; width: 10px; height: 10px; background-color: #1e40af; border-radius: 50%; margin-right: 6px;"></span>
              <span style="color: #666;">Count: </span>
              <span style="color: #333; font-weight: 600;">${item.count}</span>
            </div>
          </div>
        `;
                },
            },
            legend: {
                data: ["Amount", "Count"],
                top: 10,
                left: "center",
                itemGap: 20,
                textStyle: {
                    color: "#666",
                    fontSize: 12,
                },
                icon: "circle",
                itemWidth: 10,
                itemHeight: 10,
            },
            grid: {
                left: "3%",
                right: "4%",
                bottom: "20%",
                top: "18%",
                containLabel: true,
            },
            xAxis: {
                type: "category",
                data: chartData.map((item) => item.name),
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
                    name: "Amount",
                    type: "bar",
                    stack: "total",
                    data: chartData.map((item) => ({
                        value: item.amount,
                        itemStyle: {
                            color: "#f59e0b",
                            borderRadius: [0, 0, 0, 0],
                        },
                    })),
                    emphasis: {
                        itemStyle: {
                            shadowBlur: 10,
                            shadowColor: "rgba(245, 158, 11, 0.3)",
                        },
                    },
                },
                {
                    name: "Count",
                    type: "bar",
                    stack: "total",
                    data: chartData.map((item) => ({
                        value: item.count,
                        itemStyle: {
                            color: "#1e40af",
                            borderRadius: [3, 3, 0, 0],
                        },
                    })),
                    emphasis: {
                        itemStyle: {
                            shadowBlur: 10,
                            shadowColor: "rgba(30, 64, 175, 0.3)",
                        },
                    },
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
    return (_jsx(Card, { variant: "outlined", sx: { height: "100%" }, children: _jsxs(CardContent, { children: [_jsx(Typography, { variant: "h6", gutterBottom: true, color: "text.secondary", children: title }), _jsx(Box, { sx: { height: 300 }, children: _jsx(ReactECharts, { option: option, style: { height: "100%", width: "100%" }, opts: { renderer: "canvas" } }) })] }) }));
};
