import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Box, Typography, Card, CardContent } from "@mui/material";
import ReactECharts from "echarts-for-react";
export const LineChart = ({ data, title, maxRejections, }) => {
    const hasData = data && data.length > 0;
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
                    type: "cross",
                    lineStyle: {
                        color: "#999",
                        type: "dashed",
                    },
                },
                formatter: (params) => {
                    const point = params[0];
                    const dataPoint = data[point.dataIndex];
                    return `
          <div style="padding: 10px; min-width: 150px;">
            <div style="font-weight: bold; margin-bottom: 6px; color: #333; font-size: 13px;">Day ${point.axisValue}</div>
            <div style="margin-bottom: 4px; color: #666;">
              Date: <span style="color: #333; font-weight: 600;">${dataPoint.date}</span>
            </div>
            <div>
              <span style="display: inline-block; width: 10px; height: 10px; background-color: #3b82f6; border-radius: 50%; margin-right: 6px;"></span>
              <span style="color: #666;">Rejections: </span>
              <span style="color: #333; font-weight: 600;">${point.value}</span>
            </div>
          </div>
        `;
                },
            },
            grid: {
                left: "5%",
                right: "4%",
                bottom: "15%",
                top: "10%",
                containLabel: true,
            },
            xAxis: {
                type: "category",
                data: data.map((item) => item.day),
                name: "Days",
                nameLocation: "middle",
                nameGap: 30,
                nameTextStyle: {
                    color: "#666",
                    fontSize: 12,
                },
                axisLabel: {
                    fontSize: 11,
                    color: "#666",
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
                min: 0,
                max: Math.max(maxRejections, 30),
                name: "Rejections",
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
                    name: "Rejections",
                    type: "line",
                    data: data.map((item) => item.rejections),
                    smooth: true,
                    lineStyle: {
                        color: "#3b82f6",
                        width: 3,
                    },
                    itemStyle: {
                        color: "#3b82f6",
                        borderWidth: 3,
                        borderColor: "#fff",
                    },
                    symbol: "circle",
                    symbolSize: 6,
                    emphasis: {
                        itemStyle: {
                            borderWidth: 4,
                            shadowBlur: 15,
                            shadowColor: "rgba(59, 130, 246, 0.4)",
                            color: "#3b82f6",
                        },
                        symbolSize: 10,
                    },
                    areaStyle: {
                        color: {
                            type: "linear",
                            x: 0,
                            y: 0,
                            x2: 0,
                            y2: 1,
                            colorStops: [
                                {
                                    offset: 0,
                                    color: "rgba(59, 130, 246, 0.1)",
                                },
                                {
                                    offset: 1,
                                    color: "rgba(59, 130, 246, 0.01)",
                                },
                            ],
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
                    fontSize: 12,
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
