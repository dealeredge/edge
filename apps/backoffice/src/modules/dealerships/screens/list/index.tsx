import { ChangeEvent, useMemo, useState } from "react";

import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import WarningFilledIcon from "@mui/icons-material/Warning";
import {
  Box,
  Button,
  Chip,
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

import { DealershipData, DealershipStatus } from "@/types/dealership";

import { CreateDialog } from "../../components/create-dialog";
import { DealershipContact } from "../../components/dealership-contact";
import { DealershipGridActions } from "../../components/dealership-grid-actions";
import { DealershipStatusChip } from "../../components/status-chip";
import { DealershipFields, DealershipHeaders } from "../../constants";
import { styles } from "./styles";

export const DealershipList = () => {
  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState<DealershipStatus | "">("");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const { dataGridProps, tableQuery, setFilters } = useDataGrid<DealershipData>(
    {
      pagination: {
        pageSize: 25,
      },
      queryOptions: {
        refetchOnWindowFocus: true,
      },
    }
  );

  const updateFilters = (
    searchValue: string,
    statusValue: DealershipStatus | ""
  ) => {
    const filters = [];

    if (searchValue.trim()) {
      filters.push({
        field: DealershipFields.NAME,
        operator: "contains",
        value: searchValue.trim(),
      });
    }

    if (statusValue) {
      filters.push({
        field: DealershipFields.STATUS,
        operator: "eq",
        value: statusValue,
      });
    }

    setFilters(filters);
  };

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setSearchValue(value);
    updateFilters(value, statusFilter);
  };

  const handleStatusChange = (event: any) => {
    const value = event.target.value as DealershipStatus | "";
    setStatusFilter(value);
    updateFilters(searchValue, value);
  };

  const columns = useMemo<GridColDef[]>(
    () => [
      {
        field: DealershipFields.NAME,
        headerName: DealershipHeaders[DealershipFields.NAME],
        minWidth: 200,
        flex: 1,
        align: "left",
        headerAlign: "left",
      },
      {
        field: "dms",
        headerName: "DMS",
        minWidth: 120,
        flex: 0.8,
        align: "left",
        headerAlign: "left",
        renderCell: ({ row }: GridRenderCellParams<DealershipData>) => {
          const dms = row.dms;
          if (!dms) return "-";
          return (
            <Chip
              label={dms.name}
              size="small"
              variant="outlined"
              sx={{
                borderRadius: 1,
                backgroundColor: "background.paper",
              }}
            />
          );
        },
      },
      {
        field: DealershipFields.OEMS,
        headerName: DealershipHeaders[DealershipFields.OEMS],
        minWidth: 200,
        flex: 1.5,
        align: "left",
        headerAlign: "left",
        renderCell: ({ value }: GridRenderCellParams<DealershipData>) => {
          if (!value || !Array.isArray(value) || value.length === 0) return "-";
          const oemNames = value
            .map((oem) => oem.name)
            .sort()
            .join(", ");

          return (
            <Tooltip title={oemNames} arrow>
              <Typography
                variant="body2"
                sx={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {oemNames}
              </Typography>
            </Tooltip>
          );
        },
      },
      {
        field: DealershipFields.LOCATION,
        headerName: DealershipHeaders[DealershipFields.LOCATION],
        minWidth: 180,
        flex: 1,
        align: "left",
        headerAlign: "left",
        renderCell: ({ value }: GridRenderCellParams<DealershipData>) => {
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
        field: DealershipFields.ADMIN_USER,
        headerName: DealershipHeaders[DealershipFields.ADMIN_USER],
        minWidth: 250,
        flex: 1.2,
        align: "left",
        headerAlign: "left",
        renderCell: ({ row }: GridRenderCellParams<DealershipData>) => (
          <DealershipContact value={row.adminUser} />
        ),
      },
      {
        field: DealershipFields.CREATED_AT,
        headerName: DealershipHeaders[DealershipFields.CREATED_AT],
        minWidth: 100,
        flex: 0.8,
        align: "center",
        headerAlign: "center",
        renderCell: ({ value }: GridRenderCellParams<DealershipData>) => (
          <CreatedAt value={value as string} />
        ),
      },
      {
        field: DealershipFields.STATUS,
        headerName: DealershipHeaders[DealershipFields.STATUS],
        minWidth: 100,
        flex: 0.8,
        align: "center",
        headerAlign: "center",
        renderCell: ({ value }: GridRenderCellParams<DealershipData>) => (
          <DealershipStatusChip value={value as any} />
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
        renderCell: ({ row }: GridRenderCellParams<DealershipData>) => (
          <DealershipGridActions
            id={row.id}
            status={row.status}
            onSuccess={async () => {
              await tableQuery.refetch();
            }}
            dealershipName={row.name}
          />
        ),
      },
    ],
    [tableQuery]
  );

  const isLoading = tableQuery.isLoading;
  const hasData = (tableQuery.data?.data?.length || 0) > 0;
  const hasSearchFilter = searchValue.trim().length > 0;
  const hasStatusFilter = statusFilter !== "";
  const hasFilters = hasSearchFilter || hasStatusFilter;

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
              <InputLabel>Status</InputLabel>
              <Select
                value={statusFilter}
                onChange={handleStatusChange}
                label="Status"
              >
                <MenuItem value="">All Statuses</MenuItem>
                <MenuItem value={DealershipStatus.PENDING_APPROVAL}>
                  Pending Approval
                </MenuItem>
                <MenuItem value={DealershipStatus.APPROVED}>Approved</MenuItem>
                <MenuItem value={DealershipStatus.REJECTED}>Rejected</MenuItem>
                <MenuItem value={DealershipStatus.BLOCKED}>Blocked</MenuItem>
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
              New dealership
            </Button>
          </Grid>
        </Grid>
      </Box>

      {!isLoading && !hasData && (
        <EmptyState
          icon={<WarningFilledIcon />}
          title={
            hasFilters ? "No matching dealerships" : "No dealerships added yet"
          }
          description={
            hasFilters
              ? `No dealerships found matching your filters. Try adjusting your search terms or clear the filters to see all dealerships.`
              : "You haven't added any dealerships to your account yet. Once you do, they'll be listed here for you to manage and configure."
          }
          {...(!hasFilters && {
            actionTitle: "+ New Dealership",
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
