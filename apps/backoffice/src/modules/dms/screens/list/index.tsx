import { ChangeEvent, useMemo, useState } from "react";

import SearchIcon from "@mui/icons-material/Search";
import WarningFilledIcon from "@mui/icons-material/Warning";
import {
  Box,
  FormControl,
  Grid,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { DataGrid, GridColDef, GridRenderCellParams } from "@mui/x-data-grid";

import { useDataGrid } from "@refinedev/mui";

import { EmptyState } from "@/components/empty-state";
import { CreatedAt } from "@/components/fields";

import { DMSGridActions } from "../../components/dms-grid-actions";
import { DMSIntegrationStatusChip } from "../../components/integration-status-chip";
import { DMSFields, DMSHeaders } from "../../constants";
import { styles } from "./styles";

import { DMSData } from "@/types";

export const DMSList = () => {
  const [searchValue, setSearchValue] = useState("");
  const [integrationFilter, setIntegrationFilter] = useState("");

  const { dataGridProps, tableQuery, setFilters } = useDataGrid<DMSData>({
    resource: "dms",
    pagination: {
      pageSize: 25,
    },
    queryOptions: {
      refetchOnWindowFocus: true,
    },
  });

  const updateFilters = (search: string, integration: string) => {
    const filters: any[] = [];

    // Add search filters if search value exists
    if (search.trim()) {
      filters.push(
        {
          field: DMSFields.NAME,
          operator: "contains",
          value: search.trim(),
        },
        {
          field: DMSFields.INTERNAL_NAME,
          operator: "contains",
          value: search.trim(),
        },
        {
          field: DMSFields.DESCRIPTION,
          operator: "contains",
          value: search.trim(),
        }
      );
    }

    // Add integration filter if selected
    if (integration) {
      filters.push({
        field: DMSFields.IS_INTEGRATED,
        operator: "eq",
        value: integration === "true",
      });
    }

    setFilters(filters);
  };

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setSearchValue(value);
    updateFilters(value, integrationFilter);
  };

  const handleIntegrationFilterChange = (value: string) => {
    setIntegrationFilter(value);
    updateFilters(searchValue, value);
  };

  const columns = useMemo<GridColDef[]>(
    () => [
      {
        field: DMSFields.NAME,
        headerName: DMSHeaders[DMSFields.NAME],
        minWidth: 200,
        flex: 1,
        align: "left",
        headerAlign: "left",
      },
      {
        field: DMSFields.INTERNAL_NAME,
        headerName: DMSHeaders[DMSFields.INTERNAL_NAME],
        minWidth: 150,
        flex: 0.8,
        align: "left",
        headerAlign: "left",
        renderCell: ({ value }: GridRenderCellParams<DMSData>) => (
          <Typography
            variant="body2"
            sx={{
              fontFamily: "monospace",
              backgroundColor: "action.hover",
              padding: "2px 8px",
              borderRadius: 1,
            }}
          >
            {value}
          </Typography>
        ),
      },
      {
        field: DMSFields.DESCRIPTION,
        headerName: DMSHeaders[DMSFields.DESCRIPTION],
        minWidth: 250,
        flex: 1.5,
        align: "left",
        headerAlign: "left",
        renderCell: ({ value }: GridRenderCellParams<DMSData>) => {
          if (!value) return "-";
          return (
            <Tooltip title={value} arrow>
              <Typography
                variant="body2"
                sx={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {value}
              </Typography>
            </Tooltip>
          );
        },
      },
      {
        field: DMSFields.IS_INTEGRATED,
        headerName: DMSHeaders[DMSFields.IS_INTEGRATED],
        minWidth: 150,
        flex: 0.8,
        align: "center",
        headerAlign: "center",
        renderCell: ({ value }: GridRenderCellParams<DMSData>) => (
          <DMSIntegrationStatusChip value={value as boolean} />
        ),
      },
      {
        field: DMSFields.CREATED_AT,
        headerName: DMSHeaders[DMSFields.CREATED_AT],
        minWidth: 100,
        flex: 0.8,
        align: "center",
        headerAlign: "center",
        renderCell: ({ value }: GridRenderCellParams<DMSData>) => (
          <CreatedAt value={value as string} />
        ),
      },
      {
        field: "actions",
        headerName: "Actions",
        minWidth: 180,
        flex: 1,
        sortable: false,
        align: "right",
        headerAlign: "right",
        renderCell: ({ row }: GridRenderCellParams<DMSData>) => (
          <DMSGridActions
            id={row.id}
            isIntegrated={row.isIntegrated}
            dmsName={row.name}
            onSuccess={async () => {
              await tableQuery.refetch();
            }}
          />
        ),
      },
    ],
    [tableQuery]
  );

  const isLoading = tableQuery.isLoading;
  const hasData = (tableQuery.data?.data?.length || 0) > 0;
  const hasSearchFilter = searchValue.trim().length > 0;
  const hasIntegrationFilter = integrationFilter.length > 0;
  const hasActiveFilters = hasSearchFilter || hasIntegrationFilter;

  return (
    <>
      <Box sx={styles.searchBox}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              value={searchValue}
              onChange={handleSearchChange}
              placeholder="Search by name"
              size="small"
              fullWidth
              sx={styles.searchField}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: "action.active" }} />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <FormControl fullWidth size="small" sx={styles.searchField}>
              <InputLabel>Integration Status</InputLabel>
              <Select
                value={integrationFilter}
                label="Integration Status"
                onChange={(e) => handleIntegrationFilterChange(e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="true">Integrated</MenuItem>
                <MenuItem value="false">Not Integrated</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={3} />
          <Grid item xs={12} sm={6} md={3} />
        </Grid>
      </Box>

      {!isLoading && !hasData && (
        <EmptyState
          icon={<WarningFilledIcon />}
          title={
            hasActiveFilters
              ? "No matching DMS systems"
              : "No DMS systems found"
          }
          description={
            hasActiveFilters
              ? `No DMS systems found matching your filters. Try adjusting your search terms or filters to see more results.`
              : "No DMS systems are currently configured in the system."
          }
        />
      )}

      {hasData && (
        <DataGrid
          {...dataGridProps}
          columns={columns}
          sx={styles.dataGrid}
          disableColumnMenu
          disableRowSelectionOnClick
          autoHeight
        />
      )}
    </>
  );
};
