import React from "react";

import { Box, Typography, Card, CardContent } from "@mui/material";

import ReactECharts from "echarts-for-react";

interface DonutChartData {
  type: string;
  amount: number;
  count: number;
  color: string;
}

interface DonutChartProps {
  data: DonutChartData[];
  title: string;
  centerValue?: string | number;
  centerLabel?: string;
}

export const DonutChart: React.FC<DonutChartProps> = ({
  data,
  title,
  centerValue,
  centerLabel,
}) => {
  const hasData = data && data.length > 0;

  const option = {
    tooltip: {
      trigger: "item",
      backgroundColor: "rgba(255, 255, 255, 0.95)",
      borderColor: "#ccc",
      borderWidth: 1,
      textStyle: {
        color: "#333",
        fontSize: 12,
      },
      formatter: (params: any) => {
        if (!hasData) return "";
        const { name, value, data: itemData } = params;
        return `
          <div style="padding: 8px; min-width: 150px;">
            <div style="font-weight: bold; margin-bottom: 4px; color: #333;">${name}</div>
            <div style="color: #666;">Amount: <span style="color: #333; font-weight: 600;">$${itemData.amount.toLocaleString()}</span></div>
            <div style="color: #666;">Count: <span style="color: #333; font-weight: 600;">${itemData.count}</span></div>
          </div>
        `;
      },
    },
    legend: {
      orient: "horizontal",
      bottom: 15,
      left: "center",
      itemGap: 20,
      textStyle: {
        color: "#666",
        fontSize: 12,
      },
      formatter: (name: string) => {
        const item = data.find((d) => d.type === name);
        return `${name}`;
      },
      show: hasData,
      icon: "circle",
      itemWidth: 10,
      itemHeight: 10,
    },
    series: [
      {
        name: title,
        type: "pie",
        radius: ["50%", "75%"],
        center: ["50%", "45%"],
        avoidLabelOverlap: false,
        label: {
          show: false,
        },
        emphasis: {
          scale: true,
          scaleSize: 5,
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: "rgba(0, 0, 0, 0.5)",
          },
        },
        labelLine: {
          show: false,
        },
        data: hasData
          ? data.map((item, index) => ({
              value: item.amount,
              name: item.type,
              itemStyle: {
                color: item.color,
                borderRadius: 2,
                borderColor: "#fff",
                borderWidth: 2,
              },
              amount: item.amount,
              count: item.count,
            }))
          : [
              {
                value: 1,
                name: "No data",
                itemStyle: {
                  color: "#e0e0e0",
                  borderRadius: 2,
                },
                label: {
                  show: false,
                },
              },
            ],
      },
    ],
  };

  return (
    <Card variant="outlined" sx={{ height: "100%" }}>
      <CardContent>
        <Typography variant="h6" gutterBottom color="text.secondary">
          {title}
        </Typography>
        <Box sx={{ position: "relative", height: 300 }}>
          <ReactECharts
            option={option}
            style={{ height: "100%", width: "100%" }}
            opts={{ renderer: "canvas" }}
          />

          {/* Center content */}
          {hasData ? (
            centerValue && (
              <Box
                sx={{
                  position: "absolute",
                  top: "45%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  textAlign: "center",
                  pointerEvents: "none",
                  maxWidth: "120px",
                }}
              >
                <Typography
                  variant="h4"
                  fontWeight="bold"
                  sx={{
                    color: "#333",
                    fontSize: "1.8rem",
                    lineHeight: 1.1,
                    mb: 0.5,
                  }}
                >
                  {centerValue}
                </Typography>
                {centerLabel && (
                  <Typography
                    variant="body2"
                    sx={{
                      color: "#666",
                      fontSize: "0.75rem",
                      lineHeight: 1.2,
                      fontWeight: 500,
                    }}
                  >
                    {centerLabel}
                  </Typography>
                )}
              </Box>
            )
          ) : (
            <Box
              sx={{
                position: "absolute",
                top: "45%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                textAlign: "center",
                pointerEvents: "none",
              }}
            >
              <Typography
                variant="body1"
                sx={{
                  color: "#999",
                  fontSize: "0.9rem",
                  fontWeight: 500,
                }}
              >
                No data available
              </Typography>
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};
