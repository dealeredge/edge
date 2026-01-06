import React from "react";

import { GetApp as GetAppIcon } from "@mui/icons-material";
import { Box, TextField, Button } from "@mui/material";

import { format, parseISO } from "date-fns";

interface DateRangeFilterProps {
  startDate?: string;
  endDate?: string;
  onStartDateChange: (date: string) => void;
  onEndDateChange: (date: string) => void;
  onExportPDF?: () => void;
  loading?: boolean;
}

export const DateRangeFilter: React.FC<DateRangeFilterProps> = ({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onExportPDF,
  loading = false,
}) => {
  const formatDateForInput = (dateString?: string) => {
    if (!dateString) return "";
    try {
      const date = parseISO(dateString);
      return format(date, "yyyy-MM-dd");
    } catch {
      return "";
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 2,
        flexWrap: "wrap",
      }}
    >
      {/* Date Range Inputs */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <TextField
          type="date"
          label="From"
          value={formatDateForInput(startDate)}
          onChange={(e) => onStartDateChange(e.target.value)}
          size="small"
          sx={{
            width: 150,
            "& .MuiOutlinedInput-root": {
              backgroundColor: "background.paper",
              borderRadius: 1,
            },
            "& .MuiSvgIcon-root": {
              color: "text.primary",
            },
          }}
          InputLabelProps={{ shrink: true }}
        />
      </Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <TextField
          type="date"
          label="To"
          value={formatDateForInput(endDate)}
          onChange={(e) => onEndDateChange(e.target.value)}
          size="small"
          sx={{
            width: 150,
            "& .MuiOutlinedInput-root": {
              backgroundColor: "background.paper",
              borderRadius: 1,
            },
            "& .MuiSvgIcon-root": {
              color: "text.primary",
            },
          }}
          InputLabelProps={{ shrink: true }}
        />
      </Box>
      {/* Export PDF Button */}
      <Box sx={{ ml: "auto" }}>
        <Button
          variant="contained"
          color="primary"
          startIcon={<GetAppIcon />}
          onClick={onExportPDF}
          disabled={loading}
          sx={{ borderRadius: 1, textTransform: "none" }}
        >
          Download PDF
        </Button>
      </Box>
    </Box>
  );
};
