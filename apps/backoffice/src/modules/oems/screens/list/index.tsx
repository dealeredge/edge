import { ChangeEvent, useMemo, useState } from "react";

import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import WarningFilledIcon from "@mui/icons-material/Warning";
import {
  Box,
  Button,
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

import { CreateDialog } from "../../components/create-dialog";
import { OEMBrandIntegrationStatusChip } from "../../components/integration-status-chip";
import { OEMBrandGridActions } from "../../components/oem-brand-grid-actions";
import { OEMBrandFields, OEMBrandHeaders } from "../../constants";
import { styles } from "./styles";

import { OEMBrandData } from "@/types";

export const OEMBrandList = () => {
  const [searchValue, setSearchValue] = useState("");
  const [integrationFilter, setIntegrationFilter] = useState("");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const { dataGridProps, tableQuery, setFilters } = useDataGrid<OEMBrandData>({
    resource: "oems",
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
          field: OEMBrandFields.NAME,
          operator: "contains",
          value: search.trim(),
        },
        {
          field: OEMBrandFields.INTERNAL_NAME,
          operator: "contains",
          value: search.trim(),
        },
        {
          field: OEMBrandFields.DESCRIPTION,
          operator: "contains",
          value: search.trim(),
        }
      );
    }

    // Add integration filter if selected
    if (integration) {
      filters.push({
        field: OEMBrandFields.IS_INTEGRATED,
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
        field: OEMBrandFields.NAME,
        headerName: OEMBrandHeaders[OEMBrandFields.NAME],
        minWidth: 200,
        flex: 1,
        align: "left",
        headerAlign: "left",
      },
      {
        field: OEMBrandFields.INTERNAL_NAME,
        headerName: OEMBrandHeaders[OEMBrandFields.INTERNAL_NAME],
        minWidth: 150,
        flex: 0.8,
        align: "left",
        headerAlign: "left",
        renderCell: ({ value }: GridRenderCellParams<OEMBrandData>) => (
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
        field: OEMBrandFields.DESCRIPTION,
        headerName: OEMBrandHeaders[OEMBrandFields.DESCRIPTION],
        minWidth: 250,
        flex: 1.5,
        align: "left",
        headerAlign: "left",
        renderCell: ({ value }: GridRenderCellParams<OEMBrandData>) => {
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
        field: OEMBrandFields.IS_INTEGRATED,
        headerName: OEMBrandHeaders[OEMBrandFields.IS_INTEGRATED],
        minWidth: 150,
        flex: 0.8,
        align: "center",
        headerAlign: "center",
        renderCell: ({ value }: GridRenderCellParams<OEMBrandData>) => (
          <OEMBrandIntegrationStatusChip value={value as boolean} />
        ),
      },
      {
        field: OEMBrandFields.CREATED_AT,
        headerName: OEMBrandHeaders[OEMBrandFields.CREATED_AT],
        minWidth: 100,
        flex: 0.8,
        align: "center",
        headerAlign: "center",
        renderCell: ({ value }: GridRenderCellParams<OEMBrandData>) => (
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
        renderCell: ({ row }: GridRenderCellParams<OEMBrandData>) => (
          <OEMBrandGridActions
            id={row.id}
            isIntegrated={row.isIntegrated}
            oemBrandName={row.name}
            oemBrandData={row}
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
      <Box sx={{ mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              value={searchValue}
              onChange={handleSearchChange}
              placeholder="Search by name"
              size="small"
              fullWidth
              sx={{
                "& .MuiOutlinedInput-root": {
                  backgroundColor: "background.paper",
                  borderRadius: 1,
                },
              }}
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
            <FormControl
              fullWidth
              size="small"
              sx={{
                "& .MuiOutlinedInput-root": {
                  backgroundColor: "background.paper",
                  borderRadius: 1,
                },
              }}
            >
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
          <Grid
            item
            xs={12}
            sm={12}
            md={6}
            sx={{ display: "flex", justifyContent: "flex-end" }}
          >
            <Button
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
              sx={{ borderRadius: 1, textTransform: "none" }}
              onClick={() => setCreateDialogOpen(true)}
            >
              New OEM
            </Button>
          </Grid>
        </Grid>
      </Box>

      {!isLoading && !hasData && (
        <EmptyState
          icon={<WarningFilledIcon />}
          title={
            hasActiveFilters ? "No matching OEM brands" : "No OEM brands found"
          }
          description={
            hasActiveFilters
              ? `No OEM brands found matching your filters. Try adjusting your search terms or filters to see more results.`
              : "No OEM brands are currently configured in the system."
          }
          {...(!hasActiveFilters && {
            actionTitle: "+ New OEM Brand",
            onAction: () => setCreateDialogOpen(true),
          })}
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

      <CreateDialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        onSuccess={async () => {
          setCreateDialogOpen(false);
          await tableQuery.refetch();
        }}
      />
    </>
  );
};
